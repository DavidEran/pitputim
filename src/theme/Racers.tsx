import { useId, type ReactNode } from 'react'
import type { AvatarLook } from '../db/types'
import { Avatar } from './Avatar'
import { Stops } from './frame'
import { colorsOf, type Colors, type RacerProps } from './paint'

/** Who races in every world. All face left, the way Hebrew reads, and stand on the same line as the truck. */

/** The frame of a racer: its colors, and a gradient of them. */
function Racer({
  paint,
  driver: _,
  className = '',
  draw,
  ...place
}: RacerProps & { draw: (c: Colors, fill: string) => ReactNode }) {
  const id = useId()
  const c = colorsOf(paint)
  return (
    <svg className={`racer-art ${className}`} viewBox="0 0 400 250" aria-hidden="true" {...place}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <Stops c={c} />
      </linearGradient>
      {draw(c, `url(#${id})`)}
    </svg>
  )
}

const Shadow = ({ rx = 130, cx = 200 }: { rx?: number; cx?: number }) => (
  <ellipse cx={cx} cy="238" rx={rx} ry="8" fill="#000" opacity="0.13" />
)

const Eye = ({ x, y, r = 8 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#2b2a33" />
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
  </>
)

/** The window of the rocket is larger with somebody in it. */
function Porthole({ driver, edge }: { driver: AvatarLook; edge: string }) {
  const id = useId()
  return (
    <>
      <circle cx="186" cy="122" r="50" fill={edge} />
      <circle cx="186" cy="122" r="41" fill="#9ed4ee" />
      <clipPath id={id}>
        <circle cx="186" cy="122" r="41" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <Avatar look={driver} x={142} y={80} width={88} height={88} />
      </g>
    </>
  )
}

export const Rocket = (props: RacerProps) => (
  <Racer
    {...props}
    draw={(c, fill) => (
      <>
        <g className="flame">
          <path d="M306 92Q372 96 394 126Q372 156 306 160Z" fill="#ffb03a" />
          <path d="M306 106Q346 110 360 126Q346 142 306 146Z" fill="#ffe680" />
        </g>
        <path d="M216 74Q262 20 332 14L306 92Z" fill={c.dark} />
        <path d="M216 178Q262 232 332 238L306 160Z" fill={c.dark} />
        <path d="M22 126Q96 48 212 54Q276 57 312 82V170Q276 195 212 198Q96 204 22 126Z" fill="#f6f8fa" />
        <path d="M22 126Q96 204 212 198Q276 195 312 170V146Q240 168 160 164Q80 160 22 126Z" fill="#cfd9e0" />
        <path d="M22 126Q58 88 112 70Q96 126 112 182Q58 164 22 126Z" fill={fill} />
        <path d="M282 67Q300 74 312 82V170Q300 178 282 185Z" fill={fill} />
        {props.driver ? (
          <Porthole driver={props.driver} edge={c.mid} />
        ) : (
          <>
            <circle cx="186" cy="120" r="34" fill={c.mid} />
            <circle cx="186" cy="120" r="25" fill="#9ed4ee" />
            <path d="M170 116Q174 104 186 102" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          </>
        )}
        <path d="M232 126H300" stroke={c.dark} strokeWidth="9" strokeLinecap="round" />
      </>
    )}
  />
)

export const Hero = (props: RacerProps) => (
  <Racer
    {...props}
    draw={(c, fill) => (
      <>
        <path className="cape" d="M168 118Q230 30 300 44Q342 52 388 26Q374 78 388 116Q340 104 300 128Q240 156 184 150Z" fill="#e2453c" />
        <path d="M190 122Q240 62 300 66Q344 68 384 48" fill="none" stroke="#b32d2a" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
        <path d="M262 150Q320 146 356 160" stroke={c.dark} strokeWidth="32" strokeLinecap="round" fill="none" />
        <path d="M262 164Q312 180 346 198" stroke={c.mid} strokeWidth="32" strokeLinecap="round" fill="none" />
        <path d="M336 157L372 164M326 190L360 206" stroke="#ffd23f" strokeWidth="34" strokeLinecap="round" />
        <path d="M172 128Q200 108 250 126Q288 140 280 164Q268 190 222 184Q176 176 166 154Z" fill={fill} />
        <path d="M262 128Q290 144 278 172" fill="none" stroke="#ffd23f" strokeWidth="11" />
        <path d="M184 166Q150 184 128 206" stroke={c.dark} strokeWidth="23" strokeLinecap="round" fill="none" />
        <circle cx="122" cy="211" r="15" fill="#f0c09c" />
        <path d="M186 138Q120 158 56 142" stroke={c.mid} strokeWidth="25" strokeLinecap="round" fill="none" />
        <circle cx="42" cy="138" r="19" fill="#ffd23f" />
        <circle cx="150" cy="92" r="45" fill="#f0c09c" />
        <path d="M108 84Q100 34 152 34Q206 36 200 96Q190 82 184 64Q150 78 108 84Z" fill="#4a3324" />
        <path d="M106 86Q128 74 196 80L194 104Q172 110 158 98Q148 92 138 100Q120 112 107 102Z" fill={c.dark} />
        <ellipse cx="123" cy="93" rx="8" ry="6" fill="#fff" />
        <ellipse cx="172" cy="91" rx="9" ry="6" fill="#fff" />
        <circle cx="121" cy="93" r="4" fill="#2b2a33" />
        <circle cx="169" cy="91" r="4" fill="#2b2a33" />
        <path d="M122 117Q138 130 156 118" fill="none" stroke="#a04a3a" strokeWidth="5" strokeLinecap="round" />
        <path d="m222 134 6 12 13 2-10 9 3 13-12-6-12 6 3-13-10-9 13-2z" fill="#ffd23f" />
      </>
    )}
  />
)

export const Lion = (props: RacerProps) => (
  <Racer
    {...props}
    draw={(c, fill) => (
      <>
        <Shadow rx={140} cx={210} />
        <path d="M318 132Q372 122 372 74" fill="none" stroke="#e8a847" strokeWidth="13" strokeLinecap="round" />
        <circle cx="372" cy="66" r="18" fill="#9a5520" />
        <path d="M196 180L166 222H146M292 176L330 214L320 230" fill="none" stroke="#cf8b30" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="140" y="98" width="190" height="94" rx="46" fill="#f0b451" />
        <path d="M172 178V226H152M276 176L268 226H248" fill="none" stroke="#e8a847" strokeWidth="29" strokeLinecap="round" strokeLinejoin="round" />
        {/* In a special sticker the mane has the colors, and not only the scarf. */}
        <circle cx="116" cy="102" r="80" fill={c.stops ? fill : '#a85f24'} />
        <circle cx="116" cy="102" r="80" fill="none" stroke={c.stops ? c.dark : '#8a4a18'} strokeWidth="12" strokeDasharray="16 19" strokeLinecap="round" />
        <path d="M62 156Q116 196 178 152L186 172Q120 214 58 178Z" fill={fill} />
        <path d="M176 156L222 172L214 192L172 176Z" fill={c.dark} />
        <circle cx="76" cy="62" r="17" fill="#e8a847" />
        <circle cx="150" cy="60" r="17" fill="#e8a847" />
        <circle cx="110" cy="106" r="52" fill="#f7c469" />
        <Eye x={90} y={96} />
        <Eye x={130} y={96} />
        <ellipse cx="106" cy="126" rx="27" ry="20" fill="#ffe6b8" />
        <path d="M96 113H116L106 124Z" fill="#7a3f22" />
        <path d="M106 124V130M92 130Q99 138 106 130Q113 138 120 130" fill="none" stroke="#7a3f22" strokeWidth="4" strokeLinecap="round" />
      </>
    )}
  />
)

export const Dino = (props: RacerProps) => (
  <Racer
    {...props}
    draw={(c, fill) => (
      <>
        <Shadow rx={130} cx={220} />
        <path d="M176 170V226M282 170V226" stroke={c.dark} strokeWidth="32" strokeLinecap="round" />
        <path d="M60 40Q80 16 112 26Q144 38 142 82Q142 104 168 100Q262 78 316 126Q342 150 394 150Q360 188 306 184Q292 194 260 196H190Q124 192 104 128Q96 100 98 80Q62 86 50 66Q46 54 60 40Z" fill={fill} />
        <path d="M150 178Q128 160 118 124Q160 176 300 172Q280 194 260 196H190Q166 194 150 178Z" fill="#fff" opacity="0.35" />
        <path d="M150 176V228M258 176V228" stroke={c.mid} strokeWidth="34" strokeLinecap="round" />
        <path d="M138 232H142M150 232H154M246 232H250M258 232H262" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
        <g fill={c.dark} opacity="0.6">
          <circle cx="206" cy="116" r="12" />
          <circle cx="244" cy="124" r="9" />
          <circle cx="280" cy="136" r="11" />
          <circle cx="222" cy="144" r="8" />
          <circle cx="126" cy="66" r="6" />
        </g>
        <Eye x={92} y={46} r={8} />
        <path d="M58 68Q74 76 90 68" fill="none" stroke={c.dark} strokeWidth="5" strokeLinecap="round" />
        <circle cx="61" cy="52" r="3" fill={c.dark} />
        <circle cx="106" cy="64" r="8" fill="#ff8a8a" opacity="0.5" />
      </>
    )}
  />
)

export const Unicorn = (props: RacerProps) => (
  <Racer
    {...props}
    draw={(c, fill) => (
      <>
        <Shadow rx={135} cx={220} />
        <path d="M312 116Q372 84 380 140Q384 176 360 206Q356 168 334 152Q318 146 308 138Z" fill={fill} />
        <path d="M328 118Q360 118 366 176" fill="none" stroke={c.dark} strokeWidth="5" strokeLinecap="round" opacity="0.5" />
        <path d="M194 170L164 212M286 168L318 218" stroke="#d9d3e4" strokeWidth="23" strokeLinecap="round" />
        <path d="M84 64Q120 34 158 58Q184 78 190 104Q250 92 302 104Q332 122 316 164Q296 188 240 184Q196 186 172 168Q148 142 138 112Q106 122 76 116Q54 108 62 90Z" fill="#fdfbff" />
        <path d="M172 168Q196 186 240 184Q296 188 316 164Q260 172 164 148Z" fill="#e4deee" />
        <path d="M174 164L134 196L144 222M268 170L276 224" fill="none" stroke="#f4f0fa" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M143 218L145 228M275 220L277 230M164 210L160 216M317 216L321 222" stroke={c.dark} strokeWidth="24" strokeLinecap="round" />
        <path d="M94 56L66 4L114 42Z" fill="#ffc93c" />
        <path d="M82 34L98 28M89 47L106 38" stroke="#d99a12" strokeWidth="4" strokeLinecap="round" />
        <path d="M120 44L136 14L148 50Z" fill="#e4deee" />
        <path d="M108 46Q150 24 182 60Q214 94 206 134Q190 120 178 122Q182 104 166 96Q168 80 148 76Q140 60 108 62Z" fill={fill} />
        <path d="M138 46Q176 62 192 112" fill="none" stroke={c.dark} strokeWidth="5" strokeLinecap="round" opacity="0.5" />
        <Eye x={110} y={82} />
        <path d="M70 106Q80 112 90 108" fill="none" stroke="#a78fc0" strokeWidth="4" strokeLinecap="round" />
        <circle cx="68" cy="94" r="3" fill="#a78fc0" />
        <circle cx="122" cy="100" r="8" fill="#ff9db8" opacity="0.6" />
      </>
    )}
  />
)

export const Dolphin = (props: RacerProps) => (
  <Racer
    {...props}
    draw={(c, fill) => (
      <>
        <path d="M176 78Q196 24 256 26Q236 52 250 92Z" fill={c.dark} />
        <path d="M318 122Q346 78 396 72Q384 104 366 124Q392 140 398 176Q350 172 318 148Z" fill={c.dark} />
        <path d="M14 134Q38 116 68 114Q92 66 176 66Q282 70 340 134Q286 184 184 186Q104 186 70 152Q38 152 14 134Z" fill={fill} />
        <path d="M14 134Q38 152 70 152Q104 186 184 186Q236 184 278 168Q176 170 118 142Q68 128 14 134Z" fill="#fff" opacity="0.75" />
        <path d="M168 164Q196 224 244 222Q228 196 232 160Z" fill={c.dark} />
        <Eye x={106} y={112} r={9} />
        <path d="M24 135Q64 140 92 132" fill="none" stroke={c.dark} strokeWidth="5" strokeLinecap="round" />
        <circle cx="122" cy="132" r="9" fill="#ff8a8a" opacity="0.45" />
        <path d="M36 236Q66 214 96 236T156 236T216 236T276 236T336 236" fill="none" stroke="#7cc8ee" strokeWidth="10" strokeLinecap="round" />
      </>
    )}
  />
)

/** Corners of a regular shape around a point. */
const corners = (n: number, r: number, turn: number, x = 200, y = 130) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i / n) * 360 + turn) * (Math.PI / 180)
    return [x + r * Math.cos(a), y + r * Math.sin(a)]
  })
