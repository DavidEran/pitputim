import { shuffle, sortByKeys, type Rng } from './random'
import type { Snapshot, WordInfo } from './snapshot'

/** What a parent chooses from. A picture that isn't square gets a few more, see `gridFor`. */
export const PIECES = [4, 9, 16] as const
export type Pieces = (typeof PIECES)[number]

export interface Grid {
  cols: number
  rows: number
}

/** A current word for a puzzle: not one of the last puzzles, and practiced today if possible. */
export function pickPuzzleWord(s: Pick<Snapshot, 'current' | 'review' | 'today'>, rng: Rng): WordInfo {
  const lastPlayed = (w: WordInfo) => w.trials.filter((t) => t.game === 'puzzle').at(-1)?.ts ?? 0
  return sortByKeys(
    s.current.length ? s.current : s.review,
    (w) => [w.trials.some((t) => t.dayKey === s.today && t.kind !== 'activity') ? 0 : 1, lastPlayed(w)],
    rng,
  )[0]
}

/** Pieces that are nearly square: 4, 9 or 16 of a square picture, and 6, 12 or 20 of a wide or a tall one. */
export function gridFor(pieces: Pieces, aspect: number): Grid {
  const n = Math.sqrt(pieces)
  const more = Math.sqrt((n + 1) / n)
  return { cols: aspect > more ? n + 1 : n, rows: aspect < 1 / more ? n + 1 : n }
}

/** The sides of a piece, clockwise from the top: 0 is the straight edge of the picture, 1 a tab, and -1 a hole for one. */
export type Sides = [top: number, right: number, bottom: number, left: number]

/** Cuts the picture. Where one piece has a tab, its neighbor has the hole. */
export function cut({ cols, rows }: Grid, rng: Rng): Sides[] {
  const pieces: Sides[] = []
  const tab = () => (rng() < 0.5 ? 1 : -1)
  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols
    pieces.push([
      i < cols ? 0 : -pieces[i - cols][2],
      col === cols - 1 ? 0 : tab(),
      i >= cols * (rows - 1) ? 0 : tab(),
      col === 0 ? 0 : -pieces[i - 1][1],
    ])
  }
  return pieces
}

/** How far a tab sticks out, as a part of the shorter side of a piece. */
export const TAB = 0.25

/**
 * The outline of a piece as an SVG path, with its top left corner at 0,0. Every side is the
 * same curve, so a tab always fits its hole: three curves, for the neck, the head and the neck.
 */
export function outline(w: number, h: number, sides: Sides): string {
  const size = Math.min(w, h)
  const corners = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ]
  let path = 'M0 0'
  sides.forEach((side, i) => {
    const [x, y] = corners[i]
    const [toX, toY] = corners[(i + 1) % 4]
    if (!side) {
      path += `L${toX} ${toY}`
      return
    }
    const length = i % 2 ? h : w
    const [alongX, alongY] = [(toX - x) / length, (toY - y) / length]
    /** `along` from the middle of the side, `out` of the piece: both in parts of `size`. */
    const at = (along: number, out: number) => {
      const a = length / 2 + along * size
      const o = out * size * side
      return `${round(x + a * alongX + o * alongY)} ${round(y + a * alongY - o * alongX)}`
    }
    const start = `${round(x + 0.2 * length * alongX)} ${round(y + 0.2 * length * alongY)}`
    const end = `${round(x + 0.8 * length * alongX)} ${round(y + 0.8 * length * alongY)}`
    path += `C${start} ${at(0, -0.1)} ${at(-0.1, 0.1)}`
    path += `C${at(-0.2, 0.3)} ${at(0.2, 0.3)} ${at(0.1, 0.1)}`
    path += `C${at(0, -0.1)} ${end} ${toX} ${toY}`
  })
  return `${path}Z`
}

const round = (n: number) => Math.round(n * 100) / 100

export interface Spot {
  /** The middle of the piece. */
  x: number
  y: number
  /** In degrees. */
  turn: number
}

/** The corner with the pause and help buttons. Nothing is dropped under them. */
export const CORNER = { w: 196, h: 104 }
const MARGIN = 10

