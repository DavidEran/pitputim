/**
 * Where a card lies in a photo, and whether that is believable (spec §10.1). Pure
 * number work: finding the edges is up to `scanic`, see card.ts.
 */

export type Point = [x: number, y: number]
/** The corners of a card: top left, top right, bottom right, bottom left. */
export type Quad = [Point, Point, Point, Point]
export type Rgb = [number, number, number]

/** The same shape as ImageData. */
export interface Pixels {
  data: ArrayLike<number>
  width: number
  height: number
}

/** A side of the card this close to the edge of the photo can't be checked: there is no table next to it. */
const AT_THE_EDGE = 0.03
/** A card is a good part of the photo, and not all of it. */
const SMALLEST = 0.04
const LARGEST = 0.92
/** A longer strip is not a card. */
const LONGEST = 2.6
/** On every side, at least this share of the line has another color on each of its two sides. */
const SUPPORT = 0.75
const PARTS = 14

export function areaOf(quad: Quad): number {
  return Math.abs(quad.reduce((sum, [x, y], i) => sum + x * quad[(i + 1) % 4][1] - quad[(i + 1) % 4][0] * y, 0)) / 2
}

/** The color of the table: the one that the corners of the photo have in common. */
export function tableColor({ data, width, height }: Pixels): Rgb {
  const n = Math.max(1, Math.round(Math.min(width, height) * 0.07))
  const corners = [
    [0, 0],
    [width - n, 0],
    [0, height - n],
    [width - n, height - n],
  ].map(([left, top]) => {
    const sum = [0, 0, 0]
    for (let y = top; y < top + n; y++) {
      for (let x = left; x < left + n; x++) for (let c = 0; c < 3; c++) sum[c] += data[(y * width + x) * 4 + c]
    }
    return sum.map((v) => v / (n * n)) as Rgb
  })
  const apart = (a: Rgb) => corners.reduce((sum, b) => sum + distance(a, b), 0)
  return corners.reduce((best, c) => (apart(c) < apart(best) ? c : best))
}

const distance = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / Math.sqrt(3)

/**
 * For each side of the card: the share of the line where the color changes across it, and
 * changes more there than next to it. Undefined where the side lies at the edge of the photo.
 */
export function sideSupport({ data, width, height }: Pixels, quad: Quad): (number | undefined)[] {
  const unit = Math.max(width, height) / 1000
  const near = AT_THE_EDGE * Math.max(width, height)
  const middle = quad.reduce(([sx, sy], [x, y]) => [sx + x / 4, sy + y / 4], [0, 0])

  return quad.map((a, i) => {
    const b = quad[(i + 1) % 4]
    const both = (test: (p: Point) => boolean) => test(a) && test(b)
    if (both(([x]) => x < near) || both(([, y]) => y < near) || both(([x]) => x > width - near) || both(([, y]) => y > height - near)) return undefined
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    let out: Point = [(b[1] - a[1]) / length, (a[0] - b[0]) / length]
    if ((middle[0] - a[0]) * out[0] + (middle[1] - a[1]) * out[1] > 0) out = [-out[0], -out[1]]

    /** The color of a strip next to one part of the side, from `from` to `to` steps outwards. */
    const strip = (part: number, from: number, to: number): Rgb | undefined => {
      const sum: Rgb = [0, 0, 0]
      let count = 0
      for (let s = 0; s < 10; s++) {
        const along = 0.04 + (0.92 * (part + s / 10)) / PARTS
        for (let o = from; o <= to; o += 2) {
          const x = Math.round(a[0] + (b[0] - a[0]) * along + out[0] * o * unit)
          const y = Math.round(a[1] + (b[1] - a[1]) * along + out[1] * o * unit)
          if (x < 0 || y < 0 || x >= width || y >= height) continue
          for (let c = 0; c < 3; c++) sum[c] += data[(y * width + x) * 4 + c]
          count++
        }
      }
      return count ? (sum.map((v) => v / count) as Rgb) : undefined
    }

    let seen = 0
    let clear = 0
    for (let part = 0; part < PARTS; part++) {
      const [table, tableFar, card, cardFar] = [strip(part, 4, 10), strip(part, 12, 18), strip(part, -10, -4), strip(part, -18, -12)]
      if (!table || !tableFar || !card || !cardFar) continue
      seen++
      const step = distance(table, card)
      const noise = [distance(table, tableFar), distance(card, cardFar)]
      if (step > 7 && step > 1.3 * Math.min(...noise) && step > 0.8 * Math.max(...noise)) clear++
    }
    return seen < PARTS / 2 ? undefined : clear / seen
  })
}

