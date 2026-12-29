import { useId, type ReactNode } from 'react'
import type { RacerId } from '../db/types'
import { LEVELS, type Level } from './paint'
import { RacerArt, RACERS } from './worlds'

/** A special sticker (spec §12): the racer in a scene of its own, in a frame with stars for its level. */

/** The frame, from the top to the bottom, and the scene in it. */
const COLORS: Record<Level, { frame: string[]; scene: string[] }> = {
  silver: { frame: ['#ffffff', '#9aa7b4', '#eef2f6', '#77848f'], scene: ['#f4f8fc', '#a9b9c9'] },
  flames: { frame: ['#ffd23f', '#f2622a', '#b3201a'], scene: ['#ffe9a8', '#ffb03a'] },
  rainbow: { frame: ['#f2574b', '#ff9f38', '#ffd93d', '#5cc768', '#3b9fe3', '#9363cf'], scene: ['#8fd3f7', '#e9f8ff'] },
  glow: { frame: ['#3dfc8b', '#19b3a0', '#2f6bff'], scene: ['#070a24', '#1c2352'] },
  royal: { frame: ['#fff0b0', '#f0b429', '#b87a10', '#ffe48a'], scene: ['#7b3fc4', '#35155f'] },
}
const HIDDEN = { frame: ['#cfc7d8', '#b5abc2'], scene: ['#efeaf4', '#d8d0e2'] }

const STAR = 'M0 -13L3.900 -4.800L12.900 -3.700L6.300 2.500L8 11.400L0 7L-8 11.400L-6.300 2.500L-12.900 -3.700L-3.900 -4.800Z'

/** One tongue of fire, `w` wide and `h` high. */
const tongue = (x: number, w: number, h: number) =>
  `M${x - w} 292C${x - w * 1.3} ${292 - h * 0.45} ${x - w * 0.1} ${292 - h * 0.5} ${x - w * 0.35} ${292 - h}C${x + w * 0.5} ${292 - h * 0.8} ${x + w * 0.35} ${292 - h * 0.55} ${x + w * 0.6} ${292 - h * 0.45}C${x + w * 1.2} ${292 - h * 0.3} ${x + w * 1.2} ${292 - h * 0.15} ${x + w} 292Z`
const FIRE = [
  { color: '#e8391d', at: [[48, 48, 200], [122, 50, 246], [198, 50, 214], [266, 46, 250]] },
  { color: '#ff8a24', at: [[30, 40, 120], [86, 40, 168], [156, 42, 150], [230, 42, 176], [284, 34, 110]] },
  { color: '#ffd23f', at: [[52, 34, 74], [116, 34, 96], [186, 34, 84], [252, 34, 100]] },
]

const SPARKS = [[54, 58], [246, 50], [236, 214], [48, 206], [150, 40]]

const scenes: Record<Level, ReactNode> = {
  silver: (
    <>
      <g className="special-rays" fill="#fff" opacity="0.55">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d="M150 140L130 -120H170Z" transform={`rotate(${i * 40} 150 140)`} />
        ))}
      </g>
      <g className="special-sparks" fill="#fff">
        {SPARKS.map(([x, y]) => (
          <path key={x} d="M0 -17Q2 -2 17 0Q2 2 0 17Q-2 2 -17 0Q-2 -2 0 -17Z" transform={`translate(${x} ${y})`} />
        ))}
      </g>
    </>
  ),
  flames: (
    <>
      {FIRE.map(({ color, at }) => (
        <path key={color} className="special-fire" d={at.map(([x, w, h]) => tongue(x, w, h)).join('')} fill={color} />
      ))}
    </>
  ),
  rainbow: (
    <>
      {COLORS.rainbow.frame.map((color, i) => (
        <circle key={color} className="special-arc" cx="150" cy="262" r={214 - i * 17} fill="none" stroke={color} strokeWidth="18" />
      ))}
      <g fill="#fff">
        <path d="M18 246a24 24 0 0 1 30 -24a28 28 0 0 1 50 4a22 22 0 0 1 14 40V300H18Z" />
        <path d="M282 246a24 24 0 0 0 -30 -24a28 28 0 0 0 -50 4a22 22 0 0 0 -14 40V300H282Z" />
      </g>
    </>
  ),
  glow: (
    <>
      <circle cx="236" cy="66" r="24" fill="#fff6c2" />
      <circle cx="226" cy="60" r="21" fill="#0d1230" />
      <g className="special-sparks" fill="#fff">
        {[[52, 60, 3], [92, 40, 2], [132, 66, 2.5], [176, 42, 3], [262, 130, 2], [44, 120, 2], [268, 200, 2.5]].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <ellipse cx="150" cy="214" rx="120" ry="20" fill="#3dfc8b" opacity="0.22" />
    </>
  ),
  royal: (
    <>
      <g className="special-rays" fill="#ffd24a" opacity="0.5">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M150 140L132 -120H168Z" transform={`rotate(${i * 30} 150 140)`} />
        ))}
      </g>
      <path d="M14 214H286V292H14Z" fill="#c62a3f" />
      <path d="M14 214H286M14 226H286" stroke="#ffd24a" strokeWidth="4" />
    </>
  ),
}