export interface Table {
  screen: { w: number; h: number }
  /** The board, from the top left corner of the screen. */
  board: { x: number; y: number; w: number; h: number }
  piece: { w: number; h: number }
}

/** The board in the middle, as large as it can be while there is room for the pieces next to it on both sides. */
export function table(screen: Table['screen'], aspect: number, { cols, rows }: Grid): Table {
  const share = cols * rows > 6 ? 0.5 : 1 / (1 + 2.5 / cols)
  const w = Math.min(screen.w * share, (screen.h - 52) * aspect)
  const h = w / aspect
  return { screen, board: { x: (screen.w - w) / 2, y: (screen.h - h) / 2, w, h }, piece: { w: w / cols, h: h / rows } }
}

/** The middle of a place on the board. */
export function homeSpot({ board, piece }: Table, home: number, { cols }: Grid): Spot {
  return { x: board.x + ((home % cols) + 0.5) * piece.w, y: board.y + (Math.floor(home / cols) + 0.5) * piece.h, turn: 0 }
}

/** The pile: the pieces lie on both sides of the board, a little turned and over each other. */
export function scatter({ screen, board, piece }: Table, count: number, rng: Rng): Spot[] {
  const spots: Spot[] = []
  const wide = piece.w * (1 + TAB)
  const tall = piece.h * (1 + TAB)
  for (const right of [true, false]) {
    const here = right ? Math.ceil(count / 2) : Math.floor(count / 2)
    const cols = here > 2 && board.x > wide * 1.45 ? 2 : 1
    const rows = Math.ceil(here / cols)
    const from = { x: (right ? board.x + board.w : 0) + MARGIN + wide / 2, y: (right ? MARGIN : CORNER.h) + tall / 2 }
    const room = { x: board.x - 2 * MARGIN - wide, y: screen.h - MARGIN - tall / 2 - from.y }
    for (let i = 0; i < here; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      // One column goes from side to side a little, and more of every piece is seen.
      const across = cols > 1 ? col : row % 2
      const down = rows > 1 ? row / (rows - 1) : 0.5
      spots.push({
        x: from.x + room.x * across + (rng() - 0.5) * 0.12 * piece.w,
        y: from.y + room.y * down + (rng() - 0.5) * 0.12 * piece.h,
        turn: (rng() - 0.5) * 22,
      })
    }
  }
  return shuffle(spots, rng)
}

/** Where a piece stays when it is let go: exactly there, but never off the screen or under the buttons. */
export function keep({ screen, piece }: Table, { x, y }: { x: number; y: number }): { x: number; y: number } {
  const [halfW, halfH] = [piece.w / 2, piece.h / 2]
  const kept = {
    x: Math.min(Math.max(x, halfW), screen.w - halfW),
    y: Math.min(Math.max(y, halfH), screen.h - halfH),
  }
  if (kept.x - halfW < CORNER.w && kept.y - halfH < CORNER.h) kept.y = CORNER.h + halfH
  return kept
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
 * RGBA values of the picture, PIECE_DOTS across and down every piece. Pieces with the
 * same number in the answer can take each other's place, if they are also cut the same.
 */
export function pieceLooks(dots: ArrayLike<number>, { cols, rows }: Grid): number[] {
  const row = cols * PIECE_DOTS
  const start = (piece: number, y: number) =>
    ((Math.floor(piece / cols) * PIECE_DOTS + y) * row + (piece % cols) * PIECE_DOTS) * 4
  const same = (a: number, b: number) => {
    for (let y = 0; y < PIECE_DOTS; y++) {
      for (let i = 0; i < PIECE_DOTS * 4; i++) {
        if (Math.abs(dots[start(a, y) + i] - dots[start(b, y) + i]) > SAME_COLOR) return false
      }
    }
    return true
  }
  const looks: number[] = []
  for (let piece = 0; piece < cols * rows; piece++) {
    const twin = looks.findIndex((look, other) => look === other && same(other, piece))
    looks.push(twin < 0 ? piece : twin)
  }
  return looks
}
