import { useId, type ReactNode } from 'react'
import { Avatar } from './Avatar'
import { colorsOf, type Colors, type RacerProps } from './paint'

/** The parts that the racers share. */

/** From the light color to the darker one, or through all of its own. */
export const Stops = ({ c }: { c: Colors }) =>
  (c.stops ?? [c.light, c.mid]).map((color, i, all) => <stop key={i} offset={i / (all.length - 1)} stopColor={color} />)

/** A vehicle: its colors, and the gradients that `url` names. */
export function Vehicle({
  paint,
  driver,
  className = '',
  shadow = true,
  draw,
  ...place
}: RacerProps & {
  /** On the ground. Whatever flies has none. */
  shadow?: boolean
  /** `pane` is a window. `head`: where the head of the driver is in it, and how large. */
  draw: (c: Colors, url: (name: 'body' | 'rear' | 'glass' | 'metal' | 'white') => string, pane: (d: string, head?: [number, number, number]) => ReactNode) => ReactNode
}) {
  const id = useId()
  const c = colorsOf(paint)
  const url = (name: string) => `url(#${id}${name})`
  const gradient = (name: string, stops: ReactNode) => (
    <linearGradient id={`${id}${name}`} x1="0" y1="0" x2="0" y2="1">
      {stops}
    </linearGradient>
  )
  const pane = (d: string, head?: [number, number, number]) => (
    <>
      <path d={d} fill={url('glass')} />
      {driver && head && (
        <>
          <clipPath id={`${id}pane`}>
            <path d={d} />
          </clipPath>
          <g clipPath={url('pane')}>
            <Avatar look={driver} x={head[0]} y={head[1]} width={head[2]} height={head[2]} />
          </g>
        </>
      )}
    </>
  )
  return (
    <svg className={`racer-art ${className}`} viewBox="0 0 400 250" aria-hidden="true" {...place}>
      <defs>
        {gradient('body', <Stops c={c} />)}
        {gradient('rear', <Stops c={{ ...c, light: c.mid, mid: c.dark, stops: undefined }} />)}
        {gradient('white', <Stops c={{ ...c, light: '#ffffff', mid: '#dbe4e8', stops: undefined }} />)}
        {gradient('glass', <Stops c={{ ...c, light: '#d6eef9', mid: '#8fc3de', stops: undefined }} />)}
        {gradient('metal', <Stops c={{ ...c, light: '#8b96a0', mid: '#59636d', stops: undefined }} />)}
      </defs>
      {shadow && <ellipse cx="200" cy="238" rx="180" ry="8" fill="#000" opacity="0.14" />}
      {draw(c, url, pane)}
    </svg>
  )
}

/** A wheel that turns when the racer moves. */
export const Wheel = ({ x, y = 204, r = 28 }: { x: number; y?: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#2c3136" />
    <g className="wheel">
      <circle r={r * 0.54} fill="#d8dfe4" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={r * 0.32 * Math.cos((a * Math.PI) / 180)} cy={r * 0.32 * Math.sin((a * Math.PI) / 180)} r={r * 0.09} fill="#6c7a84" />
      ))}
      <circle r={r * 0.14} fill="#6c7a84" />
    </g>
  </g>
)

/** A light line on glass or on paint. */
export const Shine = ({ d, width = 5, opacity = 0.7 }: { d: string; width?: number; opacity?: number }) => (
  <path d={d} stroke="#fff" strokeWidth={width} strokeLinecap="round" fill="none" opacity={opacity} />
)

/** A racer from above, on its way up. Its body is lighter in the middle. */
export function FromAbove({
  paint,
  driver: _,
  className = '',
  wide,
  draw,
  ...place
}: RacerProps & {
  /** As wide as it is long, like a plane. */
  wide?: boolean
  draw: (c: Colors, body: string) => ReactNode
}) {
  const id = useId()
  const c = colorsOf(paint)
  return (
    <svg className={`racer-art ${className}`} viewBox={wide ? '0 0 400 400' : '0 0 250 400'} aria-hidden="true" {...place}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={c.mid} />
        <stop offset="0.35" stopColor={c.light} />
        <stop offset="1" stopColor={c.mid} />
      </linearGradient>
      {draw(c, `url(#${id})`)}
    </svg>
  )
}
