import type { Trial } from '../db/types'
import { shuffle, sortByKeys, type Rng } from './random'
import type { WordInfo } from './snapshot'

const LEVELS = [4, 6, 9] as const
export type Pieces = (typeof LEVELS)[number]

/** Rows and columns. Six pieces follow the picture's shape. */
export function grid(pieces: Pieces, wide: boolean): { rows: number; cols: number } {
  if (pieces === 4) return { rows: 2, cols: 2 }
  if (pieces === 9) return { rows: 3, cols: 3 }
  return wide ? { rows: 2, cols: 3 } : { rows: 3, cols: 2 }
}

/** Auto mode (spec §9, G4): up after two puzzles finished alone, down after an unfinished one or two helps. */
export function puzzlePieces(trials: Trial[]): Pieces {
  let level = 0
  let alone = 0
  for (const { puzzle } of trials) {
    if (!puzzle) continue
    if (!puzzle.completed || puzzle.helpsUsed >= 2) {
      level = Math.max(0, level - 1)
      alone = 0
    } else if (puzzle.helpsUsed === 0) {
      alone++
      if (alone === 2) {
        level = Math.min(LEVELS.length - 1, level + 1)
        alone = 0
      }
    } else alone = 0
  }
  return LEVELS[level]
}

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
