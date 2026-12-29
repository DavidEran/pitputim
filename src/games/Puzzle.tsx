import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import type { Card } from '../engine/cards'
import { gridFor, homeSpot, keep, outline, PIECES, snaps, TAB, table, type Spot } from '../engine/puzzle'
import type { Game } from '../game/GameScreen'
import { imageUrl } from '../game/media'
import type { Run } from '../game/run'
import { SizeChoice } from '../game/SizeChoice'
import { useStore } from '../game/store'
import { looksOf, puzzlePicture } from './puzzlePicture'
import { createPuzzle } from './puzzleScript'

/** The whole picture is seen before it falls apart. */
const WHOLE_MS = 1100
/** How long a piece flies to its place when the parent helps, as in games.css. */
const FLY_MS = 600
/** A finger next to a piece still takes it. */
const NEAR = 18

export function puzzleGame(run: Run): Game {
  const pictureOf = (card: Card) => run.word(card.wordId).images.find((i) => i.id === card.imageId)
  let picture: HTMLCanvasElement | null = null

  const game = createPuzzle(run, async (card) => {
    const image = pictureOf(card)
    const ready = (picture = await puzzlePicture(imageUrl(image), image?.libraryId !== undefined))
    return { aspect: ready.width / ready.height, looks: (grid) => looksOf(ready, grid) }
  })
  const { view, chosen, play, help } = game

  /** The pieces are moved by hand, outside React, so nothing is drawn again while a finger drags one. */
  function Board({ picture }: { picture: HTMLCanvasElement }) {
    const { aspect, grid, sides, placed, homes, solved } = useStore(view)
    const screen = useScreenSize()
    const t = useMemo(() => table(screen, aspect, grid), [screen, aspect, grid])
    const outlines = useMemo(() => sides.map((s) => outline(t.piece.w, t.piece.h, s)), [sides, t])
    const elements = useRef<(HTMLDivElement | null)[]>([])
    /** Where every loose piece lies, and how high in the pile. Empty while the picture is still whole. */
    const loose = useRef<(Spot & { z: number })[]>([])
    const top = useRef(0)
    const drags = useRef(new Map<number, { piece: number; dx: number; dy: number }>())
    const laidOn = useRef(t)

    const lay = useCallback((piece: number) => {
      const element = elements.current[piece]
      if (!element) return
      const { placed, homes } = view.get()
      const done = placed.includes(piece)
      const spot = done || !loose.current[piece] ? homeSpot(t, homes[piece], grid) : loose.current[piece]
      element.style.translate = `${spot.x - t.piece.w / 2}px ${spot.y - t.piece.h / 2}px`
      element.style.rotate = `${spot.turn}deg`
      element.style.zIndex = `${done ? 1 : (loose.current[piece]?.z ?? 1)}`
    }, [t, grid])

    const layAll = useCallback(() => homes.forEach((_, piece) => lay(piece)), [homes, lay])

    /** The picture falls apart, into a pile on both sides. */
    useEffect(() => {
      const timer = setTimeout(() => {
        loose.current = game.pile(laidOn.current).map((spot, i) => ({ ...spot, z: 2 + i }))
        top.current = 1 + loose.current.length
        void run.sound('whoosh')
        layAll()
      }, WHOLE_MS)
      return () => clearTimeout(timer)
    }, []) // Once, when the game starts.

    useLayoutEffect(() => {
      const before = laidOn.current
      if (before !== t) {
        // The screen was turned or resized: everything stays at the same part of it.
        laidOn.current = t
        loose.current = loose.current.map((s) => ({
          ...s,
          ...keep(t, { x: (s.x / before.screen.w) * t.screen.w, y: (s.y / before.screen.h) * t.screen.h }),
        }))
      }
      layAll()
    }, [t, layAll])

    /** A piece that has just found its place: it moves there, and whatever lies over the place makes room. */
    const last = placed.at(-1)
    useLayoutEffect(() => {
      if (last === undefined) return
      const element = elements.current[last]
      const helped = !element?.classList.contains('dropped')
      const home = homeSpot(t, view.get().homes[last], grid)
      loose.current.forEach((s, piece) => {
        const covers = Math.abs(s.x - home.x) < t.piece.w * 0.6 && Math.abs(s.y - home.y) < t.piece.h * 0.6
        if (!helped || piece === last || view.get().placed.includes(piece) || !covers) return
        const side = s.x < t.screen.w / 2 ? t.board.x / 2 : t.screen.w - t.board.x / 2
        loose.current[piece] = { ...s, ...keep(t, { x: side, y: s.y }) }
        lay(piece)
      })
      lay(last)
      if (!element || !helped) return
      // Over the other pieces while it flies.
      element.style.zIndex = `${++top.current}`
      const timer = setTimeout(() => lay(last), FLY_MS)
      return () => clearTimeout(timer)
    }, [last]) // Only when a piece was placed.

    /** The piece under the finger: the highest one that has something there, or else one that is very near. */
    function pieceAt(x: number, y: number): number | undefined {
      const { placed } = view.get()
      const held = new Set([...drags.current.values()].map((d) => d.piece))
      const candidates = loose.current
        .map((s, piece) => ({ ...s, piece }))
        .filter(({ piece }) => !placed.includes(piece) && !held.has(piece))
        .sort((a, b) => b.z - a.z)
      const pen = document.createElement('canvas').getContext('2d')
      const inside = (s: Spot & { piece: number }, near: number) => {
        const angle = (-s.turn * Math.PI) / 180
        const [dx, dy] = [x - s.x, y - s.y]
        const at = [dx * Math.cos(angle) - dy * Math.sin(angle) + t.piece.w / 2, dx * Math.sin(angle) + dy * Math.cos(angle) + t.piece.h / 2]
        const path = new Path2D(outlines[s.piece])
        if (!pen) return false
        pen.lineWidth = 2 * near
        return pen.isPointInPath(path, at[0], at[1]) || (near > 0 && pen.isPointInStroke(path, at[0], at[1]))
      }
      return (candidates.find((s) => inside(s, 0)) ?? candidates.find((s) => inside(s, NEAR)))?.piece
    }

    function lift(e: PointerEvent) {
      if (view.get().solved || (e.pointerType === 'mouse' && e.button !== 0)) return
      const piece = pieceAt(e.clientX, e.clientY)
      const element = piece === undefined ? null : elements.current[piece]
      if (piece === undefined || !element) return
      e.currentTarget.setPointerCapture(e.pointerId)
      const spot = loose.current[piece]
      drags.current.set(e.pointerId, { piece, dx: spot.x - e.clientX, dy: spot.y - e.clientY })
      loose.current[piece] = { ...spot, turn: 0, z: ++top.current }
      lay(piece)
      element.classList.add('held')
    }

    function move(e: PointerEvent) {
      const drag = drags.current.get(e.pointerId)
      if (!drag || view.get().placed.includes(drag.piece)) return
      const spot = loose.current[drag.piece]
      loose.current[drag.piece] = { ...spot, x: e.clientX + drag.dx, y: e.clientY + drag.dy }
      lay(drag.piece)
    }

    function drop(e: PointerEvent) {
      const drag = drags.current.get(e.pointerId)
      if (!drag) return
      drags.current.delete(e.pointerId)
      const element = elements.current[drag.piece]
      element?.classList.remove('held')
      // The help may have placed the piece while it was held.
      if (view.get().placed.includes(drag.piece)) return
      const spot = loose.current[drag.piece]
      const home = game.placesFor(drag.piece).find((h) => {
        const to = homeSpot(t, h, grid)
        return snaps(spot.x - to.x, spot.y - to.y, Math.min(t.piece.w, t.piece.h))
      })
      if (home !== undefined) {
        element?.classList.add('dropped')
        return game.place(drag.piece, home)
      }
      // It stays where it was put.
      loose.current[drag.piece] = { ...spot, ...keep(t, spot) }
      lay(drag.piece)
    }

    const { board, piece } = t
    const spark = last === undefined || solved ? undefined : homeSpot(t, homes[last], grid)
    return (
      <div
        className={`puzzle ${solved ? 'solved' : ''}`}
        onPointerDown={lift}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <div className="puzzle-board" style={{ left: board.x, top: board.y, width: board.w, height: board.h }}>
          {run.settings.puzzleGhost && <Whole className="puzzle-ghost" picture={picture} />}
          <svg width={board.w} height={board.h} viewBox={`0 0 ${board.w} ${board.h}`}>
            {outlines.map((d, i) => (
              <path key={i} d={d} transform={`translate(${(i % grid.cols) * piece.w} ${Math.floor(i / grid.cols) * piece.h})`} />
            ))}
          </svg>
        </div>
        {outlines.map((d, i) => (
          <div
            key={i}
            ref={(element) => void (elements.current[i] = element)}
            className="piece"
            data-piece={i}
            style={{ width: piece.w, height: piece.h }}
          >
            <Piece picture={picture} path={d} column={i % grid.cols} row={Math.floor(i / grid.cols)} w={piece.w} h={piece.h} board={board} />
          </div>
        ))}
        {spark && (
          <span key={last} className="puzzle-spark" style={{ left: spark.x, top: spark.y }} aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ rotate: `${i * 45}deg` }} />
            ))}
          </span>
        )}
        {solved && (
          <div className="puzzle-whole" style={{ left: board.x, top: board.y, width: board.w, height: board.h }}>
            <Whole picture={picture} />
          </div>
        )}
      </div>
    )
  }

  return {
    run,
    play,
    help,
    View: function Puzzle() {
      const { card, aspect } = useStore(view)
      if (!aspect || !picture) return null
      if (card) return <Board picture={picture} />
      const sizes = PIECES.map((value) => {
        const { cols, rows } = gridFor(value, aspect)
        return { value, label: cols * rows, squares: cols * rows, columns: cols }
      })
      return <SizeChoice title="כמה חלקים?" sizes={sizes} last={run.settings.puzzlePieces} onChoose={chosen.send} />
    },
  }
}

