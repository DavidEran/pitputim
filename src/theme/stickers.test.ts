import { describe, expect, test } from 'vitest'
import { LEVELS, PAINTS } from './paint'
import { drawingOf, nextSpecial, nextSticker, stickersOf, towardsSpecial } from './stickers'

const first = () => 0
const special = (racer: string, count: number = LEVELS.length) => LEVELS.slice(0, count).map((level) => `art:${racer}-${level}`)

test('a drawn sticker names its racer and its look, and an emoji has no drawing', () => {
  // As version 1.4 stored it: the truck has the name of its world.
  expect(drawingOf('art:vehicles-green')).toEqual({ racer: 'vehicles', look: 'green', level: undefined })
  expect(drawingOf('art:helicopter-glow')).toEqual({ racer: 'helicopter', look: 'glow', level: 'glow' })
  expect(drawingOf('🚒')).toBeUndefined()
  expect(drawingOf('art:tank-green')).toBeUndefined()
  expect(drawingOf('art:vehicles-mud')).toBeUndefined()
})

test('a world has every one of its racers in every color, and none of the special ones', () => {
  const all = stickersOf('vehicles')
  for (const racer of ['vehicles', 'fire', 'helicopter', 'plane', 'tractor']) {
    expect(all.filter((s) => s.startsWith(`art:${racer}-`))).toHaveLength(PAINTS.length)
  }
  expect(all.some((s) => drawingOf(s)?.level)).toBe(false)
  expect(new Set(all).size).toBe(all.length)
})

describe('every fifth sticker is a special one', () => {
  test('from the first sticker on', () => {
    const got: string[] = []
    for (let i = 0; i < 26; i++) got.push(nextSticker(got, ['vehicles', 'fire'], ['vehicles'], first))
    expect(got.flatMap((s, i) => (drawingOf(s)?.level ? [i + 1] : []))).toEqual([5, 10, 15, 20, 25])
    expect(got.filter((s) => drawingOf(s)?.level)).toEqual(special('vehicles'))
    // The ordinary ones don't come twice as long as there are others.
    const ordinary = got.filter((s) => !drawingOf(s)?.level)
    expect(new Set(ordinary).size).toBe(ordinary.length)
  })

  test('whoever collected more before there were special ones gets one at once, and only one', () => {
    const before = ['🚒', '🚜', '🚁', '🚑', '🚲', '🚂', '⛵']
    expect(towardsSpecial(before)).toHaveLength(4)
    const next = nextSticker(before, ['vehicles'], ['vehicles'], first)
    expect(next).toBe('art:vehicles-silver')
    expect(towardsSpecial([...before, next])).toEqual([])
    expect(towardsSpecial([...before, next, '🚗'])).toEqual(['🚗'])
  })
})

describe('the next special sticker', () => {
  test('is one level up, and after all of them it is the next racer', () => {
    expect(nextSpecial([], ['fire', 'plane'])).toBe('art:fire-silver')
    expect(nextSpecial(special('fire', 2), ['fire', 'plane'])).toBe('art:fire-rainbow')
    expect(nextSpecial(special('fire'), ['fire', 'plane'])).toBe('art:plane-silver')
  })

  test('goes to another favorite at once, and back to what was left', () => {
    expect(nextSpecial(special('fire', 2), ['plane', 'fire'])).toBe('art:plane-silver')
    expect(nextSpecial([...special('fire', 2), ...special('plane')], ['plane', 'fire'])).toBe('art:fire-rainbow')
  })

  test('starts again after all of them', () => {
    const all = [...special('fire'), ...special('plane')]
    expect(nextSpecial(all, ['fire', 'plane'])).toBe('art:fire-silver')
    expect(nextSpecial([...all, 'art:fire-silver'], ['fire', 'plane'])).toBe('art:fire-flames')
  })
})
