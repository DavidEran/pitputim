/**
 * Card photos (spec §10.1): decode upright, whatever the camera's EXIF
 * orientation says, and shrink to a JPEG small enough to store and back up.
 */

/** The long side of a stored card photo. */
export const MAX_IMAGE_SIDE = 1024

/** The long side while the parent turns and crops. Leaves enough detail for a small crop. */
const WORKING_SIDE = 2048

/** The long side of the whole photo that is kept next to a cut one, to cut it again or go back. */
const ORIGINAL_SIDE = 1400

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
  free: () => void
}

/**
 * Decodes an image the right way up. Tries createImageBitmap with EXIF
 * orientation, and then an <img> element, which applies it by itself.
 */
export async function decodeOriented(file: Blob): Promise<Decoded> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { source: bitmap, width: bitmap.width, height: bitmap.height, free: () => bitmap.close() }
    } catch {
      // An engine that rejects the option or the format.
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, free: () => {} }
  } finally {
    // A decoded image stays drawable after its URL is revoked.
    URL.revokeObjectURL(url)
  }
}

/** A part of a picture, as shares of its width and height. */
export interface Crop {
  x: number
  y: number
  w: number
  h: number
}

export const WHOLE: Crop = { x: 0, y: 0, w: 1, h: 1 }

export interface Photo {
  blob: Blob
  width: number
  height: number
}

/** Cuts, shrinks and turns a picture. The crop is taken before the turn. */
export function draw(image: Decoded, maxSide: number, crop = WHOLE, turn = false): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const cut = { w: crop.w * image.width, h: crop.h * image.height }
  const { width, height } = fitWithin(cut.w, cut.h, maxSide)
  const [canvas, ctx] = newCanvas(turn ? height : width, turn ? width : height)
  if (turn) {
    ctx.translate(height, 0)
    ctx.rotate(Math.PI / 2)
  }
  ctx.drawImage(image.source, crop.x * image.width, crop.y * image.height, cut.w, cut.h, 0, 0, width, height)
  return [canvas, ctx]
}

async function redraw(file: Blob, maxSide: number, quality: number, crop = WHOLE, turn = false): Promise<Photo> {
  const image = await decodeOriented(file)
  try {
    return await toJpeg(draw(image, maxSide, crop, turn)[0], quality)
  } finally {
    image.free()
  }
}

export function newCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas 2d unavailable')
  ctx.imageSmoothingQuality = 'high'
  return [canvas, ctx]
}

/** iOS limits the memory of all canvases together, so each is freed as soon as it isn't needed. */
export function freeCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 0
  canvas.height = 0
}

/** The canvas as a JPEG. The canvas can't be used after that. */
export async function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Photo> {
  const { width, height } = canvas
  try {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (!blob) throw new Error('canvas.toBlob returned nothing')
    return { blob, width, height }
  } finally {
    freeCanvas(canvas)
  }
}

/** A photo from the camera, upright and at a size that is easy to work with. */
export const openPhoto = (file: Blob): Promise<Photo> => redraw(file, WORKING_SIDE, 0.92)

/** A quarter turn clockwise. */
export const turnPhoto = (file: Blob): Promise<Photo> => redraw(file, WORKING_SIDE, 0.92, WHOLE, true)

/** The whole photo, to keep next to a cut one. */
export const originalOf = (image: Decoded): Promise<Photo> => toJpeg(draw(image, ORIGINAL_SIDE)[0], 0.85)
export const keptPhoto = (file: Blob): Promise<Photo> => redraw(file, ORIGINAL_SIDE, 0.85)

/** The whole photo, to store as it is. */
export const wholeOf = (image: Decoded): Promise<Photo> => toJpeg(draw(image, MAX_IMAGE_SIDE)[0], 0.85)

/** The picture to store. */
export const cropPhoto = (photo: Photo, crop: Crop): Promise<Photo> => redraw(photo.blob, MAX_IMAGE_SIDE, 0.85, crop)

export type Corner = 'nw' | 'ne' | 'sw' | 'se'

const MIN_CROP = 0.12
const within = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** The crop after dragging a corner, or the whole frame, by a distance in shares of the picture. */
export function dragCrop(crop: Crop, part: Corner | 'all', dx: number, dy: number): Crop {
  const right = crop.x + crop.w
  const bottom = crop.y + crop.h
  if (part === 'all') {
    return { ...crop, x: within(crop.x + dx, 0, 1 - crop.w), y: within(crop.y + dy, 0, 1 - crop.h) }
  }
  const x = part.endsWith('w') ? within(crop.x + dx, 0, right - MIN_CROP) : crop.x
  const y = part.startsWith('n') ? within(crop.y + dy, 0, bottom - MIN_CROP) : crop.y
  const newRight = part.endsWith('e') ? within(right + dx, crop.x + MIN_CROP, 1) : right
  const newBottom = part.startsWith('s') ? within(bottom + dy, crop.y + MIN_CROP, 1) : bottom
  return { x, y, w: newRight - x, h: newBottom - y }
}
