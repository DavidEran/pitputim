import type { Category, Child, GoalId, SceneId, Settings, SignId, Start, StartAnswers, StartCheck, StartPlan, Word, WordImage } from '../db/types'
import { baseOf, LIBRARY, type LibraryCard } from '../library/library'
import { SCENES } from '../library/scenes'
import { besideSentence, layOut, nextPosition } from './cards'
import { apart, sameLabel, tooClose } from './label'
import { shuffle, sortByKeys, type Rng } from './random'
import { inPicture, isCompany, isSentence } from './shown'
import { fitsForm, soundOf, type Snapshot, type WordInfo } from './snapshot'
import type { StoryInfo } from './stories'

/**
 * "Where do we start?" (spec §10.6): from a few answers of the parent and a short check
 * with the child to a goal, a few words, and where each of them starts. It picks words.
 * It says nothing about whether the child has a disorder.
 */

/** How many questions decide about a word, and how many pictures each has: right twice by luck happens once in 16. */
export const CHECK = { times: 2, pictures: 4, words: 10, again: 4 }
/** Days of play until the next check. */
export const DAYS_TO_CHECK = 8
export const SIZES = { many: { fresh: 8, known: 4 }, few: { fresh: 5, known: 3 } }

/** What was answered so far. */
export const startOf = ({ start }: Pick<Child, 'start'>): Start => ({
  ...start,
  answers: { signs: [], scenes: [], marks: {}, showed: {}, ...start?.answers },
  checks: start?.checks ?? [],
})

// ---------- Words ----------

/** A drawing of the library or a card of the family. Its key is the id of the drawing, or the id of the word if it has none. */
export interface StartWord {
  key: string
  /** Made up for a drawing that isn't among the cards yet, with the key as the id of the word. */
  info: WordInfo
  card?: LibraryCard
}

const made = (card: LibraryCard, { settings }: Snapshot): WordInfo => {
  const word: Word = { id: card.id, label: card.label, category: card.category, form: card.form, verb: card.verb, kind: card.kind, hidden: false, createdAt: 0 }
  const images: WordImage[] = [{ id: card.id, wordId: card.id, source: 'library', libraryId: card.id, role: 'practice', createdAt: 0 }]
  return {
    word,
    images,
    aside: [],
    ...soundOf(word, images, settings),
    trials: [],
    hidden: false,
    stage: 0,
    n: 0,
    accuracy: 0,
    selectionsToday: 0,
    lastSeen: 0,
    saidDays: 0,
    confusedWith: new Map(),
    inStory: false,
  }
}

export type Book = Map<string, StartWord>

/** Every word that a plan can take: all the drawings, and the family's own cards that have a name. */
export function wordBook(s: Snapshot): Book {
  const there = [...s.info.values()].filter((w) => !w.word.hidden && !w.inStory)
  const drawn = new Map(there.flatMap((w) => [...w.images, ...w.aside].flatMap((i) => (i.libraryId ? [[i.libraryId, w] as const] : []))))
  const used = new Set<WordInfo>(drawn.values())
  const book: Book = new Map()
  for (const card of LIBRARY) {
    // A photo with the same name will be one word with the drawing, so what is known about it holds.
    const info = drawn.get(card.id) ?? there.find((w) => !used.has(w) && (sameLabel(w.word, card) || (card.word !== undefined && sameLabel(w.word, { label: card.word }))) && (!card.form || !w.word.form || w.word.form === card.form))
    if (info) used.add(info)
    book.set(card.id, { key: card.id, info: info ?? made(card, s), card })
  }
  for (const info of there) if (!used.has(info) && info.word.label) book.set(info.word.id, { key: info.word.id, info })
  return book
}

/** Cards with a picture that the family added, also those that the library knows by name. */
export const ownWords = (book: Book): StartWord[] =>
  [...book.values()].filter((w) => w.info.word.label && w.info.images.some((i) => i.source === 'photo'))

/** The name of a word in the lists of a scene. */
export const inScene = ({ card, key }: StartWord): string => (card ? baseOf(card) : key)

/** The child practices one form of a verb, and if both, a plan takes one of them: two would be two words out of eight. */
export const formOf = (forms: Settings['verbForms']): 'm' | 'f' => (forms === 'f' ? 'f' : 'm')

/** How many words of each kind two scenes bring together. */
const SHARE: [Category, number][] = [
  ['verb', 6],
  ['noun', 6],
  ['adjective', 4],
]
const MOST_OWN = 24

