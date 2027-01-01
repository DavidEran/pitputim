import type { PlaceId, Spot, StickerAward, WorldId } from '../db/types'
import { shuffle, sortByKeys, type Rng } from '../engine/random'
import { homesOf, PAGE_STICKERS, PLACES, placeOf, type Place } from './places'
import { drawingOf, sizeOf } from './stickers'
import { RACERS } from './worlds'

/** The sticker album (spec §12): which pages there are, and what is where on them. */

type Stuck = Pick<StickerAward, 'sticker' | 'at'>

/** What still waits for a place, the newest first. */
export const waiting = <S extends Stuck>(stickers: S[]): S[] => stickers.filter((s) => !s.at).reverse()

const bottomOf = ({ sticker, at }: Stuck) => (at?.y ?? 0) + sizeOf(sticker).h / 2

/** What is on a page, from the back to the front: what stands lower is nearer. */
export const onPage = <S extends Stuck>(stickers: S[], page: number): S[] =>
  stickers.filter((s) => s.at?.page === page).sort((a, b) => bottomOf(a) - bottomOf(b))

export const isFull = (stickers: Stuck[], page: number): boolean => stickers.filter((s) => s.at?.page === page).length >= PAGE_STICKERS

const between = (low: number, x: number, high: number) => Math.min(high, Math.max(low, x))

/** The nearest place where the whole sticker is on the page. */
export function inside(sticker: string, { page, x, y }: Spot): Spot {
  const { w, h } = sizeOf(sticker)
  return { page, x: between(w / 2, x, 1 - w / 2), y: between(h / 2, y, 1 - h / 2) }
}

/** Where a child can go next: three places, new ones before known ones, and one from the child's own worlds among them. */
export function nextPlaces(album: PlaceId[], worlds: WorldId[], rng: Rng): PlaceId[] {
  const homes = new Set(homesOf(worlds).map((p) => p.id))
  const open = PLACES.map((p) => p.id).filter((id) => id !== album.at(-1))
  const visits = (id: PlaceId) => album.filter((p) => p === id).length
  const [first] = sortByKeys(open, (id) => [visits(id), homes.has(id) ? 0 : 1], rng)
  // One of their own is enough. The others are there to find something new.
  const others = sortByKeys(open, (id) => [visits(id), homes.has(id) ? 1 : 0], rng).filter((id) => id !== first)
  return shuffle([first, ...others.slice(0, 2)], rng)
}

/** Emoji from before 1.9 that don't stand on the ground. */
const IN_THE_AIR = new Set(['🚁', '✈️', '🚀', '🛸', '🪐', '🌍', '🌙', '⭐', '🌟', '☄️', '🛰️', '🌌', '🦸', '🦸‍♀️', '🦸‍♂️', '⚡', '💥', '🦅', '🦋', '🦉', '🧚', '🧚‍♀️', '🌈', '💖'])

function flies(sticker: string): boolean {
  const racer = drawingOf(sticker)?.racer
  return racer ? ['fly', 'hover'].includes(RACERS[racer].moves) : IN_THE_AIR.has(sticker)
}

/** Spreads stickers over a page: in the air, and in rows on the ground. */
function spread(stickers: string[], page: number, { floor }: Place): Spot[] {
  const air = stickers.filter(flies).length
  const ground = stickers.length - air
  const rows = floor.length
  const counts = floor.map((_, row) => Math.ceil((ground - row) / rows))
  let up = 0
  let down = 0
  return stickers.map((sticker) => {
    const { h } = sizeOf(sticker)
    if (flies(sticker)) {
      const i = up++
      return inside(sticker, { page, x: (i + 0.5) / air, y: i % 2 ? 0.28 : 0.13 })
    }
    const i = down++
    const row = i % rows
    // Every other row starts half a step further, so that nothing hides what is behind it.
    const x = (Math.floor(i / rows) + (row % 2 ? 0.8 : 0.35)) / counts[row]
    return inside(sticker, { page, x, y: floor[row] - h / 2 })
  })
}

/** An album for the stickers of a child, oldest first: what was collected before there were pages gets its place by itself. */
export function arrange(stickers: StickerAward[], worlds: WorldId[]): { album: PlaceId[]; stickers: StickerAward[] } {
  const homes = homesOf(worlds)
  const order = [...homes, ...PLACES.filter((p) => !homes.includes(p))]
  const pages = Math.max(1, Math.ceil(stickers.length / PAGE_STICKERS))
  const album = Array.from({ length: pages }, (_, i) => order[i % order.length].id)
  const placed = album.flatMap((id, page) => {
    const here = stickers.slice(page * PAGE_STICKERS, (page + 1) * PAGE_STICKERS)
    const spots = spread(here.map((s) => s.sticker), page, placeOf(id))
    return here.map((s, i) => ({ ...s, at: spots[i] }))
  })
  return { album, stickers: placed }
}
