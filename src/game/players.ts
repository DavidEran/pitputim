import type { Settings } from '../db/types'
import type { Paint } from '../theme/paint'
import type { Player, Run } from './run'

/** The two who play against each other, in the race and in memory. */

export const PLAYER_PAINT: Record<Player, Paint> = { child: 'green', parent: 'orange' }

/** From right to left, like the page. */
export const seats = (childSide: Settings['raceSide']): Player[] => (childSide === 'right' ? ['child', 'parent'] : ['parent', 'child'])

export const playerNames = (run: Run): Record<Player, string> => ({ child: run.child.name || 'אני', parent: 'הורה' })