export function sceneWords(scenes: SceneId[], book: Book, forms: Settings['verbForms']): StartWord[] {
  const form = formOf(forms)
  const lists = scenes.map((id) =>
    id === 'own'
      ? ownWords(book).filter((w) => fitsForm(w.info.word, forms)).slice(0, MOST_OWN)
      : SCENES.find((s) => s.id === id)!.words.map((name) => book.get(LIBRARY.find((c) => baseOf(c) === name && fitsForm(c, form))!.id)!),
  )
  if (lists.length < 2) return lists.flat()
  const mixed = new Set<StartWord>()
  for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) mixed.add(l[i])
  const all = [...mixed]
  return [...SHARE.flatMap(([c, n]) => withOpposites(all.filter((w) => w.info.word.category === c), n)), ...all.filter((w) => w.info.word.category === 'other')]
}

/** About `count` words: one that has an opposite brings it along. */
function withOpposites(words: StartWord[], count: number): StartWord[] {
  const kept = new Set<StartWord>()
  for (const w of words) {
    if (kept.size >= count) break
    kept.add(w)
    const other = words.find((o) => o.key === w.card?.opposite)
    if (other) kept.add(other)
  }
  return [...kept]
}

/** The sentences of the scenes, in turns. Each says something about the words of its scene. */
export function sceneSentences(scenes: SceneId[], book: Book): StartWord[] {
  const lists = scenes.map((id) => (SCENES.find((s) => s.id === id)?.sentences ?? []).flatMap((key) => book.get(key) ?? []))
  return [...new Set(lists.length < 2 ? lists.flat() : [...lists.flatMap((l) => l.slice(0, CONTRAST)), ...lists.flatMap((l) => l.slice(CONTRAST))])]
}
/** So many sentences that differ from each other in one part go together. */
const CONTRAST = 4

export type WordState = 'new' | 'understood' | 'said'

/** What is known about a word. What the child showed counts more than what a parent marked, and a mark more than old games. */
export function stateOf({ key, info }: StartWord, { marks, showed }: StartAnswers): WordState {
  if (marks[key] === 'said') return 'said'
  if (key in showed) return showed[key] ? 'understood' : 'new'
  if (marks[key]) return marks[key] === 'understood' ? 'understood' : 'new'
  return info.stage >= 2 ? 'said' : info.stage === 1 ? 'understood' : 'new'
}

/** The mark that a tap leads to. */
export const nextMark = (state: WordState): 'unsure' | 'understood' | 'said' =>
  state === 'new' ? 'understood' : state === 'understood' ? 'said' : 'unsure'

// ---------- The goal, and when to see somebody ----------

/** What comes next: from understanding to telling, by the longest sentence of the week. */
export const goalOf = ({ hears, longest = 0 }: StartAnswers): GoalId =>
  hears === 'no' ? 'understand' : longest >= 4 ? 'tell' : longest >= 2 ? 'join' : 'say'

const ANY_AGE: SignId[] = ['lost', 'noReply', 'noContact']
const BY_AGE: Record<2 | 3 | 4 | 5, SignId[]> = {
  2: [],
  3: ['family'],
  4: ['meaning', 'strangers', 'bond'],
  5: ['strangers', 'story', 'instructions', 'listening', 'conversation'],
}

/** The signs to ask about, after the CATALISE consensus (Bishop and others, 2016). Any one of them is enough, and so is a worry. */
export const signsFor = (age: StartAnswers['age']): SignId[] => [...ANY_AGE, ...(age ? BY_AGE[age] : []), 'worry']

/** At this age, a longest sentence of so many words or fewer is a sign by itself. */
const SHORT: Record<2 | 3 | 4 | 5, number> = { 2: 0, 3: 2, 4: 3, 5: 3 }

export interface Findings {
  /** From the answers about talking. Nobody is asked twice. */
  requests: boolean
  short: boolean
  signs: SignId[]
  any: boolean
}

/** Why the child should be seen by somebody. A child who is already in treatment doesn't need to be sent. */
export function findings({ therapist, age, hears, longest, signs }: StartAnswers): Findings {
  const none = { requests: false, short: false, signs: [], any: false }
  if (therapist) return none
  const requests = hears === 'no'
  const short = age !== undefined && longest !== undefined && longest <= SHORT[age]
  const marked = signsFor(age).filter((x) => signs.includes(x))
  return { requests, short, signs: marked, any: requests || short || marked.length > 0 }
}

