import { pictureUrl } from './places'
import { drawingOf, pictureOf } from './stickers'
import { RacerArt } from './worlds'

/** A sticker: a picture, a drawn racer, or an emoji from before 1.9. A special one has a gold edge. */
export function Sticker({ sticker, gold = false }: { sticker: string; gold?: boolean }) {
  const drawing = drawingOf(sticker)
  const picture = pictureOf(sticker)
  return (
    <span className={`sticker ${gold ? 'gold' : ''}`}>
      {drawing ? <RacerArt racer={drawing.racer} paint={drawing.look} /> : picture ? <img src={pictureUrl(picture)} alt="" draggable={false} /> : sticker}
    </span>
  )
}
