import cards from '../../art/cards.json'
import type { Word } from '../db/types'
import { normalizeLabel, saysToo, tooClose } from './label'
import type { WordInfo } from './snapshot'

/** What the library knows, by the name of the word. It holds for a photo with the same name too: whoever "kicks", kicks a ball. */
interface Known {
  category: string
  kind?: string
  shows: string[]
}
const nameOf = new Map(cards.map((c) => [c.id, c.label]))
const library = new Map<string, Known>()
for (const { label, category, kind, shows = [] } of cards) {
  const name = normalizeLabel(label)
  const before = library.get(name)?.shows ?? []
  library.set(name, { category, kind, shows: [...before, ...shows.map((id) => nameOf.get(id)!)] })
}
const known = ({ label }: Pick<Word, 'label'>): Known | undefined => library.get(normalizeLabel(label))

/** Whether the name of `b` is right for the picture of `a` too. */
const shows = (a: WordInfo, b: WordInfo): boolean =>
  saysToo(a.word.label, b.word.label) || !!known(a.word)?.shows.some((name) => saysToo(name, b.word.label))

/**
 * Whether the picture of one word clearly shows the other one. "Where is the ball?"
 * next to a child who kicks a ball has two right answers, so they stand side by side
 * only if there is nothing else. About a photo the names are all there is: "מעיל" is
 * in "לובש מעיל", and "לובש" is in "לובשת".
 */
export const inPicture = (a: WordInfo, b: WordInfo): boolean => shows(a, b) || shows(b, a)

/** The first `count` words, without two of which one is in the picture of the other, as long as there are others. */
export function withoutDoubles(words: WordInfo[], count: number): WordInfo[] {
  const first: WordInfo[] = []
  for (const w of words) if (first.length < count && !first.some((f) => inPicture(f, w))) first.push(w)
  return [...first, ...words.filter((w) => !first.includes(w))].slice(0, count)
}

// ---------- Is it wrong to say this word about that picture? ----------

const WORN_OR_BODY = ['clothes', 'body']

/** Right about many pictures of a person, whatever else happens there. Only these are surely wrong about each other. */
const FITS_MANY: [said: string, unless: string][] = [
  ['עומד', 'יושב'],
  ['יושב', 'עומד'],
  ['צוחק', 'בוכה'],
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
  return category === 'noun' && kind !== undefined && kind !== 'animals' && kind !== 'body'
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
  if (inPicture(card, said)) return 2
  const { category, kind } = sort(s)
  // "Big" is right about many pictures. Next to its opposite it is simply wrong.
  if (category === 'adjective') return c.oppositeWordId === s.id || s.oppositeWordId === c.id ? 0 : 1
  if (justThing(c)) return 0
  const many = FITS_MANY.find(([name]) => saysToo(name, s.label))
  if (many) return saysToo(many[1], c.label) ? 0 : 1
  const same = sort(c).category === category
  // Whoever is in the picture wears something and has hands. Two parts of the body, or two actions, are told apart.
  if (category === 'noun' && kind) return WORN_OR_BODY.includes(kind) && !(kind === 'body' && sort(c).kind === 'body') ? 1 : 0
  return category === 'verb' && same ? 0 : 1
}
