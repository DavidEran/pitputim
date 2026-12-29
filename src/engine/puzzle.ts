import { shuffle, sortByKeys, type Rng } from './random'
import type { Snapshot, WordInfo } from './snapshot'

export const PIECES = [4, 9, 16] as const
export type Pieces = (typeof PIECES)[number]

/** A current word for a puzzle: not one of the last puzzles, and practiced today if possible. */
export function pickPuzzleWord(s: Pick<Snapshot, 'current' | 'review' | 'today'>, rng: Rng): WordInfo {
  const lastPlayed = (w: WordInfo) => w.trials.filter((t) => t.game === 'puzzle').at(-1)?.ts ?? 0
  return sortByKeys(
    s.current.length ? s.current : s.review,
    (w) => [w.trials.some((t) => t.dayKey === s.today && t.kind !== 'activity') ? 0 : 1, lastPlayed(w)],
    rng,
  )[0]
}

/** The order of pieces in the tray: shuffled, and never already solved. */
export function trayOrder(pieces: number, rng: Rng): number[] {
  const solved = Array.from({ length: pieces }, (_, i) => i)
  const order = shuffle(solved, rng)
  return order.every((p, i) => p === i) ? [...order.slice(1), order[0]] : order
}

/** Close enough to click into place. */
export function snaps(dx: number, dy: number, pieceWidth: number): boolean {
  return Math.hypot(dx, dy) <= pieceWidth * 0.35
}
