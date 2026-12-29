import type { Trial } from '../db/types'
import { shuffle, sortByKeys, type Rng } from './random'
import type { WordInfo } from './snapshot'

export const PIECES = [4, 9, 16] as const
export type Pieces = (typeof PIECES)[number]

/** A current word for a puzzle or a reveal: not one this game just showed, and practiced today if possible. */
export function pickRewardWords(
  from: { current: WordInfo[]; review: WordInfo[] },
  game: Trial['game'],
  count: number,
  today: string,
  rng: Rng,
): WordInfo[] {
  const pool = from.current.length >= count ? from.current : [...from.current, ...from.review]
  const lastPlayed = (w: WordInfo) => w.trials.filter((t) => t.game === game).at(-1)?.ts ?? 0
  return sortByKeys(
    pool,
    (w) => [w.trials.some((t) => t.dayKey === today && t.kind !== 'activity') ? 0 : 1, lastPlayed(w)],
    rng,
  ).slice(0, count)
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
