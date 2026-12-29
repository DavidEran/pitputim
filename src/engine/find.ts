import { pickWords } from './pick'
import { shuffle, type Rng } from './random'
import type { Snapshot, WordInfo } from './snapshot'

const MIN_GAP = 2
const MAX_OPTIONS = 4
const STREAK_TO_ADD = 3

/** The share of the questions that ask for a word the first time. The rest is mostly for asking again. */
const FIRST_SHARE = 5 / 8

/** The words of round 1, for a game of so many questions (spec §8.3). */
export const firstRound = (s: Snapshot, questions: number, rng: Rng): WordInfo[] =>
  pickWords(s, Math.round(questions * FIRST_SHARE), rng)

/**
 * Round 2: words that were missed in round 1, then words that are still new, then
 * words that did not come up yet. Only when there are few words, a word that was
 * right comes again. In an order that keeps a word's two turns apart when it can.
 */
export function secondRound(s: Snapshot, round1: WordInfo[], missed: Set<string>, count: number, rng: Rng): WordInfo[] {
  const wrong = round1.filter((w) => missed.has(w.word.id))
  const right = round1.filter((w) => !missed.has(w.word.id))
  const fresh = right.filter((w) => w.stage === 0)
  const rest = (words: WordInfo[]) => words.filter((w) => !round1.includes(w))
  const others = pickWords({ current: rest(s.current), review: rest(s.review) }, count, rng)
  const second = [
    ...shuffle(wrong, rng),
    ...shuffle(fresh, rng),
    ...others,
    ...shuffle(right.filter((w) => !fresh.includes(w)), rng),
  ].slice(0, count)

  // Questions between a word's turn in round 1 and its turn in round 2.
  const gap = (order: WordInfo[]) =>
    Math.min(...order.map((w, i) => (round1.includes(w) ? round1.length - 1 - round1.indexOf(w) + i : MIN_GAP)))
  let best = shuffle(second, rng)
  for (let i = 0; i < 60 && best.length > 1 && gap(best) < MIN_GAP; i++) {
    const other = shuffle(second, rng)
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
