import type { Child, Settings, WorldId } from '../db/types'
import { PAINTS } from '../theme/paint'
import type { Paints, Player, Run } from './run'

/** The two who play against each other, in the race and in memory, and the child's own racer. */

type Look = Pick<Settings, 'paint' | 'rivalPaint'>

/** What was chosen, and otherwise green and orange. Never the same for both. */
export function paintsOf({ paint = 'green', rivalPaint = 'orange' }: Look): Paints {
  return { child: paint, parent: rivalPaint === paint ? PAINTS.find((p) => p !== paint)! : rivalPaint }
}

/** The first race asks both players for a color. */
export const needsPaints = ({ paint, rivalPaint }: Look): boolean => !paint || !rivalPaint || paint === rivalPaint

/** The world whose racer is the child's. With "surprise" it is another one every time, and the first one where it stands for the child's name. */
export function racerOf({ worlds, settings: { racer } }: Pick<Child, 'worlds' | 'settings'>, rng?: () => number): WorldId {
  if (racer === 'surprise' && rng) return worlds[Math.floor(rng() * worlds.length)]
  return worlds.find((w) => w === racer) ?? worlds[0] ?? 'vehicles'
}

/** From right to left, like the page. */
export const seats = (childSide: Settings['raceSide']): Player[] => (childSide === 'right' ? ['child', 'parent'] : ['parent', 'child'])

export const playerNames = (run: Run): Record<Player, string> => ({ child: run.child.name || 'אני', parent: 'הורה' })