/** How far a side may move to the edge next to it, and in which steps. */
const REACH = 21
const STEP = 1.5
const POINTS = 48

/**
 * Moves each side of the card onto the clear edge next to it. A corner that was found is
 * often a few dots off, and then the whole side misses the edge.
 */
export function snapToEdges({ data, width, height }: Pixels, quad: Quad): Quad {
  const unit = Math.max(width, height) / 1000
  const color = (x: number, y: number): Rgb => {
    const i = (Math.min(height - 1, Math.max(0, Math.round(y))) * width + Math.min(width - 1, Math.max(0, Math.round(x)))) * 4
    return [data[i], data[i + 1], data[i + 2]]
  }
  const count = Math.round((2 * REACH) / STEP) + 1

  const lines = quad.map((a, i): [Point, Point] => {
    const b = quad[(i + 1) % 4]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const [nx, ny] = [((b[1] - a[1]) / length) * unit, ((a[0] - b[0]) / length) * unit]
    // At each point along the side: how much the color changes at each distance from it.
    const change = Array.from({ length: POINTS }, (_, p) => {
      const along = 0.05 + (0.9 * p) / (POINTS - 1)
      const [x, y] = [a[0] + (b[0] - a[0]) * along, a[1] + (b[1] - a[1]) * along]
      const mean = (from: number): Rgb => {
        const sum: Rgb = [0, 0, 0]
        for (let k = 0; k < 4; k++) color(x + nx * (from + k * STEP), y + ny * (from + k * STEP)).forEach((v, c) => (sum[c] += v / 4))
        return sum
      }
      return Array.from({ length: count }, (_, k) => {
        const step = distance(mean(-REACH + k * STEP + 1), mean(-REACH + k * STEP - 1 - 3 * STEP))
        // A very strong line, such as one in the picture, counts little more than a clear edge.
        return (40 * step) / (step + 40)
      })
    })
    let best = { score: -1, from: 0, to: 0 }
    for (let from = 0; from < count; from++) {
      for (let to = 0; to < count; to++) {
        let score = 0
        for (let p = 0; p < POINTS; p++) score += change[p][Math.round(from + ((to - from) * p) / (POINTS - 1))]
        // Of two that are equally good, the one that is closer to what was found.
        score -= 0.02 * POINTS * (Math.abs(from * STEP - REACH) + Math.abs(to * STEP - REACH))
        if (score > best.score) best = { score, from, to }
      }
    }
    const moved = (p: Point, k: number): Point => [p[0] + nx * (k * STEP - REACH), p[1] + ny * (k * STEP - REACH)]
    return [moved(a, best.from), moved(b, best.to)]
  })
  // The corners are where the moved sides meet.
  return lines.map((line, i): Point => {
    const [x, y] = crossing(lines[(i + 3) % 4], line) ?? quad[i]
    return [Math.min(width, Math.max(0, x)), Math.min(height, Math.max(0, y))]
  }) as Quad
}

