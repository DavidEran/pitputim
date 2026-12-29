import type { WordKind } from '../db/types'
import { pickWords } from './pick'
import { sortByKeys, shuffle, type Rng } from './random'
import type { Snapshot, WordInfo } from './snapshot'
import { answerSequence } from './trueFalse'

/** What belongs where? (spec §9, G10). */

export type Kinds = [WordKind, WordKind]

/** A basket opens with this many words, and gets at most `MOST` in one game. */
export const FEWEST = 3
const MOST = 4

/** Kinds that share things: a plate goes with food as well as with the dishes. They never stand side by side. */
const MIXED: Kinds[] = [
  ['dishes', 'food'],
  ['dishes', 'home'],
  ['toys', 'home'],
  ['nature', 'food'],
  ['nature', 'animals'],
  ['body', 'clothes'],
]

export const kindOf = ({ word }: WordInfo): WordKind | undefined => (word.category === 'noun' ? word.kind : undefined)

/** The kinds with enough words for a basket. */
export function fullKinds(words: WordInfo[]): WordKind[] {
  const kinds = words.map(kindOf)
  return [...new Set(kinds)].filter((k): k is WordKind => k !== undefined && kinds.filter((x) => x === k).length >= FEWEST)
}

/** Every two baskets that can stand side by side. */
export function basketPairs(words: WordInfo[]): Kinds[] {
  const kinds = fullKinds(words)
  return kinds
    .flatMap((a, i) => kinds.slice(i + 1).map((b): Kinds => [a, b]))
    .filter((pair) => !MIXED.some((m) => m.every((k) => pair.includes(k))))
}

export interface SortRun {
  kinds: Kinds
  cards: { word: WordInfo; kind: WordKind }[]
}

/** Two baskets, other ones than last time if possible, and as many cards for each. */
export function sortRun(s: Snapshot, rng: Rng): SortRun {
  const last = s.trials.filter((t) => t.sort).at(-1)?.sort?.kinds
  const [pair] = sortByKeys(basketPairs(s.inPlay), (p) => [last && p.every((k) => last.includes(k)) ? 1 : 0], rng)
  const kinds = shuffle(pair, rng) as Kinds
  const [a, b] = kinds.map((kind) => {
    const of = (words: WordInfo[]) => words.filter((w) => kindOf(w) === kind)
    return pickWords({ current: of(s.current), review: of(s.review) }, MOST, rng)
  })
  const each = Math.min(a.length, b.length)
  const cards = answerSequence(each * 2, rng).map((first) => (first ? { word: a.pop()!, kind: kinds[0] } : { word: b.pop()!, kind: kinds[1] }))
  return { kinds, cards }
}