const points = (list: number[][]) => list.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')

export const Ball = (props: RacerProps) => (
  <Racer
    {...props}
    draw={(c, fill) => (
      <>
        <Shadow rx={86} />
        <path d="M322 76H376M334 124H396M322 172H376" stroke={c.mid} strokeWidth="13" strokeLinecap="round" opacity="0.65" />
        <g className="wheel">
          <circle cx="200" cy="130" r="102" fill="#fff" stroke="#39424b" strokeWidth="6" />
          <polygon points={points(corners(5, 36, -90))} fill={c.stops ? fill : c.mid} stroke={c.dark} strokeWidth="5" strokeLinejoin="round" />
          {corners(5, 1, -90, 0, 0).map(([dx, dy], i) => (
            <g key={i}>
              <path d={`M${200 + dx * 36} ${130 + dy * 36}L${200 + dx * 70} ${130 + dy * 70}`} stroke="#39424b" strokeWidth="5" />
              <path
                d={`M${points([[200 + dx * 70 - dy * 24, 130 + dy * 70 + dx * 24], [200 + dx * 70 + dy * 24, 130 + dy * 70 - dx * 24], [200 + dx * 98 + dy * 30, 130 + dy * 98 - dx * 30], [200 + dx * 103, 130 + dy * 103], [200 + dx * 98 - dy * 30, 130 + dy * 98 + dx * 30]]).replaceAll(' ', 'L')}Z`}
                fill={c.stops ? fill : c.mid}
                stroke={c.dark}
                strokeWidth="5"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </g>
        <path d="M130 84Q148 56 180 46" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
      </>
    )}
  />
)
