/**
 * Card photos (spec §10.1): decode upright, whatever the camera's EXIF
 * orientation says, and shrink to a JPEG small enough to store and back up.
 */

export const MAX_IMAGE_SIDE = 1024
export const JPEG_QUALITY = 0.85

export type DecodePath = 'bitmap-from-image' | 'bitmap' | 'img'

/** The largest size within maxSide that keeps the aspect ratio. Never upscales. */
export function fitWithin(w: number, h: number, maxSide: number): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(w, h))
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  }
}

export interface Decoded {
  source: CanvasImageSource
  width: number
  height: number
  path: DecodePath
}

/**
 * Decodes an image the right way up. Tries createImageBitmap with EXIF
 * orientation, then without the option, then an <img> element.
 */
export async function decodeOriented(file: Blob): Promise<Decoded> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { source: bitmap, width: bitmap.width, height: bitmap.height, path: 'bitmap-from-image' }
    } catch {
      // Older engines reject the option.
    }
    try {
      const bitmap = await createImageBitmap(file)
      return { source: bitmap, width: bitmap.width, height: bitmap.height, path: 'bitmap' }
    } catch {
      // Fall through to an <img> element.
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, path: 'img' }
  } finally {
    // A decoded image stays drawable after its URL is revoked.
    URL.revokeObjectURL(url)
  }
}

export interface Downscaled {
  blob: Blob
  width: number
  height: number
  path: DecodePath
  /** The decoded size before shrinking, after orientation. */
  decodedWidth: number
  decodedHeight: number
}

/** Decodes upright and redraws as a JPEG no larger than MAX_IMAGE_SIDE on its long side. */
export async function downscaleToJpeg(file: Blob): Promise<Downscaled> {
  const decoded = await decodeOriented(file)
  const { width, height } = fitWithin(decoded.width, decoded.height, MAX_IMAGE_SIDE)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  try {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas 2d unavailable')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(decoded.source, 0, 0, width, height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY))
    if (!blob) throw new Error('canvas.toBlob returned nothing')
    return {
      blob,
      width,
      height,
      path: decoded.path,
      decodedWidth: decoded.width,
      decodedHeight: decoded.height,
    }
  } finally {
    if (decoded.path !== 'img') (decoded.source as ImageBitmap).close()
    // iOS limits total canvas memory: free this one now.
    canvas.width = 0
    canvas.height = 0
  }
}
