import { useId } from 'react'
import { PAINT, type RacerProps } from './paint'

/** Three arrows in a circle. */
const Sign = ({ at, color, size = 1 }: { at: string; color: string; size?: number }) => (
  <g transform={`translate(${at}) scale(${size})`}>
    <circle r="33" fill="#fff" />
    {[0, 120, 240].map((a) => (
      <g key={a} transform={`rotate(${a})`} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round">
        <path d="M-13.500 -13.500A19 19 0 0 1 11 -15.500" />
        <path d="M4 -23L13 -14L2 -9" strokeLinejoin="round" />
      </g>
    ))}
  </g>
)

/** The garbage truck, facing left, the way Hebrew reads. */
export function Truck({ paint, className = '', ...place }: RacerProps) {
  const id = useId()
  const c = PAINT[paint]
  const url = (name: string) => `url(#${id}${name})`
  const gradient = (name: string, from: string, to: string, horizontal = false) => (
    <linearGradient id={`${id}${name}`} x1="0" y1="0" x2={horizontal ? '1' : '0'} y2={horizontal ? '0' : '1'}>
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  )
  return (
    <svg className={`racer-art ${className}`} viewBox="0 0 400 250" aria-hidden="true" {...place}>
      <defs>
        {gradient('body', c.light, c.mid)}
        {gradient('rear', c.mid, c.dark)}
        {gradient('cab', '#ffffff', '#dbe4e8')}
        {gradient('glass', '#d6eef9', '#8fc3de')}
        {gradient('metal', '#8b96a0', '#59636d')}
      </defs>
      <ellipse cx="200" cy="236" rx="180" ry="9" fill="#000" opacity="0.14" />
      <g>
        <rect x="26" y="182" width="344" height="18" rx="6" fill={url('metal')} />
        {/* the container */}
        <path d="M128 46Q128 34 140 34H300Q318 34 324 52L346 124V188H128Z" fill={url('body')} />
        <path d="M128 150H346V188H128Z" fill={c.dark} opacity="0.35" />
        <path d="M168 36V186M214 36V186M260 36V186" stroke={c.dark} strokeWidth="5" opacity="0.35" />
        <path d="M140 42H300" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
        <Sign at="214 98" color={c.dark} />
        {/* the back, where the cards go in */}
        <path d="M306 60L324 52L352 128V188H306Z" fill={url('rear')} />
        <path d="M322 78L350 134V170H322Z" fill="#2b3036" />
        <g>
          <path d="M304 58Q304 46 316 46L330 50Q337 52 340 60L374 150Q377 160 367 162L352 164Q344 165 341 157Z" fill={url('rear')} />
          <path d="M322 62L358 152" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.35" />
        </g>
        <rect x="350" y="168" width="14" height="14" rx="4" fill="#e2453c" />
        {/* the cab */}
        <path d="M22 188V126Q22 116 27 107L46 72Q52 62 64 62H116Q124 62 124 70V188Z" fill={url('cab')} />
        <path d="M37 118L56 82Q59 77 65 77H78V120H40Q35 120 37 118Z" fill={url('glass')} />
        <path d="M87 77H108Q112 77 112 81V120H87Z" fill={url('glass')} />
        <path d="M46 112L62 82M94 114L104 82" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        <path d="M22 140H124V156H22Z" fill={c.mid} />
        <path d="M82 124V182" stroke="#9fb0ba" strokeWidth="3" />
        <rect x="90" y="128" width="16" height="5" rx="2.500" fill="#6c7a84" />
        <rect x="16" y="160" width="17" height="17" rx="6" fill="#ffd75e" stroke="#c9d3d9" strokeWidth="3" />
        <rect x="14" y="184" width="62" height="14" rx="6" fill="#59636d" />
        <rect x="70" y="50" width="30" height="13" rx="6" fill="#f4a32c" />
        <path d="M23 96Q10 96 10 106V118" fill="none" stroke="#59636d" strokeWidth="5" strokeLinecap="round" />
      </g>
      {[84, 244, 308].map((x) => (
        <g key={x} transform={`translate(${x} 204)`}>
          <path d="M-36 -8A36 36 0 0 1 36 -8Z" fill="#3b434a" />
          <circle r="28" fill="#2c3136" />
          <g className="wheel">
            <circle r="15" fill="#d8dfe4" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={9 * Math.cos((a * Math.PI) / 180)} cy={9 * Math.sin((a * Math.PI) / 180)} r="2.600" fill="#6c7a84" />
            ))}
            <circle r="4" fill="#6c7a84" />
          </g>
        </g>
      ))}
    </svg>
  )
}

/** The same truck from above, on its way up the road. */
export function TruckFromAbove({ paint, className = '', ...place }: RacerProps) {
  const id = useId()
  const c = PAINT[paint]
  return (
    <svg className={`racer-art ${className}`} viewBox="0 0 250 400" aria-hidden="true" {...place}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={c.mid} />
        <stop offset="0.35" stopColor={c.light} />
        <stop offset="1" stopColor={c.mid} />
      </linearGradient>
      <rect x="46" y="22" width="172" height="372" rx="30" fill="#000" opacity="0.16" />
      {[58, 238, 290].flatMap((y) => [34, 194].map((x) => <rect key={`${x} ${y}`} x={x} y={y} width="22" height="44" rx="8" fill="#2c3136" />))}
      {/* the mirrors, the bumper and the lights */}
      <path d="M50 62L26 52M200 62L224 52" stroke="#2c3136" strokeWidth="7" strokeLinecap="round" />
      <path d="M22 44V66M228 44V66" stroke="#2c3136" strokeWidth="12" strokeLinecap="round" />
      <rect x="58" y="10" width="134" height="24" rx="10" fill="#59636d" />
      <path d="M72 14H94M156 14H178" stroke="#ffd75e" strokeWidth="12" strokeLinecap="round" />
      {/* the cab */}
      <path d="M50 124V50Q50 20 80 20H170Q200 20 200 50V124Z" fill="#f3f7f9" />
      <path d="M50 106H200V124H50Z" fill={c.mid} />
      <path d="M64 58Q125 30 186 58L176 88Q125 74 74 88Z" fill="#8fc3de" />
      <path d="M84 60L78 76M100 55L94 72" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.75" />
      <rect x="98" y="91" width="54" height="13" rx="6.500" fill="#f4a32c" />
      <path d="M70 124H180V136H70Z" fill="#59636d" />
      {/* the container */}
      <rect x="42" y="134" width="166" height="206" rx="14" fill={`url(#${id})`} />
      <path d="M46 168H204M46 304H204" stroke={c.dark} strokeWidth="6" opacity="0.35" />
      <Sign at="125 236" color={c.dark} size={1.55} />
      {/* the back, where the cards go in */}
      <path d="M48 334H202L196 376Q194 390 180 390H70Q56 390 54 376Z" fill={c.dark} />
      <rect x="74" y="348" width="102" height="26" rx="8" fill="#2b3036" />
      <path d="M62 382H76M174 382H188" stroke="#e2453c" strokeWidth="9" strokeLinecap="round" />
    </svg>
  )
}
