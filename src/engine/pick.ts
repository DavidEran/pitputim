import { shuffle, sortByKeys, type Rng } from './random'
import type { WordInfo } from './snapshot'
import { THRESHOLDS } from './stages'

/** The share of a run that comes from the current words. The rest is review. */
const CURRENT_SHARE = 0.7

/** Weaker words sort first: new before known, then low accuracy, then not seen for longest (spec §8.1). */
export const weakness = (w: WordInfo): number[] => [
  w.stage,
  // Too few trials to judge: the word needs data most.
  w.n < THRESHOLDS.minTrialsForPercent ? -1 : w.accuracy,
  w.lastSeen,
]

/** The words of a run, in random order (spec §8.2). */
export function pickWords(from: { current: WordInfo[]; review: WordInfo[] }, count: number, rng: Rng): WordInfo[] {
  const order = (words: WordInfo[]) => sortByKeys(words, (w) => [w.selectionsToday, ...weakness(w)], rng)
  const current = order(from.current)
  const review = order(from.review)
  const total = Math.min(count, current.length + review.length)
  let fromCurrent = Math.min(current.length, Math.round(total * CURRENT_SHARE))
  const fromReview = Math.min(review.length, total - fromCurrent)
  fromCurrent = total - fromReview
  return shuffle([...current.slice(0, fromCurrent), ...review.slice(0, fromReview)], rng)
}
