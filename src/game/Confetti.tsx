import { useEffect, useRef } from 'react'

const COLORS = ['#f2574b', '#ffc53d', '#4fa351', '#3f8fe0', '#a76bd6', '#ff8fb5', '#38b6a8']
const PIECES = 170
const SECONDS = 3.6

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  spin: number
  turn: number
  shape: number
  /** Some of the pieces are little pictures. */
  emoji?: string
}

/** Confetti thrown up from both bottom corners, falling over the whole screen, with small pictures in it. */
export function Confetti({ emoji }: { emoji: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const scale = Math.min(2, window.devicePixelRatio)
    const { clientWidth: w, clientHeight: h } = canvas
    canvas.width = w * scale
    canvas.height = h * scale
    ctx.scale(scale, scale)
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pieces: Piece[] = Array.from({ length: calm ? 40 : PIECES }, (_, i) => {
      const left = i % 2 === 0
      const angle = (left ? -1 : -2.14) + (Math.random() - 0.5) * 0.9
      const speed = h * (0.75 + Math.random() * 0.85)
      return {
        x: left ? -10 : w + 10,
        y: h * 0.92,
        vx: Math.cos(angle) * speed * 0.8,
        vy: Math.sin(angle) * speed,
        size: 9 + Math.random() * 9,
        color: COLORS[i % COLORS.length],
        spin: (Math.random() - 0.5) * 9,
        turn: Math.random() * 6,
        shape: i % 3,
        // An odd number, or they would all come from one corner.
        emoji: i % 5 === 0 ? emoji[(i / 5) % emoji.length] : undefined,
      }
    })
    let frame = 0
    let last = performance.now()
    const start = last
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const age = (now - start) / 1000
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = Math.min(1, Math.max(0, SECONDS - age) / 0.6)
      for (const p of pieces) {
        // Paper slows down quickly in the air, and then floats down.
        p.vx *= 1 - 1.5 * dt
        p.vy += (h * 0.95 - p.vy * 1.6) * dt
        p.x += (p.vx + Math.sin(age * 3 + p.turn) * 26) * dt
        p.y += p.vy * dt
        p.turn += p.spin * dt
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.turn)
        if (p.emoji) {
          ctx.font = `${p.size * 2.4}px sans-serif`
          ctx.fillText(p.emoji, -p.size * 1.2, p.size)
          ctx.restore()
          continue
        }
        ctx.scale(1, Math.cos(p.turn * 1.7))
        ctx.fillStyle = p.color
        if (p.shape === 0) ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66)
        else if (p.shape === 1) {
          ctx.beginPath()
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2)
          ctx.fill()
        } else ctx.fillRect(-p.size * 0.7, -p.size / 6, p.size * 1.4, p.size / 3)
        ctx.restore()
      }
      if (age < SECONDS) frame = requestAnimationFrame(draw)
      else ctx.clearRect(0, 0, w, h)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
    // The pictures belong to the world of the run, and stay the same.
  }, [emoji])
  return <canvas ref={ref} className="confetti" aria-hidden="true" />
}