// ---------- The plan ----------

export interface Proposal {
  goal: GoalId
  fresh: StartWord[]
  known: StartWord[]
}

/**
 * How many new cards of each kind a goal asks for. Verbs lead to sentences, so there are at
 * least three wherever there is talking. Whoever puts words together gets sentences too, and
 * the stories are the sentences of whoever is learning to tell.
 */
const MIX: Record<GoalId, { verb: number; noun: number; adjective: number; sentence: number }> = {
  understand: { verb: 2, noun: 3, adjective: 0, sentence: 0 },
  say: { verb: 3, noun: 3, adjective: 2, sentence: 0 },
  join: { verb: 3, noun: 1, adjective: 0, sentence: 4 },
  tell: { verb: 5, noun: 1, adjective: 2, sentence: 0 },
}

/** Fewer words at a time: when there are hardly any yet, and after a check in which almost nothing was learned. */
export const fewAtOnce = ({ answers, checks }: Pick<Start, 'answers' | 'checks'>): boolean =>
  goalOf(answers) === 'understand' || answers.longest === 0 || (checks.length > 0 && lessonOf(checks.at(-1)!) === 'fewer')

/** A photo that had a key of its own has the key of a drawing once the library gets a drawing with its name. */
const get = (book: Book, keys: string[]): StartWord[] => keys.flatMap((k) => book.get(k) ?? [...book.values()].find((w) => w.info.word.id === k) ?? [])

/** What the checks found to be learned and not forgotten since, with the time of the last check that asked. */
function learnedSoFar(checks: StartCheck[]): Map<string, number> {
  const learned = new Map<string, number>()
  for (const { ts, learned: now, forgot } of checks) {
    for (const k of now) learned.set(k, ts)
    for (const k of forgot) learned.delete(k)
  }
  return learned
}

/** Takes turns between two lists. */
const turns = <T>(a: T[], b: T[]): T[] => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter((x) => x !== undefined)

/**
 * The words of a plan. New ones: first those that the last plan didn't teach yet, and then
 * by the goal. Known ones: first those that were just learned, so they come back.
 * `skip` are words that the parent took out.
 */
export function propose(start: Pick<Start, 'answers' | 'checks' | 'plan'>, book: Book, forms: Settings['verbForms'], skip: string[] = []): Proposal {
  const { answers, checks, plan } = start
  const goal = goalOf(answers)
  const few = fewAtOnce(start)
  const size = few ? SIZES.few : SIZES.many
  const mix = MIX[few ? 'understand' : goal]
  const state = (w: StartWord) => stateOf(w, answers)
  const words = sceneWords(answers.scenes, book, forms)
  const done = learnedSoFar(checks)
  const open = words.filter((w) => state(w) !== 'said' && !done.has(w.key) && !skip.includes(w.key))
  const last = checks.at(-1)
  const unfinished = plan && last ? get(book, plan.fresh).filter((w) => !done.has(w.key) && !skip.includes(w.key)) : []

  const fresh: StartWord[] = []
  const add = (w: StartWord | undefined) => {
    if (w && fresh.length < size.fresh && !fresh.some((f) => f.key === w.key || tooClose(f.info.word, w.info.word))) fresh.push(w)
  }
  unfinished.forEach(add)
  const of = (c: Category) => open.filter((w) => w.info.word.category === c)
  const count = (c: Category) => fresh.filter((w) => w.info.word.category === c).length
  /** Words that are understood and not said are closest to being said. With few words it is the other way around. */
  const inTurn = (list: StartWord[]) => {
    const [unknown, understood] = [list.filter((w) => state(w) === 'new'), list.filter((w) => state(w) === 'understood')]
    return few ? [...unknown, ...understood] : turns(understood, unknown)
  }
  // Photos of the family can be sentences too.
  const own = of('sentence')
  const sentences = [...own, ...sceneSentences(answers.scenes, book).filter((w) => state(w) !== 'said' && !done.has(w.key) && !skip.includes(w.key))]
  const opposite = (w: StartWord) => open.find((o) => (w.card?.opposite ? o.key === w.card.opposite : o.info.word.id === w.info.word.oppositeWordId))
  // Telling what happened is also telling how it felt.
  const adjectives = sortByKeys(of('adjective'), (w) => [goal === 'tell' && w.card?.verb ? 0 : 1], () => 0)
  const pairs = inTurn(adjectives).reduce<StartWord[][]>((list, w) => {
    const other = opposite(w)
    return list.some((p) => p.includes(w)) ? list : [...list, other ? [w, other] : [w]]
  }, [])
  const addPair = (pair: StartWord[]) => fresh.length + pair.length <= size.fresh && pair.forEach(add)

  for (const c of ['verb', 'noun'] as const) for (const w of inTurn(of(c))) if (count(c) < mix[c]) add(w)
  for (const p of pairs) if (count('adjective') + p.length <= mix.adjective) addPair(p)
  for (const w of sentences) if (fresh.filter((f) => isSentence(f.info.word)).length < mix.sentence) add(w)
  for (const c of ['verb', 'noun', 'other'] as const) inTurn(of(c)).forEach(add)
  pairs.forEach(addPair)
  own.forEach(add)

  const elsewhere = [...book.values()].filter((w) => fitsForm(w.info.word, formOf(forms)) && !isSentence(w.info.word)).sort((a, b) => b.info.lastSeen - a.info.lastSeen)
  const sure = [...(last ? get(book, last.learned) : []), ...words.filter((w) => state(w) === 'said'), ...words.filter((w) => state(w) === 'understood'), ...elsewhere]
  const taken = (w: StartWord) => fresh.some((f) => f.key === w.key || tooClose(f.info.word, w.info.word))
  const known = new Set(sure.filter((w) => state(w) !== 'new' && !w.info.hidden && !taken(w) && !skip.includes(w.key)))
  return { goal, fresh, known: apartWords([...known]).slice(0, size.known) }
}

