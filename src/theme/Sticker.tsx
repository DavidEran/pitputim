import { drawingOf } from './stickers'
import { RacerArt } from './worlds'

/** A sticker from the album: an emoji, or a drawn racer. A special one has a gold edge. */
export function Sticker({ sticker, gold = false }: { sticker: string; gold?: boolean }) {
  const drawing = drawingOf(sticker)
  return <span className={`sticker ${gold ? 'gold' : ''}`}>{drawing ? <RacerArt racer={drawing.racer} paint={drawing.look} /> : sticker}</span>
}
