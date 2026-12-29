import { useEffect, useRef, type PointerEvent } from 'react'
import { ScratchGrid } from '../engine/scratch'
import { CardImage } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { createReveal } from './revealScript'

/** The sponge's size, as a share of the card. */
const RADIUS = 0.115

export function revealGame(run: Run): Game {
  const { view, rubbed, play } = createReveal(run)
  return {
    run,
    play,
    View: function Reveal() {
      const { card, step, clean } = useStore(view)
      if (!card) return null
      return (
        <div className="stage">
          <div className="card big-card reveal-card" key={step}>
            <span className="card-face">
              <CardImage run={run} card={card} />
            </span>
            <Mud clean={clean} onRub={rubbed.send} />
          </div>
        </div>
      )
    },
  }
}

/** The mud, and the sponge that wipes it. Until the first touch the sponge shows by itself what to do. */
function Mud({ clean, onRub }: { clean: boolean; onRub: (share: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const sponge = useRef<HTMLDivElement>(null)
  const grid = useRef(new ScratchGrid(24, 24))
  const last = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (canvas.current) paintMud(canvas.current)
  }, [])

  const rub = (e: PointerEvent<HTMLDivElement>) => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx || clean) return
    const box = e.currentTarget.getBoundingClientRect()
    const at = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height }
    const from = last.current ?? at
    last.current = at
    grid.current.rub(from.x, from.y, at.x, at.y, RADIUS, RADIUS)
    const size = ctx.canvas.width
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineWidth = RADIUS * 2 * size
    ctx.beginPath()
    ctx.moveTo(from.x * size, from.y * size)
    ctx.lineTo(at.x * size, at.y * size)
    ctx.stroke()
    if (sponge.current) {
      sponge.current.classList.add('held')
      sponge.current.style.left = `${at.x * 100}%`
      sponge.current.style.top = `${at.y * 100}%`
    }
    onRub(grid.current.share)
  }

  return (
    <div
      className={`mud ${clean ? 'clean' : ''}`}
      onPointerDown={(e) => {
        if (!e.isPrimary) return
        e.currentTarget.setPointerCapture(e.pointerId)
        last.current = null
        rub(e)
      }}
      onPointerMove={(e) => {
        if (e.isPrimary && (e.buttons || e.pointerType === 'touch')) rub(e)
      }}
    >
      <canvas ref={canvas} />
      <div className="sponge" ref={sponge}>
        <svg viewBox="0 0 120 90" aria-hidden="true">
          <rect x="6" y="6" width="108" height="56" rx="16" fill="#ffd45e" />
          <path d="M6 50h108v14a18 18 0 0 1-18 18H24A18 18 0 0 1 6 64z" fill="#4fa351" />
          <g fill="#e6a91a">
            <circle cx="32" cy="24" r="7" />
            <circle cx="60" cy="34" r="5" />
            <circle cx="86" cy="22" r="8" />
          </g>
        </svg>
      </div>
    </div>
  )
}

function paintMud(canvas: HTMLCanvasElement): void {
  const size = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio))
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#8a5a34'
  ctx.fillRect(0, 0, size, size)
  // Blobs and pebbles, so it looks like mud and not like a brown square.
  const colors = ['#7a4d2b', '#9a6a41', '#825330', '#a37449']
  for (let i = 0; i < 90; i++) {
    const r = size * (0.02 + Math.random() * 0.07)
    ctx.globalAlpha = 0.35 + Math.random() * 0.3
    ctx.fillStyle = colors[i % colors.length]
    ctx.beginPath()
    ctx.ellipse(Math.random() * size, Math.random() * size, r * 1.7, r, Math.random() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 0.5
  ctx.fillStyle = '#5f3b20'
  for (let i = 0; i < 40; i++) {
    ctx.beginPath()
    ctx.arc(Math.random() * size, Math.random() * size, size * (0.004 + Math.random() * 0.008), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