/** Without words that can't be told apart. */
function apartWords(words: StartWord[]): StartWord[] {
  const kept = new Set(apart(words.map((w) => w.info)))
  return words.filter((w) => kept.has(w.info))
}

/** Too few words are left in the scenes, so another one would help. */
export const isShort = (p: Proposal, start: Pick<Start, 'answers' | 'checks'>): boolean =>
  p.fresh.length < (fewAtOnce(start) ? SIZES.few : SIZES.many).fresh - 1

// ---------- The check with the child ----------

/**
 * The words to check before a plan: those that the parent didn't mark as said, and first the ones
 * that the plan would take. What the last check asked isn't asked again.
 */
export function wordsToCheck(start: Pick<Start, 'answers' | 'checks' | 'plan'>, book: Book, forms: Settings['verbForms']): StartWord[] {
  const done = learnedSoFar(start.checks)
  const open = sceneWords(start.answers.scenes, book, forms).filter((w) => stateOf(w, start.answers) !== 'said' && !done.has(w.key))
  const { fresh } = propose(start, book, forms)
  const asked = start.checks.at(-1)?.fresh ?? []
  return apartWords([...fresh, ...open.filter((w) => !fresh.includes(w))].filter((w) => !asked.includes(w.key))).slice(0, CHECK.words)
}

/**
 * The words to find in the next check: those of the plan that were new, and some that were
 * learned in earlier plans, the ones that were asked longest ago first. A word that was
 * understood from the start is not asked here: what it has to show is that it can be said.
 */
export function wordsToFind({ plan, checks }: Pick<Start, 'plan' | 'checks'>, book: Book): { fresh: StartWord[]; earlier: StartWord[] } {
  if (!plan) return { fresh: [], earlier: [] }
  const earlier = [...learnedSoFar(checks)].filter(([k]) => !plan.fresh.includes(k)).sort((a, b) => a[1] - b[1])
  return {
    fresh: get(book, plan.fresh.filter((k) => !plan.recall.includes(k))),
    earlier: get(book, earlier.map(([k]) => k)).slice(0, CHECK.again),
  }
}

/** What the check says about the plan: `showed` is what was found, and `said` what was said without help. */
export function checkOf(plan: StartPlan, showed: Record<string, boolean>, said: string[], days: number, now: number): StartCheck {
  return {
    ts: now,
    days,
    fresh: plan.fresh,
    said,
    learned: plan.fresh.filter((k) => said.includes(k) || (!plan.recall.includes(k) && showed[k])),
    forgot: Object.keys(showed).filter((k) => !showed[k] && !plan.fresh.includes(k)),
  }
}

/** The questions of a check. Every word comes once, and those that were right come once more. */
export interface Check {
  queue: string[]
  second: boolean
  /** Right every time it was asked so far. */
  right: string[]
  wrong: string[]
  answered: number
}

