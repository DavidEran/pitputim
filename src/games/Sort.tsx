import { useRef, useState, type PointerEvent } from 'react'
import type { WordKind } from '../db/types'
import type { Card } from '../engine/cards'
import { CardImage, EarButton, Verdict } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { KINDS } from '../ui/kinds'
import { createSort } from './sortScript'

/** A card that is let go this close to a basket falls into it. */
const NEAR_PX = 40

export function sortGame(run: Run): Game {
  const { view, drops, play } = createSort(run)
  return {
    run,
    play,
    View: function Sort() {
      const { kinds, trial, card, wrong, placed, inside } = useStore(view)
      if (!kinds || !card) return null
      return (
        <div className="sort">
          <DragCard key={trial} run={run} card={card} placed={placed !== null} onDrop={drops.send} />
          <EarButton run={run} wordId={card.wordId} />
          <div className="baskets">
            {kinds.map((kind) => (
              <div key={kind} className={`basket ${wrong === kind ? 'wrong' : ''} ${placed === kind ? 'right' : ''}`} data-kind={kind}>
                <div className="basket-inside">
                  {inside[kind]?.map((c) => (
                    <span key={c.wordId}>
                      <CardImage run={run} card={c} />
                    </span>
                  ))}
                </div>
                <div className="basket-body">
                  <span className="basket-sign" aria-hidden="true">
                    {KINDS[kind].sign}
                  </span>
                  <b>{KINDS[kind].name}</b>
                </div>
                <Verdict right={wrong === kind ? false : undefined} />
              </div>
            ))}
          </div>
        </div>
      )
    },
  }
}

interface Offset {
  x: number
  y: number
}

/** The card follows the finger. Over the right basket it stays, and otherwise it goes back to its place. */
function DragCard({ run, card, placed, onDrop }: { run: Run; card: Card; placed: boolean; onDrop: (kind: WordKind) => void }) {
  const home = useRef<HTMLDivElement>(null)
  const held = useRef<{ pointer: number; x: number; y: number } | null>(null)
  const [drag, setDrag] = useState<Offset | null>(null)
  /** Over the basket it was last dropped on. */
  const [spot, setSpot] = useState<Offset>({ x: 0, y: 0 })

  const offset = (e: PointerEvent): Offset => ({ x: e.clientX - held.current!.x, y: e.clientY - held.current!.y })
  const isHeld = (e: PointerEvent) => held.current?.pointer === e.pointerId

  const drop = (e: PointerEvent) => {
    const box = home.current!.getBoundingClientRect()
    const { x, y } = offset(e)
    const middle = { x: box.left + box.width / 2 + x, y: box.top + box.height / 2 + y }
    for (const basket of document.querySelectorAll<HTMLElement>('.basket')) {
      const b = basket.getBoundingClientRect()
      const over = [middle, { x: e.clientX, y: e.clientY }].some(
        (p) => p.x > b.left - NEAR_PX && p.x < b.right + NEAR_PX && p.y > b.top - NEAR_PX,
      )
      if (!over) continue
      setSpot({ x: b.left + b.width / 2 - (box.left + box.width / 2), y: b.top + b.height * 0.18 - (box.top + box.height / 2) })
      onDrop(basket.dataset.kind as WordKind)
      return
    }
  }

  const at = placed ? spot : (drag ?? { x: 0, y: 0 })
  return (
    <div className="sort-home" ref={home}>
      <div
        className={`card sort-card ${placed ? 'picked placed' : ''} ${drag ? 'held' : ''}`}
        style={{ transform: `translate(${at.x}px, ${at.y}px) scale(${placed ? 0.62 : drag ? 1.04 : 1})` }}
        onPointerDown={(e) => {
          if (placed || held.current) return
          e.currentTarget.setPointerCapture(e.pointerId)
          held.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY }
          setDrag({ x: 0, y: 0 })
        }}
        onPointerMove={(e) => isHeld(e) && setDrag(offset(e))}
        onPointerUp={(e) => {
          if (!isHeld(e)) return
          drop(e)
          held.current = null
          setDrag(null)
        }}
        onPointerCancel={(e) => {
          if (!isHeld(e)) return
          held.current = null
          setDrag(null)
        }}
      >
        <span className="card-face">
          <CardImage run={run} card={card} />
        </span>
        <Verdict right={placed ? true : undefined} />
      </div>
    </div>
  )
}
