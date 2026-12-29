import type { AvatarLook } from '../db/types'
import { Avatar } from '../theme/Avatar'

/** The child's figure in a circle, next to the name. Nothing until there is one. */
export const Face = ({ look }: { look?: AvatarLook }) =>
  look ? (
    <span className="face">
      <Avatar look={look} />
    </span>
  ) : null
