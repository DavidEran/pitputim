import type { WordKind } from '../db/types'
import { pickWords } from './pick'
import { sortByKeys, shuffle, type Rng } from './random'
import type { Snapshot, WordInfo } from './snapshot'
import { answerSequence } from './trueFalse'

/** What belongs where? (spec §9, G10). */

export type Kinds = [WordKind, WordKind]

/** A good basket has this many words. */
export const FEWEST = 3

/** Kinds that share things: a plate goes with food as well as with the dishes. They stand side by side only if there is nothing else. */
const MIXED: Kinds[] = [
  ['dishes', 'food'],
  ['dishes', 'home'],
  ['toys', 'home'],
  ['nature', 'food'],
  ['nature', 'animals'],
  ['body', 'clothes'],
  ['people', 'body'],
  ['people', 'clothes'],
  ['places', 'home'],
  ['places', 'nature'],
  ['places', 'toys'],
  ['shapes', 'body'],
]

export const kindOf = ({ word }: WordInfo): WordKind | undefined => (word.category === 'noun' ? word.kind : undefined)

const isMixed = (pair: Kinds): boolean => MIXED.some((m) => m.every((k) => pair.includes(k)))

const countOf = (words: WordInfo[], kind: WordKind): number => words.filter((w) => kindOf(w) === kind).length

/** Any two baskets that get at least `fewest` words each. */
export function anyBaskets(words: WordInfo[], fewest = 1): Kinds[] {
  const kinds = [...new Set(words.map(kindOf))].filter((k) => k !== undefined).filter((k) => countOf(words, k) >= fewest)
  return kinds.flatMap((a, i) => kinds.slice(i + 1).map((b): Kinds => [a, b]))
}

/** The baskets that make a good game: enough words for each, and no word that goes with both. */
export const basketPairs = (words: WordInfo[]): Kinds[] => anyBaskets(words, FEWEST).filter((p) => !isMixed(p))

export interface SortRun {
  kinds: Kinds
  cards: { word: WordInfo; kind: WordKind }[]
}

/** Two baskets, other ones than last time if possible, and as many cards for each. At most `count` cards, or one more. */
export function sortRun(s: Snapshot, count: number, rng: Rng): SortRun {
  const last = s.trials.filter((t) => t.sort).at(-1)?.sort?.kinds
  const good = basketPairs(s.inPlay)
  const pairs = good.length
    ? good
    : // A parent plays before there are good ones: the clearest baskets, and then the fullest.
      sortByKeys(anyBaskets(s.inPlay), (p) => [Number(isMixed(p)), -Math.min(...p.map((k) => countOf(s.inPlay, k)))], rng).slice(0, 1)
  const [pair] = sortByKeys(pairs, (p) => [last && p.every((k) => last.includes(k)) ? 1 : 0], rng)
  const kinds = shuffle(pair, rng) as Kinds
  const [a, b] = kinds.map((kind) => {
    const of = (words: WordInfo[]) => words.filter((w) => kindOf(w) === kind)
    return pickWords({ current: of(s.current), review: of(s.review) }, Math.ceil(count / 2), rng)
  })
  const each = Math.min(a.length, b.length)
  const cards = answerSequence(each * 2, rng).map((first) => (first ? { word: a.pop()!, kind: kinds[0] } : { word: b.pop()!, kind: kinds[1] }))
  return { kinds, cards }
}
