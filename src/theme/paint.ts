import type { SVGProps } from 'react'
import type { Paint } from '../db/types'

export type { Paint }

export const PAINT: Record<Paint, { name: string; light: string; mid: string; dark: string }> = {
  green: { name: 'ירוק', light: '#7cc576', mid: '#4fa351', dark: '#2f7a3a' },
  orange: { name: 'כתום', light: '#ffc061', mid: '#f29a2e', dark: '#c66f12' },
  blue: { name: 'כחול', light: '#7cc0f0', mid: '#3b8fd6', dark: '#2465a3' },
  pink: { name: 'ורוד', light: '#ffa9c8', mid: '#ec6a9c', dark: '#bb3f72' },
  purple: { name: 'סגול', light: '#c3a2ee', mid: '#9363cf', dark: '#673ca0' },
}

export const PAINTS = Object.keys(PAINT) as Paint[]

export type RacerProps = { paint: Paint; className?: string } & Pick<SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height'>
