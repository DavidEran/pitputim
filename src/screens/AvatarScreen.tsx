import { useState } from 'react'
import { audio } from '../audio/audio'
import type { AvatarLook, Child } from '../db/types'
import { FIRST_AVATAR } from '../theme/Avatar'
import { sound } from '../theme/sounds'
import { AvatarPicker } from '../ui/AvatarPicker'
import { CheckIcon } from '../ui/icons'

/** The child's own figure (spec §12). The child can play here alone, or a parent asks and they choose together. */
export function AvatarScreen({ child, onSave, onDone }: { child: Child; onSave: (look: AvatarLook) => void; /** With the figure as it is now. */ onDone: (look: AvatarLook) => void }) {
  const [look, setLook] = useState(child.avatar ?? FIRST_AVATAR)
  return (
    <main className="avatar-screen">
      <AvatarPicker
        look={look}
        onChange={(next) => {
          void audio.playClip(sound('pop'))
          setLook(next)
          onSave(next)
        }}
      />
      <button type="button" className="end-button primary" onClick={() => onDone(look)}>
        <CheckIcon /> סיימנו!
      </button>
    </main>
  )
}
