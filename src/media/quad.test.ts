import { expect, test } from 'vitest'
import { bestQuad, flatSize, flatten, inset, sideSupport, snapToEdges, tableColor, toPhoto, trust, type Quad, type Rgb } from './quad'

/** A photo of one color with a card of another color in it. */
function photo(width: number, height: number, table: Rgb, card: Rgb, inCard: (x: number, y: number) => boolean) {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) data.set([...(inCard(x, y) ? card : table), 255], (y * width + x) * 4)
  }
  return { data, width, height }
}
const box = (x: number, y: number, right: number, bottom: number): Quad => [
  [x, y],
  [right, y],
  [right, bottom],
  [x, bottom],
]
/** The same corners, up to two dots. */
const expectNear = (quad: Quad | undefined, to: Quad) =>
  expect(Math.max(...quad!.flatMap(([x, y], i) => [Math.abs(x - to[i][0]), Math.abs(y - to[i][1])]))).toBeLessThan(2)
const WOOD: Rgb = [150, 100, 60]
const PAPER: Rgb = [240, 238, 230]
const table = photo(500, 400, WOOD, PAPER, (x, y) => x >= 100 && x < 400 && y >= 80 && y < 330)

test('the edge of a card is believable, and a line somewhere else is not', () => {
  expect(sideSupport(table, box(100, 80, 400, 330))).toEqual([1, 1, 1, 1])
  expect(trust(table, box(100, 80, 400, 330))).toBe(1)
  expect(trust(table, box(140, 80, 400, 330))).toBeUndefined()
  // Too small, a strip, and the whole photo.
  expect(trust(table, box(100, 80, 180, 130))).toBeUndefined()
  expect(trust(table, box(100, 80, 400, 180))).toBeUndefined()
  expect(trust(table, box(0, 0, 500, 400))).toBeUndefined()
})

test('a side at the edge of the photo is not checked', () => {
  const cutOff = photo(500, 400, WOOD, PAPER, (x, y) => x < 400 && y >= 80 && y < 330)
  expect(sideSupport(cutOff, box(0, 80, 400, 330))).toEqual([1, 1, 1, undefined])
  expect(trust(cutOff, box(0, 80, 400, 330))).toBe(1)
})

test('the card wins over the frame that is printed on it, and nothing is chosen when nothing is clear', () => {
  const framed = { ...table, data: table.data.slice() }
  for (let y = 110; y < 300; y++) for (let x = 130; x < 370; x++) framed.data.set([90, 150, 210, 255], (y * 500 + x) * 4)
  const [card, frame] = [box(100, 80, 400, 330), box(130, 110, 370, 300)]
  expect(trust(framed, frame)).toBe(1)
  expectNear(bestQuad(framed, [frame, card]), card)
  expect(bestQuad(framed, [box(200, 150, 480, 390)])).toBeUndefined()
  expect(bestQuad(framed, [])).toBeUndefined()
})

test('corners that are a little off move to the edges of the card', () => {
  const off: Quad = [
    [108, 72],
    [393, 87],
    [407, 323],
    [92, 338],
  ]
  expect(trust(table, off)).toBeUndefined()
  expectNear(snapToEdges(table, off), box(100, 80, 400, 330))
  expect(trust(table, bestQuad(table, [off])!)).toBe(1)
})

test('the color of the table comes from most of the corners', () => {
  const hand = photo(500, 400, WOOD, [20, 200, 20], (x, y) => x > 440 && y > 340)
  expect(tableColor(hand).map(Math.round)).toEqual(WOOD)
})

test('a card that was photographed at an angle becomes flat', () => {
  const quad: Quad = [
    [120, 60],
    [400, 90],
    [430, 350],
    [80, 320],
  ]
  const at = toPhoto(quad)
  const corners = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]
  corners.forEach((p, i) => p.forEach((v, k) => expect(v).toBeCloseTo(quad[i][k], 6)))

  // Every quarter of the card has its own color.
  const COLORS: Rgb[] = [[250, 0, 0], [0, 250, 0], [0, 0, 250], [250, 250, 0]]
  const tilted = photo(500, 400, WOOD, WOOD, () => false)
  for (let v = 0; v < 1; v += 0.001) {
    for (let u = 0; u < 1; u += 0.001) {
      const [x, y] = at(u, v).map(Math.floor)
      tilted.data.set(COLORS[(u < 0.5 ? 0 : 1) + (v < 0.5 ? 0 : 2)], (y * 500 + x) * 4)
    }
  }
  const { width, height } = flatSize(quad)
  expect(width / height).toBeCloseTo(1.2, 1)
  const flat = { width: 60, height: 50, data: new Uint8ClampedArray(60 * 50 * 4) }
  flatten(tilted, inset(quad, 0.02), flat)
  const colorAt = (x: number, y: number) => [...flat.data.slice((y * 60 + x) * 4, (y * 60 + x) * 4 + 3)]
  expect([colorAt(2, 2), colorAt(57, 2), colorAt(2, 47), colorAt(57, 47)]).toEqual(COLORS)
  expect(colorAt(26, 20)).toEqual(COLORS[0])
})
