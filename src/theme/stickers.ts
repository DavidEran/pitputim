import type { PlaceId, RacerId, StickerAward, WorldId } from '../db/types'
import { pickOne, type Rng } from '../engine/random'
import { PAINT, PAINTS, type Look } from './paint'
import { homesOf, PAGE_RATIO, PAGE_STICKERS, pictureWidth, placeOf } from './places'
import { RACERS } from './worlds'

/**
 * Which sticker comes next (spec §12). An ordinary one is a picture, 'pic:bus', or a racer in a color,
 * 'art:space-blue'. The special one is a racer in gold, 'art:space-gold'. Until 1.8 there were also emoji.
 */

const painted = (racer: RacerId, look: Look) => `art:${racer}-${look}`

/** The racer on a sticker, or undefined for a picture. */
export function drawingOf(sticker: string): { racer: RacerId; look: Look } | undefined {
  const [racer, look] = sticker.startsWith('art:') ? sticker.slice(4).split('-') : []
  return racer in RACERS && (look in PAINT || look === 'gold') ? { racer: racer as RacerId, look: look as Look } : undefined
}

/** The name of the picture on a sticker, or undefined for a racer and for an emoji. */
export const pictureOf = (sticker: string): string | undefined => (sticker.startsWith('pic:') ? sticker.slice(4) : undefined)

const isGold = (sticker: string) => drawingOf(sticker)?.look === 'gold'

/** Until 1.4 the sticker for a completed set was any sticker, with a gold edge. */
export const isSpecial = ({ sticker, reason }: Pick<StickerAward, 'sticker' | 'reason'>): boolean => reason === 'set' || isGold(sticker)

const RACER_WIDTH = 18
/** The height of a racer, next to its width. */
const RACER_SHAPE = 250 / 400

/** How wide a sticker is on a page of the album, in hundredths of the page's width. */
export const widthOf = (sticker: string): number => (drawingOf(sticker) ? RACER_WIDTH : pictureWidth(pictureOf(sticker) ?? ''))

/** How much of a page a sticker covers, as parts of the page's width and height. */
export function sizeOf(sticker: string): { w: number; h: number } {
  const w = widthOf(sticker) / 100
  return { w, h: w * PAGE_RATIO * (drawingOf(sticker) ? RACER_SHAPE : 1) }
}

/** Every fifth sticker is a special one: no luck, and nothing that announces it. */
const SPECIAL_EVERY = 5

/** After this many pictures comes a racer. */
const PICTURES_BETWEEN = 2

/** The racer that has the fewest special stickers, in this order. */
function nextSpecial(collected: string[], racers: RacerId[]): string {
  const all = racers.map((racer) => painted(racer, 'gold'))
  const counts = all.map((special) => collected.filter((s) => s === special).length)
  return all[counts.indexOf(Math.min(...counts))]
}

export interface Collection {
  /** Oldest first. */
  stickers: Pick<StickerAward, 'sticker' | 'at'>[]
  album: PlaceId[]
  worlds: WorldId[]
  /** All the racers of the child's worlds, the child's own ones first. */
  racers: RacerId[]
}

/** The next sticker belongs to the page that is being filled, so that there is something to tell about it. `special`: it is one in any case. */
export function nextSticker({ stickers, album, worlds, racers }: Collection, rng: Rng, special = false): string {
  const collected = stickers.map((s) => s.sticker)
  const since = collected.length - 1 - collected.findLastIndex(isGold)
  if (special || since >= SPECIAL_EVERY - 1) return nextSpecial(collected, racers)
  const page = album.length - 1
  const here = stickers.filter((s) => !s.at || s.at.page === page).map((s) => s.sticker)
  // With what still waits the page is full, and the child chooses the next one later. Until then: what the child likes.
  const places = page >= 0 && here.length < PAGE_STICKERS ? [placeOf(album[page])] : homesOf(worlds)
  const before = here.slice(-PICTURES_BETWEEN)
  const all =
    before.length === PICTURES_BETWEEN && !before.some(drawingOf)
      ? places.flatMap((p) => (p.racers.length ? p.racers : racers)).flatMap((racer) => PAINTS.map((paint) => painted(racer, paint)))
      : places.flatMap((p) => p.stickers.map((name) => `pic:${name}`))
  // Not twice on a page, and new ones before known ones.
  const missing = all.filter((s) => !here.includes(s))
  const fresh = missing.filter((s) => !collected.includes(s))
  return pickOne([fresh, missing, all].find((list) => list.length)!, rng)
}
