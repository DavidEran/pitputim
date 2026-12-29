import type { SVGProps } from 'react'

export type Paint = 'green' | 'orange' | 'blue' | 'pink' | 'purple'

export const PAINT: Record<Paint, { light: string; mid: string; dark: string }> = {
  green: { light: '#7cc576', mid: '#4fa351', dark: '#2f7a3a' },
  orange: { light: '#ffc061', mid: '#f29a2e', dark: '#c66f12' },
  blue: { light: '#7cc0f0', mid: '#3b8fd6', dark: '#2465a3' },
  pink: { light: '#ffa9c8', mid: '#ec6a9c', dark: '#bb3f72' },
  purple: { light: '#c3a2ee', mid: '#9363cf', dark: '#673ca0' },
}

export const PAINTS = Object.keys(PAINT) as Paint[]

export type RacerProps = { paint: Paint; className?: string } & Pick<SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height'>
