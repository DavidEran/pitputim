import { HoldButton } from './HoldButton'
import { GiftIcon } from './icons'

/** The parent holds it, and a sticker lands (spec §12). What it is for, the parent says aloud: no forms to fill in. */
export function ParentSticker({ onGive }: { onGive: () => void }) {
  return (
    <HoldButton ms={1000} onHold={onGive} className="gift-button">
      <GiftIcon />
      <span>
        <b>מדבקה מההורה</b>
        <small>מחזיקים שנייה, ואומרים בקול על מה המדבקה</small>
      </span>
    </HoldButton>
  )
}
