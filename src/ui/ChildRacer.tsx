import type { Child } from '../db/types'
import { paintsOf, racerOf } from '../game/players'
import { RacerArt } from '../theme/worlds'
import { Face } from './Face'

/** The child's own racer in the child's color, with the child's figure in the window if it has one. */
export const ChildRacer = ({ child }: { child: Child }) => (
  <RacerArt racer={racerOf(child)} paint={paintsOf(child.settings).child} driver={child.avatar} />
)

/** What stands next to the name: the child's figure, and until there is one the racer. */
export const ChildPicture = ({ child }: { child: Child }) =>
  child.avatar ? <Face look={child.avatar} /> : <ChildRacer child={child} />
