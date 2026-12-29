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

/** Dots across one piece, enough to tell two pieces apart. */
export const PIECE_DOTS = 24
/** The same color, for the eye: out of 255. */
const SAME_COLOR = 10

/**
 * Which pieces look the same, such as two that show only background. `dots` are the
 * RGBA values of the picture, PIECE_DOTS across every piece. Pieces with the same
 * number in the answer can take each other's place.
 */
export function pieceLooks(dots: ArrayLike<number>, size: number): number[] {
  const row = size * PIECE_DOTS
  const start = (piece: number, y: number) =>
    ((Math.floor(piece / size) * PIECE_DOTS + y) * row + (piece % size) * PIECE_DOTS) * 4
  const same = (a: number, b: number) => {
    for (let y = 0; y < PIECE_DOTS; y++) {
      for (let i = 0; i < PIECE_DOTS * 4; i++) {
        if (Math.abs(dots[start(a, y) + i] - dots[start(b, y) + i]) > SAME_COLOR) return false
      }
    }
    return true
  }
  const looks: number[] = []
  for (let piece = 0; piece < size * size; piece++) {
    const twin = looks.findIndex((look, other) => look === other && same(other, piece))
    looks.push(twin < 0 ? piece : twin)
  }
  return looks
}
