import { shuffle, type Rng } from './random'
import type { WordInfo } from './snapshot'

const MIN_GAP = 2
const MAX_OPTIONS = 4
const STREAK_TO_ADD = 3

/**
 * Round 2 (spec §8.3): the words that are still new or were missed in round 1, in
 * a new order that keeps a word's two turns apart when it can.
 */
export function secondRound(round1: WordInfo[], missed: Set<string>, rng: Rng): WordInfo[] {
  const again = round1.filter((w) => w.stage === 0 || missed.has(w.word.id))
  // Trials between a word's turn in round 1 and its turn in round 2.
  const gap = (order: WordInfo[]) => Math.min(...order.map((w, i) => round1.length - 1 - round1.indexOf(w) + i))
  let best = shuffle(again, rng)
  for (let i = 0; i < 60 && best.length > 1 && gap(best) < MIN_GAP; i++) {
    const other = shuffle(again, rng)
    if (gap(other) > gap(best)) best = other
  }
  return best
}

/** How many cards to show (spec §8.4). It grows after a streak and never shrinks during a run. */
export class OptionCount {
  private streak = 0
  private count: number

  constructor(start: number) {
    this.count = start
  }

  get value(): number {
    return this.count
  }

  answered(firstTryCorrect: boolean): void {
    this.streak = firstTryCorrect ? this.streak + 1 : 0
    if (this.streak >= STREAK_TO_ADD && this.count < MAX_OPTIONS) {
      this.count++
      this.streak = 0
    }
  }
}
