import { useEffect, useState, type CSSProperties, type PointerEvent } from 'react'
import type { Card } from '../engine/cards'
import { PIECE_DOTS, pieceLooks, PIECES, snaps } from '../engine/puzzle'
import type { Game } from '../game/GameScreen'
import { imageUrl } from '../game/media'
import type { Run } from '../game/run'
import { SizeChoice } from '../game/SizeChoice'
import { useStore } from '../game/store'
import { createPuzzle } from './puzzleScript'

/** Pieces lie in the tray a little smaller than on the board. */
const TRAY_SCALE = 0.72

const SIZES = PIECES.map((value) => ({ value, squares: value, columns: Math.sqrt(value) }))

/** Which pieces look the same. If the picture can't be read, none do. */
function looksOf(image: HTMLImageElement, size: number): number[] {
  const side = size * PIECE_DOTS
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = side
  const pen = canvas.getContext('2d')
  try {
    if (!pen || !image.naturalWidth) throw new Error('no picture')
    pen.drawImage(image, 0, 0, side, side)
    return pieceLooks(pen.getImageData(0, 0, side, side).data, size)
  } catch {
    return Array.from({ length: size * size }, (_, i) => i)
  }
}

export function puzzleGame(run: Run): Game {
  const urlOf = (card: Card) => imageUrl(run.word(card.wordId).images.find((i) => i.id === card.imageId))

  const { view, chosen, place, help, play } = createPuzzle(run, async (card) => {
    const image = new Image()
    image.src = urlOf(card) ?? ''
    // A picture that can't be read still gets a square puzzle.
    await image.decode().catch(() => {})
    return {
      aspect: image.naturalHeight ? image.naturalWidth / image.naturalHeight : 1,
      looks: (size) => looksOf(image, size),
    }
  })

  return {
    run,
    play,
    help,
    View: function Puzzle() {
      const { card, aspect, size, tray, placed, homes, looks, solved } = useStore(view)
      const screen = useScreenSize()
      const [drag, setDrag] = useState<Drag | null>(null)
      if (!card) return <SizeChoice title="כמה חלקים?" sizes={SIZES} last={run.settings.puzzlePieces} onChoose={chosen.send} />
      const url = `url("${urlOf(card)}")`

      // The board is on the right and the tray on the left.
      const board = fit(screen.w * 0.52, screen.h - 116, aspect)
      const area = { x: screen.w * 0.44, y: 84, w: screen.w * 0.56 - 28, h: screen.h - 100 }
      const boardX = area.x + (area.w - board.w) / 2
      const boardY = area.y + (area.h - board.h) / 2
      const piece = { w: board.w / size, h: board.h / size }
      const cell = { w: (screen.w * 0.42 - 28) / size, h: area.h / size }
      const scale = Math.min(TRAY_SCALE, (cell.w - 14) / piece.w, (cell.h - 14) / piece.h)

      const spot = (home: number) => ({ x: boardX + (home % size) * piece.w, y: boardY + Math.floor(home / size) * piece.h })
      const rest = (i: number) => {
        const slot = tray.indexOf(i)
        return {
          x: 28 + ((slot % size) + 0.5) * cell.w - piece.w / 2,
          y: area.y + (Math.floor(slot / size) + 0.5) * cell.h - piece.h / 2,
        }
      }

      const drop = (i: number, d: Drag) => {
        const from = rest(i)
        const home = homes.find((h, other) => {
          const to = spot(h)
          const free = looks[other] === looks[i] && !placed.includes(other)
          return free && snaps(from.x + d.dx - to.x, from.y + d.dy - to.y, Math.min(piece.w, piece.h))
        })
        if (home !== undefined) place(i, home)
        setDrag(null)
      }

      return (
        <div className={`puzzle ${solved ? 'solved' : ''}`}>
          <div className="puzzle-board" style={{ left: boardX, top: boardY, width: board.w, height: board.h }}>
            {run.settings.puzzleGhost && <div className="puzzle-ghost" style={{ backgroundImage: url }} />}
            {tray.map((i) => (
              <div
                key={i}
                className="puzzle-slot"
                style={{ left: (i % size) * piece.w, top: Math.floor(i / size) * piece.h, width: piece.w, height: piece.h }}
              />
            ))}
          </div>
          {tray.map((i, slot) => {
            const done = placed.includes(i)
            const held = !done && drag?.piece === i
            const at = done ? spot(homes[i]) : rest(i)
            const x = at.x + (held ? drag.dx : 0)
            const y = at.y + (held ? drag.dy : 0)
            const style: CSSProperties & Record<'--i', number> = {
              '--i': slot,
              width: piece.w,
              height: piece.h,
              transform: `translate(${x}px, ${y}px) scale(${done || held ? 1 : scale})`,
              backgroundImage: url,
              backgroundSize: `${board.w}px ${board.h}px`,
              backgroundPosition: `${-(i % size) * piece.w}px ${-Math.floor(i / size) * piece.h}px`,
            }
            const move = (e: PointerEvent) =>
              drag && drag.pointer === e.pointerId
                ? { ...drag, dx: e.clientX - drag.startX, dy: e.clientY - drag.startY }
                : null
            return (
              <div
                key={i}
                className={`piece ${done ? 'done' : ''} ${held ? 'held' : ''}`}
                data-piece={i}
                style={style}
                onPointerDown={(e) => {
                  if (done || drag) return
                  e.currentTarget.setPointerCapture(e.pointerId)
                  setDrag({ piece: i, pointer: e.pointerId, startX: e.clientX, startY: e.clientY, dx: 0, dy: 0 })
                }}
                onPointerMove={(e) => {
                  const next = held && move(e)
                  if (next) setDrag(next)
                }}
                onPointerUp={(e) => {
                  const next = held && move(e)
                  if (next) drop(i, next)
                  // The help may have placed the piece while it was held.
                  else if (drag?.pointer === e.pointerId) setDrag(null)
                }}
                onPointerCancel={(e) => {
                  if (drag?.pointer === e.pointerId) setDrag(null)
                }}
              />
            )
          })}
        </div>
      )
    },
  }
}

interface Drag {
  piece: number
  pointer: number
  startX: number
  startY: number
  dx: number
  dy: number
}

/** The largest box of this shape that fits. */
function fit(w: number, h: number, aspect: number): { w: number; h: number } {
  return w / h > aspect ? { w: h * aspect, h } : { w, h: w / aspect }
}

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
