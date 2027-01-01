import { existsSync, readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import { PLACE_IDS, WORLD_IDS, type PlaceId, type RacerId, type WorldId } from '../db/types'
import { homesOf, PAGE_STICKERS, PLACES, placeOf } from './places'
import { drawingOf, isSpecial, nextSticker, pictureOf, sizeOf, widthOf, type Collection } from './stickers'
import { RACERS, racersIn } from './worlds'

const gold = (s: string) => drawingOf(s)?.look === 'gold'
/** A repeatable Math.random. */
function dice(seed = 7) {
  let n = seed
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}

/** Gives `count` stickers, one after the other. Every one of them waits, unless `stuck` puts it on the page. */
function give(count: number, { album = ['city'], worlds = ['vehicles'], racers = ['plane', 'vehicles', 'fire'], stuck = false, rng = dice() }: { album?: PlaceId[]; worlds?: WorldId[]; racers?: RacerId[]; stuck?: boolean; rng?: () => number } = {}) {
  const stickers: Collection['stickers'] = []
  for (let i = 0; i < count; i++) {
    const sticker = nextSticker({ stickers, album, worlds, racers }, rng)
    stickers.push({ sticker, ...(stuck && { at: { page: album.length - 1, x: 0.5, y: 0.5 } }) })
  }
  return stickers.map((s) => s.sticker)
}

test('a drawn sticker names its racer and its color, and a picture and an emoji have no drawing', () => {
  // As version 1.4 stored it: the truck has the name of its world.
  expect(drawingOf('art:vehicles-green')).toEqual({ racer: 'vehicles', look: 'green' })
  expect(drawingOf('art:helicopter-gold')).toEqual({ racer: 'helicopter', look: 'gold' })
  for (const other of ['🚒', 'pic:bus', 'art:tank-green', 'art:vehicles-mud']) expect(drawingOf(other)).toBeUndefined()
  expect(pictureOf('pic:bus')).toBe('bus')
  for (const other of ['🚒', 'art:vehicles-green']) expect(pictureOf(other)).toBeUndefined()
})

test('every fifth sticker is a special one, with the next racer', () => {
  const got = give(26)
  expect(got.flatMap((s, i) => (gold(s) ? [i + 1] : []))).toEqual([5, 10, 15, 20, 25])
  expect(got.filter(gold)).toEqual(['plane', 'vehicles', 'fire', 'plane', 'vehicles'].map((racer) => `art:${racer}-gold`))
})

test('a page has no ordinary sticker twice, and every one of them belongs there', () => {
  for (const { id, stickers, racers } of PLACES) {
    const got = give(PAGE_STICKERS, { album: [id], stuck: true, rng: dice(id.length + 3) }).filter((s) => !gold(s))
    expect(new Set(got).size, id).toBe(got.length)
    for (const s of got) {
      const racer = drawingOf(s)?.racer
      expect(racer ? (racers.length ? racers : ['plane', 'vehicles', 'fire']).includes(racer) : stickers.includes(pictureOf(s)!), `${id}: ${s}`).toBe(true)
    }
  }
})

test('after two pictures comes a racer, and after a racer two pictures again', () => {
  const kinds = give(12, { stuck: true }).map((s) => (gold(s) ? 'gold' : pictureOf(s) ? 'picture' : 'racer'))
  expect(kinds).toEqual(['picture', 'picture', 'racer', 'picture', 'gold', 'picture', 'picture', 'racer', 'picture', 'gold', 'picture', 'picture'])
})

test('with more stickers than the page takes, they come from what the child likes', () => {
  const got = give(40, { album: ['castle'], worlds: ['sea'], racers: ['sea'] })
  const sea = placeOf('sea').stickers
  expect(got.slice(0, PAGE_STICKERS).some((s) => sea.includes(pictureOf(s) ?? ''))).toBe(false)
  for (const s of got.slice(PAGE_STICKERS).filter((s) => pictureOf(s))) expect(sea).toContain(pictureOf(s))
})

test('whoever collected more before there were special ones gets one at once, and only one', () => {
  const stickers = ['🚒', '🚜', '🚁', '🚑', '🚲', '🚂', '⛵'].map((sticker) => ({ sticker }))
  const kit = { album: ['city' as const], worlds: ['vehicles' as const], racers: ['vehicles' as const] }
  const next = nextSticker({ stickers, ...kit }, dice())
  expect(next).toBe('art:vehicles-gold')
  expect(gold(nextSticker({ stickers: [...stickers, { sticker: next }], ...kit }, dice()))).toBe(false)
})

test('a completed set brings a special one, and the one from before 1.5 counts as special too', () => {
  expect(nextSticker({ stickers: [{ sticker: '🚒' }], album: ['city'], worlds: ['vehicles'], racers: ['fire'] }, dice(), true)).toBe('art:fire-gold')
  expect(isSpecial({ sticker: 'art:fire-gold', reason: 'parent' })).toBe(true)
  expect(isSpecial({ sticker: '🚒', reason: 'set' })).toBe(true)
  expect(isSpecial({ sticker: 'art:fire-red', reason: 'race' })).toBe(false)
})

test('a cat is smaller than a bus, and a racer is wider than high', () => {
  expect(widthOf('pic:cat')).toBeLessThan(widthOf('pic:bus'))
  const { w, h } = sizeOf('art:vehicles-green')
  expect(w).toBeGreaterThan(0.1)
  expect(h).toBeCloseTo(w)
  expect(sizeOf('🚒').w).toBeGreaterThan(0.05)
})

// ---------- The places ----------

const art = `${import.meta.dirname}/../../art`

test('every place is drawn, has its stickers, and has something to ask', () => {
  expect(PLACES.map((p) => p.id)).toEqual([...PLACE_IDS])
  for (const { id, name, to, stickers, racers, floor, ask } of PLACES) {
    expect(existsSync(`${art}/places/${id}.svg`), id).toBe(true)
    expect(name && to, id).toBeTruthy()
    // More than a page takes, so that the second page of the same place is another one.
    expect(stickers.length, id).toBeGreaterThan(PAGE_STICKERS + 3)
    expect(new Set(stickers).size, id).toBe(stickers.length)
    for (const s of stickers) expect(existsSync(`${art}/stickers/${s}.svg`), s).toBe(true)
    for (const r of racers) expect(RACERS[r], r).toBeDefined()
    expect(floor).toEqual([...floor].sort())
    expect(floor.every((y) => y > 0.4 && y < 1), id).toBe(true)
    expect(ask).toHaveLength(3)
    expect(ask.every((q) => q.endsWith('?')), id).toBe(true)
  }
})

test('every world has a place to start in, and no picture is left over', () => {
  for (const world of WORLD_IDS) {
    expect(homesOf([world]).length, world).toBeGreaterThan(0)
    expect(racersIn([world]).length, world).toBeGreaterThan(0)
  }
  const used = new Set(PLACES.flatMap((p) => p.stickers))
  expect(readdirSync(`${art}/stickers`).filter((f) => !used.has(f.replace('.svg', '')))).toEqual([])
  expect(readdirSync(`${art}/places`).filter((f) => !(PLACE_IDS as readonly string[]).includes(f.replace('.svg', '')))).toEqual([])
})
