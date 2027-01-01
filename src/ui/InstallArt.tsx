import { ICON, NAME } from '../platform/address'

/** The way to the home screen of an iPad, drawn (spec §5.5). The signs are the ones to look for, so they are large. */

const INK = '#2f3440'
const GREY = '#c9d2da'

/** Safari's sign for sharing: a square with an arrow up. */
const ShareSign = ({ x, y, size, color = '#2f73b8' }: { x: number; y: number; size: number; color?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 24})`} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 9.500H5.500v12h13v-12H16M12 15V2.500M8 6l4-3.800L16 6" />
  </g>
)

/** The sign next to "add to home screen": a square with a plus. */
const AddSign = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 24})`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3.500" y="3.500" width="17" height="17" rx="4" />
    <path d="M12 8v8M8 12h8" />
  </g>
)

const Tap = ({ x, y }: { x: number; y: number }) => (
  <g className="install-tap" style={{ transformOrigin: `${x}px ${y}px` }}>
    <circle cx={x} cy={y} r="27" fill="none" stroke="#f0604f" strokeWidth="5" />
  </g>
)

export function ShareStep() {
  return (
    <svg viewBox="0 0 280 170" aria-hidden="true">
      <rect width="280" height="170" rx="18" fill="#dcedf8" />
      <rect y="44" width="280" height="126" rx="0" fill="#fff8ec" />
      <path d="M0 18A18 18 0 0 1 18 0H262A18 18 0 0 1 280 18V62H0Z" fill="#f3f6f8" />
      <path d="M0 62H280" stroke="#d6dee4" strokeWidth="2" />
      <rect x="92" y="18" width="116" height="28" rx="14" fill="#fff" stroke="#d6dee4" strokeWidth="2" />
      <text x="150" y="37" textAnchor="middle" fontSize="13" fill="#7b8794">
        {NAME}
      </text>
      <path d="M240 24l-8 8 8 8M262 24l-8 8 8 8" fill="none" stroke={GREY} strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
      <ShareSign x={28} y={15} size={32} />
      <Tap x={44} y={32} />
      <rect x="66" y="88" width="148" height="16" rx="8" fill="#f1e6d2" />
      <rect x="86" y="116" width="108" height="16" rx="8" fill="#f1e6d2" />
    </svg>
  )
}

export function AddStep() {
  const row = (y: number, width: number) => (
    <>
      <rect x={196 - width} y={y + 13} width={width} height="12" rx="6" fill={GREY} />
      <rect x="214" y={y + 8} width="22" height="22" rx="6" fill="none" stroke={GREY} strokeWidth="3" />
    </>
  )
  return (
    <svg viewBox="0 0 280 170" aria-hidden="true">
      <rect width="280" height="170" rx="18" fill="#dcedf8" />
      <rect x="28" y="14" width="224" height="142" rx="16" fill="#fff" />
      {row(18, 92)}
      <rect x="36" y="62" width="208" height="46" rx="12" fill="#fff1cf" stroke="#ffc53d" strokeWidth="3" />
      <AddSign x={208} y={71} size={28} />
      <text x="196" y="91" textAnchor="start" direction="rtl" fontSize="17" fontWeight="700" fill={INK}>
        הוספה למסך הבית
      </text>
      {row(112, 70)}
    </svg>
  )
}

export function IconStep() {
  return (
    <svg viewBox="0 0 280 170" aria-hidden="true">
      <defs>
        <linearGradient id="home-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8cc6ea" />
          <stop offset="1" stopColor="#5b8fd0" />
        </linearGradient>
      </defs>
      <rect width="280" height="170" rx="18" fill="url(#home-screen)" />
      {[26, 210].flatMap((x) => [24, 98].map((y) => <rect key={`${x} ${y}`} x={x} y={y} width="44" height="44" rx="11" fill="#fff" opacity=".4" />))}
      <clipPath id="home-icon">
        <rect x="99" y="30" width="82" height="82" rx="20" />
      </clipPath>
      <image href={ICON} x="99" y="30" width="82" height="82" clipPath="url(#home-icon)" />
      <text x="140" y="138" textAnchor="middle" fontSize="17" fontWeight="700" fill="#fff">
        {NAME}
      </text>
    </svg>
  )
}
