import { expect, test } from 'vitest'
import { PAINTS } from './paint'
import { drawingOf, isSpecial, nextSticker, stickersOf } from './stickers'

const first = () => 0
const gold = (s: string) => drawingOf(s)?.look === 'gold'

test('a drawn sticker names its racer and its color, and an emoji has no drawing', () => {
  // As version 1.4 stored it: the truck has the name of its world.
  expect(drawingOf('art:vehicles-green')).toEqual({ racer: 'vehicles', look: 'green' })
  expect(drawingOf('art:helicopter-gold')).toEqual({ racer: 'helicopter', look: 'gold' })
  for (const other of ['🚒', 'art:tank-green', 'art:vehicles-mud']) expect(drawingOf(other)).toBeUndefined()
})

test('a world has every one of its racers in every color, and none in gold', () => {
  const all = stickersOf('vehicles')
  for (const racer of ['vehicles', 'fire', 'helicopter', 'plane', 'tractor']) {
    expect(all.filter((s) => s.startsWith(`art:${racer}-`))).toHaveLength(PAINTS.length)
  }
  expect(all.some(gold)).toBe(false)
  expect(new Set(all).size).toBe(all.length)
})

test('every fifth sticker is a special one, with the next racer', () => {
  const got: string[] = []
  for (let i = 0; i < 26; i++) got.push(nextSticker(got, ['plane', 'vehicles', 'fire'], ['vehicles'], first))
  expect(got.flatMap((s, i) => (gold(s) ? [i + 1] : []))).toEqual([5, 10, 15, 20, 25])
  expect(got.filter(gold)).toEqual(['plane', 'vehicles', 'fire', 'plane', 'vehicles'].map((racer) => `art:${racer}-gold`))
  // The ordinary ones don't come twice as long as there are others.
  const ordinary = got.filter((s) => !gold(s))
  expect(new Set(ordinary).size).toBe(ordinary.length)
})

test('whoever collected more before there were special ones gets one at once, and only one', () => {
  const before = ['🚒', '🚜', '🚁', '🚑', '🚲', '🚂', '⛵']
  const next = nextSticker(before, ['vehicles'], ['vehicles'], first)
  expect(next).toBe('art:vehicles-gold')
  expect(gold(nextSticker([...before, next], ['vehicles'], ['vehicles'], first))).toBe(false)
})

test('a completed set brings a special one, and the one from before 1.5 counts as special too', () => {
  expect(nextSticker(['🚒'], ['fire'], ['vehicles'], first, true)).toBe('art:fire-gold')
  expect(isSpecial({ sticker: 'art:fire-gold', reason: 'parent' })).toBe(true)
  expect(isSpecial({ sticker: '🚒', reason: 'set' })).toBe(true)
  expect(isSpecial({ sticker: 'art:fire-red', reason: 'race' })).toBe(false)
})