function crossing([a, b]: [Point, Point], [c, d]: [Point, Point]): Point | undefined {
  const by = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
  if (Math.abs(by) < 1e-6) return undefined
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / by
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

/** How sure it is that this is the card: its weakest side. Undefined when it isn't believable at all. */
export function trust(photo: Pixels, quad: Quad): number | undefined {
  const share = areaOf(quad) / (photo.width * photo.height)
  const { width, height } = flatSize(quad)
  if (share < SMALLEST || share > LARGEST || Math.max(width, height) > LONGEST * Math.min(width, height)) return undefined
  const sides = sideSupport(photo, quad).filter((s) => s !== undefined)
  if (!sides.length) return undefined
  const weakest = Math.min(...sides)
  return weakest >= SUPPORT ? weakest : undefined
}

/** A frame inside the card, such as a line around the picture, is just as clear as the card's own edge. */
const MUCH_LARGER = 1.2

/** The card, out of a few tries to find it: the clearest one, unless a much larger one is also believable. */
export function bestQuad(photo: Pixels, tries: Quad[]): Quad | undefined {
  // Moving a side to the nearest edge can also pick the edge of the card's shadow, so both are checked.
  const believed = tries.flatMap((quad) => [snapToEdges(photo, quad), quad]).flatMap((quad) => {
    const sure = trust(photo, quad)
    return sure === undefined ? [] : [{ quad, sure, area: areaOf(quad) }]
  })
  return believed
    .sort((a, b) => b.sure - a.sure)
    .reduce<(typeof believed)[number] | undefined>((best, next) => (!best || next.area > MUCH_LARGER * best.area ? next : best), undefined)?.quad
}

/** The size of the card when it is seen from straight above. */
export function flatSize([a, b, c, d]: Quad): { width: number; height: number } {
  const length = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1])
  return { width: (length(a, b) + length(d, c)) / 2, height: (length(a, d) + length(b, c)) / 2 }
}

/** The upright box around the card. */
export function boundsOf(quad: Quad): { x: number; y: number; w: number; h: number } {
  const xs = quad.map((p) => p[0])
  const ys = quad.map((p) => p[1])
  const [x, y] = [Math.min(...xs), Math.min(...ys)]
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }
}

/** A little inside the card, so no line of table is left around it. */
export function inset(quad: Quad, share: number): Quad {
  const x = quad.reduce((sum, p) => sum + p[0] / 4, 0)
  const y = quad.reduce((sum, p) => sum + p[1] / 4, 0)
  return quad.map((p): Point => [p[0] + (x - p[0]) * share, p[1] + (y - p[1]) * share]) as Quad
}

/** For a spot on the flat card, as shares of its width and height: the same spot in the photo. */
export function toPhoto([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: Quad): (u: number, v: number) => Point {
  const [dx1, dy1, dx2, dy2] = [x1 - x2, y1 - y2, x3 - x2, y3 - y2]
  const [sx, sy] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3]
  const by = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / by
  const h = (dx1 * sy - sx * dy1) / by
  const [a, b] = [x1 - x0 + g * x1, x3 - x0 + h * x3]
  const [d, e] = [y1 - y0 + g * y1, y3 - y0 + h * y3]
  return (u, v) => {
    const w = g * u + h * v + 1
    return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]
  }
}

/** Fills `into` with the card as if it was seen from straight above. */
export function flatten(photo: Pixels, quad: Quad, into: { data: Uint8ClampedArray; width: number; height: number }): void {
  const { data, width, height } = photo
  const at = toPhoto(quad)
  let k = 0
  for (let y = 0; y < into.height; y++) {
    for (let x = 0; x < into.width; x++) {
      const [px, py] = at((x + 0.5) / into.width, (y + 0.5) / into.height)
      const fx = Math.min(Math.max(px - 0.5, 0), width - 1.001)
      const fy = Math.min(Math.max(py - 0.5, 0), height - 1.001)
      // Between four dots, by how close each one is.
      const [ix, iy] = [Math.floor(fx), Math.floor(fy)]
      const [tx, ty] = [fx - ix, fy - iy]
      const i = (iy * width + ix) * 4
      const below = i + width * 4
      for (let c = 0; c < 3; c++) {
        into.data[k++] =
          (data[i + c] * (1 - tx) + data[i + 4 + c] * tx) * (1 - ty) + (data[below + c] * (1 - tx) + data[below + 4 + c] * tx) * ty
      }
      into.data[k++] = 255
    }
  }
}
