import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import {
  decodeOriented,
  draw,
  fitWithin,
  freeCanvas,
  MAX_IMAGE_SIDE,
  newCanvas,
  originalOf,
  toJpeg,
  wholeOf,
  type Decoded,
  type Photo,
} from './image'
import { bestQuad, boundsOf, flatSize, flatten, inset, tableColor, type Pixels, type Point, type Quad } from './quad'

/**
 * Finds the card in a photo of it, straightens it and cuts the table away (spec §10.1).
 * Everything happens on the iPad.
 */

/** The long side while looking for the card. A card that is missed in one size is often found in another. */
const LOOKING_SIDES = [1000, 1400]
/** The long side of the part of the photo that the card is cut from. */
const CUTTING_SIDE = 2048
/** A border in the color of the table. It helps when the card runs out of the photo on some side. */
const BORDER = 0.06
/** A little is cut off the card all around, so no line of table is left. */
const TRIM = 0.012

/** A cut card whose long side has fewer dots looks blurry in a game, and is better photographed again. */
export const BLURRY = 420

export interface CardPhoto {
  /** The card, or the whole photo when no card was found. */
  photo: Photo
  /** The whole photo. Only when a card was cut out of it. */
  original?: Photo
}

export async function cardPhoto(file: Blob): Promise<CardPhoto> {
  const image = await decodeOriented(file)
  try {
    const quad = await findCard(image)
    if (!quad) return { photo: await wholeOf(image) }
    return { photo: await cutOut(image, quad), original: await originalOf(image) }
  } finally {
    image.free()
  }
}

/** The corners of the card in the photo, or nothing when it isn't clear where it is. */
async function findCard(image: Decoded): Promise<Quad | undefined> {
  const open: HTMLCanvasElement[] = []
  try {
    // Only photos need it, so it is loaded with the first one.
    const { scanDocument } = await import('scanic')
    /** The corners in a picture of the photo with a border around it, as dots of the photo. */
    const look = async (canvas: HTMLCanvasElement, border: number, scale: number): Promise<Quad[]> => {
      const { corners } = await scanDocument(canvas, { mode: 'detect' })
      if (!corners) return []
      const { topLeft, topRight, bottomRight, bottomLeft } = corners
      const within = (v: number, max: number) => Math.min(max, Math.max(0, (v - border) / scale))
      return [[topLeft, topRight, bottomRight, bottomLeft].map(({ x, y }): Point => [within(x, image.width), within(y, image.height)]) as Quad]
    }

    const tries: Quad[] = []
    let small: Pixels | undefined
    for (const side of LOOKING_SIDES) {
      const [photo, ctx] = draw(image, side)
      const { width, height } = photo
      const border = Math.round(side * BORDER)
      const [framed, frame] = newCanvas(width + 2 * border, height + 2 * border)
      open.push(photo, framed)
      const pixels = ctx.getImageData(0, 0, width, height)
      small ??= pixels
      frame.fillStyle = `rgb(${tableColor(pixels).map(Math.round).join()})`
      frame.fillRect(0, 0, framed.width, framed.height)
      frame.drawImage(photo, border, border)
      const scale = width / image.width
      tries.push(...(await look(photo, 0, scale)), ...(await look(framed, border, scale)))
    }
    // The check needs less detail, so it uses the small one.
    const scale = small!.width / image.width
    const scaled = (quad: Quad, by: number) => quad.map(([x, y]): Point => [x * by, y * by]) as Quad
    const best = bestQuad(
      small!,
      tries.map((quad) => scaled(quad, scale)),
    )
    return best && scaled(best, 1 / scale)
  } catch (e) {
    // The photo is kept whole, and the parent can cut it by hand.
    recordError(browserStore(), 'find-card', describeError(e))
    return undefined
  } finally {
    open.forEach(freeCanvas)
  }
}

async function cutOut(image: Decoded, card: Quad): Promise<Photo> {
  const quad = inset(card, TRIM)
  // Only the part around the card is drawn, in as much detail as the camera saw.
  const { x, y, w, h } = boundsOf(quad)
  const [part, partCtx] = draw(image, CUTTING_SIDE, { x: x / image.width, y: y / image.height, w: w / image.width, h: h / image.height })
  try {
    const scale = part.width / w
    const inPart = quad.map(([px, py]): Point => [(px - x) * scale, (py - y) * scale]) as Quad
    const flat = flatSize(inPart)
    const { width, height } = fitWithin(flat.width, flat.height, MAX_IMAGE_SIDE)
    const [canvas, ctx] = newCanvas(width, height)
    const out = ctx.createImageData(width, height)
    flatten(partCtx.getImageData(0, 0, part.width, part.height), inPart, out)
    ctx.putImageData(out, 0, 0)
    return await toJpeg(canvas, 0.88)
  } finally {
    freeCanvas(part)
  }
}
