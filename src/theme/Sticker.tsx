import { Special } from './Special'
import { drawingOf } from './stickers'
import { RacerArt } from './worlds'

/** A sticker from the album: an emoji, a drawn racer or a special one. The one for a completed set has a gold edge. `play`: a special one shows what it can do. */
export function Sticker({ sticker, gold = false, play }: { sticker: string; gold?: boolean; play?: boolean }) {
  const drawing = drawingOf(sticker)
  return (
    <span className={`sticker ${gold ? 'gold' : ''}`}>
      {drawing?.level ? (
        <Special racer={drawing.racer} level={drawing.level} play={play} />
      ) : drawing ? (
        <RacerArt racer={drawing.racer} paint={drawing.look} />
      ) : (
        sticker
      )}
    </span>
  )
}
