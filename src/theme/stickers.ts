import type { RacerId, WorldId } from '../db/types'
import { LEVELS, PAINT, PAINTS, type Level, type Look } from './paint'
import { RACERS, racersIn, WORLDS } from './worlds'

/** Which sticker comes next (spec §12). A sticker is an emoji, or a racer in a color or as a special one: 'art:space-blue', 'art:space-silver'. */

const drawn = (racer: RacerId, look: Look) => `art:${racer}-${look}`

/** The ordinary stickers of a world. */
export const stickersOf = (world: WorldId): string[] => [
  ...racersIn([world]).flatMap((racer) => PAINTS.map((paint) => drawn(racer, paint))),
  ...WORLDS[world].stickers,
]

const levelOf = (look: string): Level | undefined => LEVELS.find((level) => level === look)

/** The racer on a drawn sticker, or undefined for an emoji. A special one has a level. */
export function drawingOf(sticker: string): { racer: RacerId; look: Look; level?: Level } | undefined {
  const [racer, look] = sticker.startsWith('art:') ? sticker.slice(4).split('-') : []
  return racer in RACERS && (look in PAINT || levelOf(look)) ? { racer: racer as RacerId, look: look as Look, level: levelOf(look) } : undefined
}

/** Every fifth sticker is a special one, whatever it was given for. No luck: a child can see it coming. */
export const SPECIAL_EVERY = 5

/** The stickers since the last special one, oldest first, and at most as many as are needed. */
export function towardsSpecial(collected: string[]): string[] {
  const last = collected.findLastIndex((s) => drawingOf(s)?.level)
  return collected.slice(last + 1).slice(1 - SPECIAL_EVERY)
}

/**
 * The next special sticker: the first racer in all the versions, each cooler than the
 * one before, and then the next racer. After all of them it starts again.
 */
export function nextSpecial(collected: string[], racers: RacerId[]): string {
  const all = racers.flatMap((racer) => LEVELS.map((level) => drawn(racer, level)))
  const counts = all.map((special) => collected.filter((s) => s === special).length)
  return all[counts.indexOf(Math.min(...counts))]
}

/** `racers`: the child's own ones first. `collected`: oldest first. */
export function nextSticker(collected: string[], racers: RacerId[], worlds: WorldId[], rng: () => number): string {
  if (towardsSpecial(collected).length === SPECIAL_EVERY - 1) return nextSpecial(collected, racers)
  const all = worlds.flatMap(stickersOf)
  const missing = all.filter((s) => !collected.includes(s))
  const from = missing.length ? missing : all
  return from[Math.floor(rng() * from.length)]
}
