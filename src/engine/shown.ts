import type { Word } from '../db/types'
import { baseOf, LIBRARY, libraryCard } from '../library/library'
import { normalizeLabel, saysToo, tooClose, whoIn } from './label'
import type { WordInfo } from './snapshot'

/** What the library knows, by the name of the word. It holds for a photo with the same name too, and for one with that voice: whoever "kicks", kicks a ball. */
interface Known {
  category: string
  kind?: string
  /** The cards that have this name. Here and in `facts` a verb stands for both of its forms. */
  cards: string[]
  /** What is true about the picture: the cards of this name, the parts of a sentence, and what is clearly there too. */
  facts: Set<string>
  /** The names of what is clearly there too. */
  names: string[]
  /** Sentences. */
  parts?: string[]
  /** Colors, or feelings: of all the words on one scale only one is right. */
  scale?: string
}

const COLOR = 'איזה צבע?'
const SCALES = [COLOR, 'איך מרגישים פה?']

const library = new Map<string, Known>()
for (const card of LIBRARY) {
  const { label, word = label, category, kind, parts, ask, shows = [] } = card
  const there = shows.map((id) => libraryCard(id)!)
  for (const name of new Set([label, word].map(normalizeLabel))) {
    const before = library.get(name)
    library.set(name, {
      category,
      kind,
      parts,
      scale: ask && SCALES.includes(ask) ? ask : undefined,
      cards: [...(before?.cards ?? []), baseOf(card)],
      facts: new Set([...(before?.facts ?? []), baseOf(card), ...(parts ?? []), ...there.map(baseOf)]),
      names: [...(before?.names ?? []), ...there.map((c) => c.word ?? c.label)],
    })
  }
}
const known = ({ label, also }: Pick<Word, 'label' | 'also'>): Known | undefined => library.get(normalizeLabel(label)) ?? (also ? library.get(normalizeLabel(also)) : undefined)

const COLORS = LIBRARY.filter((c) => c.ask === COLOR).map(baseOf)

// ---------- Sentences ----------

export const isSentence = (word: Pick<Word, 'category'>): boolean => word.category === 'sentence'

const wordsOf = (label: string): string[] => normalizeLabel(label).split(/[\s,.!?־-]+/).filter(Boolean)

/** The parts of two sentences: as the library has them, or else just their words. */
function partsOf(a: Word, b: Word): [string[], string[]] {
  const [x, y] = [known(a)?.parts, known(b)?.parts]
  return x && y ? [x, y] : [wordsOf(a.label), wordsOf(b.label)]
}

/** The parts of `a` that `b` doesn't have: of "the boy eats an apple", next to "the girl eats an apple", only "the boy". */
export function differsIn(a: Word, b: Word): string[] {
  const [x, y] = partsOf(a, b)
  return x.filter((p) => !y.includes(p))
}

/** In how many parts two sentences differ. */
export const distance = (a: Word, b: Word): number => Math.max(differsIn(a, b).length, differsIn(b, a).length)

// ---------- What is in the picture? ----------

/** Whether what is said for `b` is right for the picture of `a` too. */
function shows(a: WordInfo, b: WordInfo): boolean {
  const [x, y] = [known(a.word), known(b.word)]
  // An apple is red too. Only for another color, or a sentence about one, it is known what color is there.
  if (y?.scale === COLOR && !COLORS.some((c) => x?.facts.has(c))) return true
  // Between two cards of the library it is known what is where, and words that only sound alike are not the same.
  if (x && y) return y.parts ? y.parts.every((p) => x.facts.has(p)) : y.cards.some((c) => x.facts.has(c))
  if (isSentence(a.word) && isSentence(b.word)) return !differsIn(b.word, a.word).length
  return saysToo(a.word.label, b.word.label) || !!x?.names.some((name) => saysToo(name, b.word.label))
}

/**
 * Whether the picture of one word clearly shows the other one. "Where is the ball?"
 * next to a child who kicks a ball has two right answers, so they stand side by side
 * only if there is nothing else. About a photo the names are all there is: "מעיל" is
 * in "לובש מעיל", and "לובש" is in "לובשת".
 */
export const inPicture = (a: WordInfo, b: WordInfo): boolean => shows(a, b) || shows(b, a)

// ---------- Who is in the picture? ----------

const SOMEBODY = { m: 'boy', f: 'girl' } as const