export const startCheck = (words: StartWord[], rng: Rng): Check => ({ queue: shuffle(words.map((w) => w.key), rng), second: false, right: [], wrong: [], answered: 0 })

/** The check after the answer to the first question of the queue. No answer is not right. */
export function answered(check: Check, right: boolean, rng: Rng): Check {
  const [key, ...rest] = check.queue
  const next = {
    ...check,
    queue: rest,
    answered: check.answered + 1,
    right: right ? [...new Set([...check.right, key])] : check.right.filter((k) => k !== key),
    wrong: right ? check.wrong : [...check.wrong, key],
  }
  if (rest.length || check.second) return next
  // The word that was just asked doesn't open the second round.
  const queue = shuffle(next.right, rng)
  return { ...next, second: true, queue: queue[0] === key ? [...queue.slice(1), key] : queue }
}

/** Questions that are still to come, if the rest of the answers are right. */
export const questionsLeft = (c: Check): number => c.queue.length + (c.second ? 0 : c.right.length + c.queue.length)

/** What a check showed, by key. One that was stopped only tells about words that were decided. */
export const shownBy = (c: Check): Record<string, boolean> =>
  Object.fromEntries([...c.wrong.map((k) => [k, false] as const), ...c.right.filter((k) => c.second && !c.queue.includes(k)).map((k) => [k, true] as const)])

/** The pictures of one question: wrong ones of the same kind of word, and none that shows the target too as long as there are others. */
export function picturesFor(target: StartWord, words: StartWord[], book: Book, forms: Settings['verbForms'], places: number[], rng: Rng): StartWord[] {
  const near = new Set(words)
  const sentence = isSentence(target.info.word)
  const others = [...new Set([...words, ...[...book.values()].filter((w) => w.card && fitsForm(w.info.word, formOf(forms)))])].filter(
    (w) => w.key !== target.key && isSentence(w.info.word) === sentence && !tooClose(w.info.word, target.info.word),
  )
  const company = new Set(others.filter((w) => isCompany(target.info, w.info)))
  const order = sortByKeys(
    others,
    (w) => [inPicture(w.info, target.info) ? 1 : 0, company.size && !company.has(w) ? 1 : 0, w.info.word.category === target.info.word.category ? 0 : 1, near.has(w) ? 0 : 1],
    rng,
  )
  const beside = new Set(sentence ? besideSentence(target.info, order.map((w) => w.info), CHECK.pictures - 1, true) : [])
  const wrong = sentence ? order.filter((w) => beside.has(w.info)) : apartWords(order).slice(0, CHECK.pictures - 1)
  const place = nextPosition(places, wrong.length + 1, rng)
  places.push(place)
  return layOut(target, wrong, place)
}

// ---------- A story ----------

/** Told alone so many times, a story is known, and it's time for another one. */
const TOLD_WELL = 2

/** The story to tell now: of those that happen in the scenes, the first one that isn't told alone yet. */
export function storyFor(scenes: SceneId[], stories: StoryInfo[]): StoryInfo | undefined {
  const names = scenes.flatMap((id) => SCENES.find((s) => s.id === id)?.stories ?? [])
  const here = names.flatMap((name) => stories.find((s) => s.story === name) ?? [])
  const open = (s: StoryInfo) => s.ready && s.alone < TOLD_WELL
  return here.find(open) ?? stories.find(open) ?? here[0]
}

// ---------- After some days ----------

/** On how many days the new words of the plan were played. Without play there is nothing to check yet. */
export function daysPlayed(s: Snapshot, plan: StartPlan, book: Book): number {
  const ids = new Set(get(book, plan.fresh).map((w) => w.info.word.id))
  return new Set(s.trials.filter((t) => t.ts >= plan.madeAt && ids.has(t.wordId)).map((t) => t.dayKey)).size
}

/** A new scene, the same one with other words in place of those that were learned, or fewer words. */
export type Lesson = 'next' | 'same' | 'fewer'

export function lessonOf({ fresh, learned }: Pick<StartCheck, 'fresh' | 'learned'>): Lesson {
  const share = learned.length / Math.max(1, fresh.length)
  return share >= 0.75 ? 'next' : share > 0.25 ? 'same' : 'fewer'
}

/** Almost nothing was learned, twice in a row: it's time to ask somebody. */
export const stuck = (checks: StartCheck[]): boolean => checks.length > 1 && checks.slice(-2).every((c) => lessonOf(c) === 'fewer')
