import type { WordImage } from '../db/types'
import { useImageUrl } from '../game/media'

/** A card's picture. Drawings fill the card, and photos keep their shape. */
export function Picture({ image, className = '' }: { image: WordImage | undefined; className?: string }) {
  const url = useImageUrl(image)
  return url ? (
    <img className={`picture ${className}`} src={url} alt="" draggable={false} decoding="sync" />
  ) : (
    <span className={`picture ${className}`} />
  )
}
