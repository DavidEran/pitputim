import { useId, type SVGProps } from 'react'

export type Paint = 'green' | 'orange'

const PAINT: Record<Paint, { light: string; mid: string; dark: string; cab: string; cabDark: string }> = {
  green: { light: '#7cc576', mid: '#4fa351', dark: '#2f7a3a', cab: '#ffffff', cabDark: '#d9e4e8' },
  orange: { light: '#ffc061', mid: '#f29a2e', dark: '#c66f12', cab: '#fff6e6', cabDark: '#ecd9b8' },
}

/**
 * The garbage truck, facing left, the way Hebrew reads. The parts that move have
 * classes: wheel, lid (the back opens), and body (bounces).
 */
export function Truck({
  paint = 'green',
  className = '',
  ...place
}: { paint?: Paint; className?: string } & Pick<SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height'>) {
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
    <svg className={`truck ${className}`} viewBox="0 0 400 250" aria-hidden="true" {...place}>
      <defs>
        {gradient('body', c.light, c.mid)}
        {gradient('rear', c.mid, c.dark)}
        {gradient('cab', c.cab, c.cabDark)}
        {gradient('glass', '#d6eef9', '#8fc3de')}
        {gradient('metal', '#8b96a0', '#59636d')}
      </defs>
      <ellipse className="truck-shadow" cx="200" cy="236" rx="180" ry="9" fill="#000" opacity="0.14" />
      <g className="truck-body">
        <rect x="26" y="182" width="344" height="18" rx="6" fill={url('metal')} />
        {/* the container */}
        <path d="M128 46Q128 34 140 34H300Q318 34 324 52L346 124V188H128Z" fill={url('body')} />
        <path d="M128 150H346V188H128Z" fill={c.dark} opacity="0.35" />
        <path d="M168 36V186M214 36V186M260 36V186" stroke={c.dark} strokeWidth="5" opacity="0.35" />
        <path d="M140 42H300" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
        {/* the sign: three arrows in a circle */}
        <g transform="translate(214 98)">
          <circle r="33" fill="#fff" />
          {[0, 120, 240].map((a) => (
            <g key={a} transform={`rotate(${a})`} fill="none" stroke={c.dark} strokeWidth="7" strokeLinecap="round">
              <path d="M-13.500 -13.500A19 19 0 0 1 11 -15.500" />
              <path d="M4 -23L13 -14L2 -9" strokeLinejoin="round" />
            </g>
          ))}
        </g>
        {/* the back, where the cards go in */}
        <path d="M306 60L324 52L352 128V188H306Z" fill={url('rear')} />
        <path d="M322 78L350 134V170H322Z" fill="#2b3036" />
        <g className="truck-lid">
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
          <g className="truck-wheel">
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
