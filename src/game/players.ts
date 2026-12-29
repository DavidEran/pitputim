import type { Child, RacerId, Settings } from '../db/types'
import { PAINTS } from '../theme/paint'
import { racersIn } from '../theme/worlds'
import type { Paints, Player, Run } from './run'

/** The two who play against each other, in the race and in memory, and the child's own racer. */

type Colors = Pick<Settings, 'paint' | 'rivalPaint'>

/** What was chosen, and otherwise green and orange. Never the same for both. */
export function paintsOf({ paint = 'green', rivalPaint = 'orange' }: Colors): Paints {
  return { child: paint, parent: rivalPaint === paint ? PAINTS.find((p) => p !== paint)! : rivalPaint }
}

/** The first race asks both players for a color. */
export const needsPaints = ({ paint, rivalPaint }: Colors): boolean => !paint || !rivalPaint || paint === rivalPaint

type Likes = Pick<Child, 'worlds' | 'settings'>

/** The racers that a parent chose, as long as their world is one of the child's. Without a choice: the first one. */
export function racersOf({ worlds, settings }: Likes): RacerId[] {
  const there = racersIn(worlds)
  const chosen = settings.racers.filter((r) => there.includes(r))
  return chosen.length ? chosen : [there[0] ?? 'vehicles']
}

/** All the racers of the child's worlds, the chosen ones first: in this order they come as special stickers. */
export const racersInOrder = (child: Likes): RacerId[] => [...new Set([...racersOf(child), ...racersIn(child.worlds)])]

/** The child's racer: another one of them in every game, and the first one where it stands for the child's name. */
export function racerOf(child: Likes, rng: () => number = () => 0): RacerId {
  const racers = racersOf(child)
  return racers[Math.floor(rng() * racers.length)]
}

/** From right to left, like the page. */
export const seats = (childSide: Settings['raceSide']): Player[] => (childSide === 'right' ? ['child', 'parent'] : ['parent', 'child'])

export const playerNames = (run: Run): Record<Player, string> => ({ child: run.child.name || 'אני', parent: 'הורה' })