/** Where the racer stands in the scene, and how large. */
const PLACE = { x: 26, y: 62, scale: 0.62 }

export function Special({ racer, level, hidden, play }: { racer: RacerId; level: Level; /** Not earned yet: only its shape. */ hidden?: boolean; /** Shows what it can do. */ play?: boolean }) {
  const id = useId()
  const { frame, scene } = hidden ? HIDDEN : COLORS[level]
  const [headX, headY, turn] = RACERS[racer].head
  const stars = LEVELS.indexOf(level) + 1
  const filter = hidden ? 'hidden' : level === 'glow' ? 'glow' : undefined
  const stops = (colors: string[]) => colors.map((color, i) => <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />)
  return (
    <svg className={`special-art level-${level} ${play ? 'play' : ''}`} viewBox="0 0 300 300" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}frame`} x1="0" y1="0" x2="0.5" y2="1">
          {stops(frame)}
        </linearGradient>
        <linearGradient id={`${id}scene`} x1="0" y1="0" x2="0" y2="1">
          {stops(scene)}
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <rect x="18" y="18" width="264" height="264" rx="34" />
        </clipPath>
        <filter id={`${id}hidden`}>
          <feColorMatrix values="0 0 0 0 0.37  0 0 0 0 0.31  0 0 0 0 0.46  0 0 0 1 0" />
        </filter>
        <filter id={`${id}glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.500" result="wide" />
          <feFlood floodColor="#3dfc8b" />
          <feComposite in2="wide" operator="in" result="edge" />
          <feGaussianBlur in="edge" stdDeviation="7" result="soft" />
          <feMerge>
            <feMergeNode in="soft" />
            <feMergeNode in="edge" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect x="4" y="4" width="292" height="292" rx="46" fill={`url(#${id}frame)`} />
      <g clipPath={`url(#${id}clip)`}>
        <rect width="300" height="300" fill={`url(#${id}scene)`} />
        {!hidden && scenes[level]}
        <g className="special-racer" filter={filter && `url(#${id}${filter})`}>
          <RacerArt racer={racer} paint={level} x={PLACE.x} y={PLACE.y} width={400 * PLACE.scale} height={250 * PLACE.scale} />
          {level === 'royal' && !hidden && (
            <g transform={`translate(${PLACE.x + headX * PLACE.scale} ${PLACE.y + headY * PLACE.scale}) rotate(${turn})`}>
              <g className="special-crown">
                <path d="M-27 2L-34 -30L-15 -17L0 -40L15 -17L34 -30L27 2Q0 9 -27 2Z" fill="#ffd24a" stroke="#b87a10" strokeWidth="3" strokeLinejoin="round" />
                <circle cy="-13" r="5" fill="#e2453c" />
                <circle cx="-17" cy="-8" r="3.500" fill="#4cb8e6" />
                <circle cx="17" cy="-8" r="3.500" fill="#4cb8e6" />
              </g>
            </g>
          )}
        </g>
        <path className="special-shine" d="M-120 -20H-60L-130 320H-190Z" fill="#fff" opacity="0.55" />
      </g>
      <rect x="66" y="243" width="168" height="34" rx="17" fill={hidden ? '#9b90ab' : '#1e1a2b'} opacity={hidden ? 0.5 : 0.62} />
      {LEVELS.map((name, i) => (
        <path key={name} d={STAR} transform={`translate(${90 + i * 30} 261)`} fill={i < stars ? (hidden ? '#fff' : '#ffd24a') : '#fff'} opacity={i < stars ? 1 : 0.22} />
      ))}
    </svg>
  )
}
