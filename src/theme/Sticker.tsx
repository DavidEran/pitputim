import { drawingOf, WorldRacer } from './worlds'

/** A sticker from the album: an emoji, or a drawn racer. The one for a completed set has a gold edge. */
export function Sticker({ sticker, gold = false }: { sticker: string; gold?: boolean }) {
  const drawing = drawingOf(sticker)
  return (
    <span className={`sticker ${gold ? 'gold' : ''}`}>
      {drawing ? <WorldRacer world={drawing.world} paint={drawing.paint} /> : sticker}
    </span>
  )
}
