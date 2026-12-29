import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import type { Card } from '../engine/cards'
import { CardFace, CardImage, EarButton, stateOf } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { createLight } from './lightScript'

/** A finger that moved less than this tapped, and did not drag the light. */
const TAP_PX = 20

/** The pictures hang a little crooked: shifts as shares of a picture, and degrees. */
const HANG = [
  { x: -0.1, y: 0.1, turn: -5 },
  { x: 0.06, y: -0.06, turn: 4 },
  { x: 0.1, y: 0.12, turn: -3 },
  { x: 0.02, y: -0.08, turn: 5 },
  { x: -0.08, y: 0.06, turn: -4 },
  { x: 0.08, y: -0.1, turn: 3 },
]

export function lightGame(run: Run): Game {
  const { view, taps, play } = createLight(run)
  return {
    run,
    play,
    View: function Light() {
      const { wall, places, found, choices } = useStore(view)
      if (!choices) return null
      const picture = (card: Card, i: number) => {
        const lit = found.includes(card.wordId)
        const state = lit ? 'found' : stateOf(choices, card)
        const { x, y, turn } = HANG[i]
        return (
          <div
            key={card.wordId}
            className={`card dark-card ${state}`}
            data-word={lit ? undefined : card.wordId}
            style={{ translate: `${x * 100}% ${y * 100}%`, rotate: `${turn}deg` }}
          >
            {lit ? (
              <span className="card-face">
                <CardImage run={run} card={card} />
              </span>
            ) : (
              <CardFace run={run} card={card} choices={choices} />
            )}
          </div>
        )
      }
      return (
        <Room onPick={taps.send}>
          <div className="dark-wall" key={wall}>
            {places.map(picture)}
          </div>
          <EarButton run={run} wordId={choices.targetId} />
        </Room>
      )
    },
  }
}

interface Point {
  x: number
  y: number
}

/**
 * The dark, and the light that follows the finger. Only what is already lit can be
 * tapped: a tap in the dark moves the light there, so nobody picks a hidden card.
 */
function Room({ onPick, children }: { onPick: (wordId: string) => void; children: ReactNode }) {
  const room = useRef<HTMLDivElement>(null)
  const light = useRef<Point>({ x: 0, y: 0 })
  const held = useRef<{ pointer: number; from: Point; light: Point; tapped?: string } | null>(null)
  const [touched, setTouched] = useState(false)

  const shine = (at: Point) => {
    light.current = at
    room.current?.style.setProperty('--x', `${at.x}px`)
    room.current?.style.setProperty('--y', `${at.y}px`)
  }

  useLayoutEffect(() => {
    const { clientWidth, clientHeight } = room.current!
    shine({ x: clientWidth * 0.46, y: clientHeight * 0.54 })
  }, [])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || (e.target as Element).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setTouched(true)
    const at = { x: e.clientX, y: e.clientY }
    const radius = e.currentTarget.querySelector('.light-ring')!.clientWidth / 2
    const lit = Math.hypot(at.x - light.current.x, at.y - light.current.y) < radius
    if (!lit) shine(at)
    held.current = { pointer: e.pointerId, from: at, light: light.current, tapped: lit ? wordAt(e.currentTarget, at) : undefined }
  }

  const move = (e: PointerEvent) => {
    const h = held.current
    if (h?.pointer !== e.pointerId) return
    const [dx, dy] = [e.clientX - h.from.x, e.clientY - h.from.y]
    if (h.tapped && Math.hypot(dx, dy) < TAP_PX) return
    h.tapped = undefined
    shine({ x: h.light.x + dx, y: h.light.y + dy })
  }

  const up = (e: PointerEvent) => {
    const h = held.current
    if (h?.pointer !== e.pointerId) return
    held.current = null
    if (h.tapped && e.type === 'pointerup') onPick(h.tapped)
  }

  return (
    <div
      ref={room}
      className={`dark-room ${touched ? '' : 'untouched'}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {children}
      <div className="darkness" aria-hidden="true" />
      <div className="light-ring" aria-hidden="true" />
    </div>
  )
}

/** The card at this point that is still looked for. */
function wordAt(room: Element, { x, y }: Point): string | undefined {
  const cards = [...room.querySelectorAll<HTMLElement>('[data-word]')]
  return cards.find((card) => {
    const box = card.getBoundingClientRect()
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
  })?.dataset.word
}
