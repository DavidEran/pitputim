import type { SVGProps } from 'react'
import type { AvatarLook, Paint } from '../db/types'

export type { Paint }

export interface Colors {
  light: string
  mid: string
  dark: string
  /** Down the body, instead of light to mid. */
  stops?: string[]
}

export const PAINT: Record<Paint, Colors & { name: string }> = {
  green: { name: 'ירוק', light: '#7cc576', mid: '#4fa351', dark: '#2f7a3a' },
  orange: { name: 'כתום', light: '#ffc061', mid: '#f29a2e', dark: '#c66f12' },
  blue: { name: 'כחול', light: '#7cc0f0', mid: '#3b8fd6', dark: '#2465a3' },
  pink: { name: 'ורוד', light: '#ffa9c8', mid: '#ec6a9c', dark: '#bb3f72' },
  purple: { name: 'סגול', light: '#c3a2ee', mid: '#9363cf', dark: '#673ca0' },
  red: { name: 'אדום', light: '#f2857c', mid: '#dc4b43', dark: '#a92f2b' },
}

export const PAINTS = Object.keys(PAINT) as Paint[]

/** Only for the special sticker (spec §12). */
const GOLD: Colors = { light: '#ffe9a0', mid: '#eab130', dark: '#a87410', stops: ['#fff6cf', '#f3c64c', '#d99a1b', '#ffe07d'] }

/** A racer in one of its colors, or in gold as the special sticker. */
export type Look = Paint | 'gold'

export const colorsOf = (look: Look): Colors => (look === 'gold' ? GOLD : PAINT[look])

export type RacerProps = {
  paint: Look
  /** Sits in the window. Only for racers that have one. */
  driver?: AvatarLook
  className?: string
} & Pick<SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height'>
