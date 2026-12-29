import type { RacerId, StickerAward, WorldId } from '../db/types'
import { PAINT, PAINTS, type Look } from './paint'
import { RACERS, racersIn, WORLDS } from './worlds'

/** Which sticker comes next (spec §12). An ordinary one is an emoji or a racer in a color, 'art:space-blue'. The special one is a racer in gold, 'art:space-gold'. */

const drawn = (racer: RacerId, look: Look) => `art:${racer}-${look}`

/** The ordinary stickers of a world. */
export const stickersOf = (world: WorldId): string[] => [
  ...racersIn([world]).flatMap((racer) => PAINTS.map((paint) => drawn(racer, paint))),
  ...WORLDS[world].stickers,
]

/** The racer on a drawn sticker, or undefined for an emoji. */
export function drawingOf(sticker: string): { racer: RacerId; look: Look } | undefined {
  const [racer, look] = sticker.startsWith('art:') ? sticker.slice(4).split('-') : []
  return racer in RACERS && (look in PAINT || look === 'gold') ? { racer: racer as RacerId, look: look as Look } : undefined
}

const isGold = (sticker: string) => drawingOf(sticker)?.look === 'gold'

/** Until 1.4 the sticker for a completed set was any sticker, with a gold edge. */
export const isSpecial = ({ sticker, reason }: Pick<StickerAward, 'sticker' | 'reason'>): boolean => reason === 'set' || isGold(sticker)

/** Every fifth sticker is a special one: no luck, and nothing that announces it. */
const SPECIAL_EVERY = 5

/** The racer that has the fewest special stickers, in this order. */
function nextSpecial(collected: string[], racers: RacerId[]): string {
  const all = racers.map((racer) => drawn(racer, 'gold'))
  const counts = all.map((special) => collected.filter((s) => s === special).length)
  return all[counts.indexOf(Math.min(...counts))]
}

/** `collected`: oldest first. `racers`: the child's own ones first. `special`: it is one in any case. */
export function nextSticker(collected: string[], racers: RacerId[], worlds: WorldId[], rng: () => number, special = false): string {
  const since = collected.length - 1 - collected.findLastIndex(isGold)
  if (special || since >= SPECIAL_EVERY - 1) return nextSpecial(collected, racers)
  const all = worlds.flatMap(stickersOf)
  const missing = all.filter((s) => !collected.includes(s))
  const from = missing.length ? missing : all
  return from[Math.floor(rng() * from.length)]
}
