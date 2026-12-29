import type { Child } from '../db/types'
import { paintsOf, racerOf } from '../game/players'
import { WorldRacer } from '../theme/worlds'

/** The child's own racer in the child's color: it stands next to the name. */
export const ChildRacer = ({ child }: { child: Child }) => (
  <WorldRacer world={racerOf(child)} paint={paintsOf(child.settings).child} />
)
