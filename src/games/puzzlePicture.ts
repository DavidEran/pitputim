import { PIECE_DOTS, pieceLooks, type Grid } from '../engine/puzzle'

/** The longer side of the picture on the board, in dots: sharp on an iPad, and light enough to drag. */
const LONG_SIDE = 1440
/** A photo that is longer than this loses its ends, or its pieces would be tiny. */
const LONGEST = 1.7
/** The same for a drawing, around what is drawn. */
const LONGEST_DRAWING = 1.34

type Box = { x: number; y: number; w: number; h: number }

function canvasOf(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w)
  canvas.height = Math.round(h)
  return [canvas, canvas.getContext('2d')!]
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/** The picture as the board shows it. Every piece is cut from this one, so nothing is loaded or scaled again. */
export async function puzzlePicture(url: string | undefined, drawing: boolean): Promise<HTMLCanvasElement> {
  try {
    return drawing ? await drawingPicture(url!) : photoPicture(await loadImage(url!))
  } catch {
    // A picture that can't be read still gets a puzzle, with only a background.
    const [canvas, pen] = canvasOf(LONG_SIDE, LONG_SIDE)
    paintRays(pen, BACKGROUNDS[0])
    return canvas
  }
}

function photoPicture(image: HTMLImageElement): HTMLCanvasElement {
  const { naturalWidth: w, naturalHeight: h } = image
  const [cutW, cutH] = [Math.min(w, h * LONGEST), Math.min(h, w * LONGEST)]
  const scale = LONG_SIDE / Math.max(cutW, cutH)
  const [canvas, pen] = canvasOf(cutW * scale, cutH * scale)
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(image, (w - cutW) / 2, (h - cutH) / 2, cutW, cutH, 0, 0, canvas.width, canvas.height)
  return canvas
}

/** The plain background that most drawings have: a square over the whole card. */
const PLAIN = /<rect width="(\d+)" height="\1" fill="[^"]+"\/>/

/**
 * A drawing is a small thing in the middle of an empty card. As a puzzle that gives pieces
 * with nothing on them, so the drawing is enlarged and gets a background with rays: every
 * piece shows something.
 */
async function drawingPicture(url: string): Promise<HTMLCanvasElement> {
  const svg = (await (await fetch(url)).text()).replace(PLAIN, '')
  const side = Number(/viewBox="0 0 (\d+)/.exec(svg)?.[1] ?? 600)
  const cropped = (box: Box, w: number, h: number) =>
    loadImage(
      `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
        svg.replace(/viewBox="[^"]+"/, `viewBox="${box.x} ${box.y} ${box.w} ${box.h}" width="${w}" height="${h}"`),
      )}`,
    )

  const small = 150
  const [look, dots] = canvasOf(small, small)
  dots.drawImage(await cropped({ x: 0, y: 0, w: side, h: side }, small, small), 0, 0)
  const { data } = dots.getImageData(0, 0, look.width, look.height)
  const box = around(data, small, side / small)
  const scale = LONG_SIDE / Math.max(box.w, box.h)
  const [canvas, pen] = canvasOf(box.w * scale, box.h * scale)
  paintRays(pen, backgroundFor(data))
  pen.drawImage(await cropped(box, canvas.width, canvas.height), 0, 0, canvas.width, canvas.height)
  return canvas
}

/** What is drawn, with a little air around it, in a shape that isn't too long. */
function around(data: Uint8ClampedArray, small: number, unit: number): Box {
  let [left, top, right, bottom] = [small, small, 0, 0]
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 40) continue
    const x = ((i - 3) / 4) % small
    const y = Math.floor((i - 3) / 4 / small)
    left = Math.min(left, x)
    right = Math.max(right, x + 1)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y + 1)
  }
  if (right <= left) return { x: 0, y: 0, w: small * unit, h: small * unit }
  // Ground or a wall that reaches the edge of the card reaches the edge of the puzzle too.
  const air = 0.05 * Math.max(right - left, bottom - top)
  const ends = (from: number, to: number) => ({ from: from <= 1 ? 0 : from - air, to: to >= small - 1 ? small : to + air })
  /** Longer, but not on the side where the drawing reaches the edge. */
  const grow = ({ from, to }: { from: number; to: number }, length: number) => {
    const more = Math.max(0, length - (to - from))
    const before = from === 0 ? 0 : to === small ? more : more / 2
    return { from: from - before, to: to + more - before }
  }
  let across = ends(left, right)
  let down = ends(top, bottom)
  across = grow(across, (down.to - down.from) / LONGEST_DRAWING)
  down = grow(down, (across.to - across.from) / LONGEST_DRAWING)
  return { x: across.from * unit, y: down.from * unit, w: (across.to - across.from) * unit, h: (down.to - down.from) * unit }
}

type Background = { rays: [string, string]; rgb: [number, number, number] }
const BACKGROUNDS: Background[] = [
  { rays: ['#8fd0f2', '#74bfe9'], rgb: [130, 200, 238] },
  { rays: ['#ffdc7c', '#ffcf55'], rgb: [255, 214, 104] },
  { rays: ['#a9dea0', '#93d18a'], rgb: [158, 216, 149] },
  { rays: ['#d5b9f0', '#c7a5e8'], rgb: [206, 175, 236] },
  { rays: ['#ffc3a6', '#ffb08c'], rgb: [255, 186, 153] },
]

/** The background that is least like the colors of the drawing. */
function backgroundFor(data: Uint8ClampedArray): Background {
  const near = BACKGROUNDS.map(({ rgb }) => {
    let close = 0
    for (let i = 0; i < data.length; i += 16) {
      if (data[i + 3] < 200) continue
      if (Math.hypot(data[i] - rgb[0], data[i + 1] - rgb[1], data[i + 2] - rgb[2]) < 95) close++
    }
    return close
  })
  return BACKGROUNDS[near.indexOf(Math.min(...near))]
}

const RAYS = 18

function paintRays(pen: CanvasRenderingContext2D, { rays: [light, dark] }: Background): void {
  const { width: w, height: h } = pen.canvas
  const long = Math.hypot(w, h)
  pen.fillStyle = light
  pen.fillRect(0, 0, w, h)
  pen.fillStyle = dark
  for (let i = 0; i < RAYS; i++) {
    const from = ((2 * i + 0.3) * Math.PI) / RAYS
    pen.beginPath()
    pen.moveTo(w / 2, h / 2)
    pen.arc(w / 2, h / 2, long, from, from + Math.PI / RAYS)
    pen.fill()
  }
  // Dots of different sizes, never two corners alike.
  pen.fillStyle = 'rgb(255 255 255 / 0.5)'
  for (let i = 0; i < 22; i++) {
    const angle = i * 2.4
    const away = (0.3 + 0.7 * Math.sqrt((i + 1) / 22)) * 0.62
    pen.beginPath()
    pen.arc(w / 2 + Math.cos(angle) * away * w, h / 2 + Math.sin(angle) * away * h, (0.011 + 0.006 * (i % 4)) * long * 0.7, 0, 7)
    pen.fill()
  }
}

/** Which pieces look the same. If the picture can't be read, none do. */
export function looksOf(picture: HTMLCanvasElement, grid: Grid): number[] {
  const [canvas, pen] = canvasOf(grid.cols * PIECE_DOTS, grid.rows * PIECE_DOTS)
  try {
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height)
    return pieceLooks(pen.getImageData(0, 0, canvas.width, canvas.height).data, grid)
  } catch {
    return Array.from({ length: grid.cols * grid.rows }, (_, i) => i)
  }
}