/**
 * Whether the name of `target` gives it away among these pictures: "a boy sleeps" can be
 * found by "a boy" alone, if there is no other boy. Then nobody has to know what sleeping is.
 */
export const isAlone = (target: WordInfo, others: WordInfo[]): boolean => {
  const who = whoIn(target.word.label)
  return who !== undefined && !others.some((w) => isCompany(target, w, who))
}

/** Somebody else of the same kind, who does something else. */
export const isCompany = (target: WordInfo, w: WordInfo, who = whoIn(target.word.label)): boolean =>
  who !== undefined &&
  w.word.id !== target.word.id &&
  !tooClose(w.word, target.word) &&
  (whoIn(w.word.label) === who || !!known(w.word)?.facts.has(SOMEBODY[who])) &&
  !inPicture(w, target)

/** The first `count` words, without two of which one is in the picture of the other, as long as there are others. */
export function withoutDoubles(words: WordInfo[], count: number): WordInfo[] {
  const first: WordInfo[] = []
  for (const w of words) if (first.length < count && !first.some((f) => inPicture(f, w))) first.push(w)
  return [...first, ...words.filter((w) => !first.includes(w))].slice(0, count)
}

// ---------- Is it wrong to say this word about that picture? ----------

/** Whoever is in a picture is somebody, somewhere, with hands and with clothes. */
const LOOSE = ['clothes', 'body', 'people', 'places']
/** Kinds with more in the picture than the thing itself. */
const SCENES = ['animals', 'body', 'people', 'places']

/** Right about many pictures of a person, whatever else happens there. Only these are surely wrong about each other. */
const FITS_MANY: [said: string, unless: string][] = [
  ['עומד', 'יושב'],
  ['יושב', 'עומד'],
  ['צוחק', 'בוכה'],
  ['מסתכל', 'ישן'],
]

/** What a word is. A photo starts as a noun, so without a kind nobody said yet what it is. */
function sort(word: Word): { category?: string; kind?: string } {
  if (word.category !== 'noun') return { category: word.category }
  const { category = word.kind && 'noun', kind = word.kind } = known(word) ?? {}
  return { category, kind: word.kind ?? kind }
}

/** A thing, and nobody in the picture: no person, and no animal with its eyes and its legs. */
const justThing = (word: Word): boolean => {
  const { category, kind } = sort(word)
  return category === 'noun' && kind !== undefined && !SCENES.includes(kind)
}

/**
 * How sure it is that `said` is wrong about the picture of `card`, for a question whose
 * answer is "no" (spec §8.4). A child who is right must not hear that it was a mistake.
 * 0: surely wrong. 1: nothing says that it fits. 2: linked to the picture.
 * `null`: it fits, or nobody knows what it is, so it is never asked.
 */
export function wrongAbout(card: WordInfo, said: WordInfo): 0 | 1 | 2 | null {
  const [c, s] = [card.word, said.word]
  if (c.id === s.id || tooClose(c, s) || shows(card, said)) return null
  // A photo with only a recording may be the same word once more.
  if (!normalizeLabel(c.label) || !normalizeLabel(s.label)) return null
  const linked = inPicture(card, said)
  if (isSentence(s)) {
    // The sentence says everything that the card says, and more. The picture may show the rest too.
    if (linked) return null
    if (!isSentence(c)) return justThing(c) ? 0 : 1
    // "A big dog" may be right about "the boy pets a dog".
    const [x, y] = partsOf(c, s)
    return x.length === y.length || !x.some((p) => y.includes(p)) ? 0 : 1
  }
  if (linked) return 2
  const { category, kind } = sort(s)
  const scale = known(s)?.scale
  // "Big" is right about many pictures. Next to its opposite it is simply wrong, and so is one color about another.
  if (category === 'adjective') return c.oppositeWordId === s.id || s.oppositeWordId === c.id || (scale && scale === known(c)?.scale) ? 0 : 1
  if (justThing(c)) return 0
  const many = FITS_MANY.find(([name]) => saysToo(name, s.label))
  if (many) return saysToo(many[1], c.label) ? 0 : 1
  // Two parts of the body, two people or two actions are told apart.
  const same = sort(c).category === category && sort(c).kind === kind
  if (category === 'noun' && kind) return LOOSE.includes(kind) && (kind === 'clothes' || !same) ? 1 : 0
  return category === 'verb' && same ? 0 : 1
}
