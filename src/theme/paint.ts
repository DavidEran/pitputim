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

/** The special stickers (spec §12), each one cooler than the one before. */
export const LEVELS = ['silver', 'flames', 'rainbow', 'glow', 'royal'] as const
export type Level = (typeof LEVELS)[number]

export const LEVEL: Record<Level, Colors & { name: string }> = {
  silver: { name: 'כסף', light: '#ffffff', mid: '#aab6c2', dark: '#6f7c89', stops: ['#ffffff', '#c3ccd5', '#f4f7fa', '#8f9caa'] },
  flames: { name: 'להבות', light: '#4a4f58', mid: '#23272d', dark: '#e8391d', stops: ['#3a3f47', '#23272d', '#c62a1a', '#ff8a24', '#ffd23f'] },
  rainbow: { name: 'קשת', light: '#ffd23f', mid: '#4cb8e6', dark: '#7b4fc4', stops: ['#f2574b', '#ff9f38', '#ffd93d', '#5cc768', '#3b9fe3', '#9363cf'] },
  glow: { name: 'זוהרת', light: '#c8ffd9', mid: '#3dfc8b', dark: '#0fae62', stops: ['#c8ffd9', '#3dfc8b'] },
  royal: { name: 'מלכותית', light: '#a884e8', mid: '#6c3fb8', dark: '#43217f', stops: ['#b592f2', '#6c3fb8', '#4b2590'] },
}

/** A racer in one of its colors, or as a special sticker. */
export type Look = Paint | Level

export const colorsOf = (look: Look): Colors => (look in PAINT ? PAINT[look as Paint] : LEVEL[look as Level])

export type RacerProps = {
  paint: Look
  /** Sits in the window. Only for racers that have one. */
  driver?: AvatarLook
  className?: string
} & Pick<SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height'>