/** The whole picture. */
function Whole({ picture, className }: { picture: HTMLCanvasElement; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    ref.current?.getContext('2d')?.drawImage(picture, 0, 0)
  }, [picture])
  return <canvas ref={ref} className={className} width={picture.width} height={picture.height} />
}

/** One piece, drawn once: its shadow, its part of the picture, and an edge that catches the light. */
const Piece = memo(function Piece({
  picture,
  path,
  column,
  row,
  w,
  h,
  board,
}: {
  picture: HTMLCanvasElement
  path: string
  column: number
  row: number
  w: number
  h: number
  board: { w: number; h: number }
}) {
  const face = useRef<HTMLCanvasElement>(null)
  const shade = useRef<HTMLCanvasElement>(null)
  // Room for the tabs, and for a soft shadow.
  const around = Math.ceil(Math.min(w, h) * TAB) + 14
  const [width, height] = [w + 2 * around, h + 2 * around]
  useLayoutEffect(() => {
    const sharp = Math.min(window.devicePixelRatio || 1, 2)
    const shape = new Path2D(path)
    const start = (canvas: HTMLCanvasElement | null, scale: number) => {
      const pen = canvas?.getContext('2d')
      if (!canvas || !pen) return null
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      pen.scale(scale, scale)
      pen.translate(around, around)
      return pen
    }
    const dark = start(shade.current, 0.5)
    if (dark) {
      dark.shadowColor = 'rgb(48 30 74 / 0.9)'
      dark.shadowBlur = 5
      dark.fillStyle = 'rgb(48 30 74)'
      dark.fill(shape)
    }
    const pen = start(face.current, sharp)
    if (!pen) return
    pen.save()
    pen.clip(shape)
    pen.imageSmoothingQuality = 'high'
    pen.drawImage(picture, -column * w, -row * h, board.w, board.h)
    pen.lineWidth = 4
    pen.translate(1.6, 1.6)
    pen.strokeStyle = 'rgb(255 255 255 / 0.6)'
    pen.stroke(shape)
    pen.translate(-3.2, -3.2)
    pen.strokeStyle = 'rgb(40 24 60 / 0.3)'
    pen.stroke(shape)
    pen.restore()
    pen.lineWidth = 1
    pen.strokeStyle = 'rgb(40 24 60 / 0.45)'
    pen.stroke(shape)
  }, [picture, path, column, row, w, h, board.w, board.h, around, width, height])
  const style = { left: -around, top: -around, width, height }
  return (
    <>
      <canvas ref={shade} className="piece-shadow" style={style} />
      <canvas ref={face} style={style} />
    </>
  )
})

function useScreenSize(): { w: number; h: number } {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight })
  const [size, setSize] = useState(read)
  useEffect(() => {
    const update = () => setSize(read())
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return size
}
