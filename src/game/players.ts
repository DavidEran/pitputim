import type { Paint } from '../theme/paint'
import type { Player, Run } from './run'

/** The two who play against each other, in the race and in memory. */

export const PLAYER_PAINT: Record<Player, Paint> = { child: 'green', parent: 'orange' }

export const playerNames = (run: Run): Record<Player, string> => ({ child: run.child.name || 'אני', parent: 'הורה' })
