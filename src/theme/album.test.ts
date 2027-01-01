import { expect, test } from 'vitest'
import { WORLD_IDS, type PlaceId, type StickerAward, type WorldId } from '../db/types'
import { arrange, inside, isFull, nextPlaces, onPage, waiting } from './album'
import { homesOf, PAGE_STICKERS, PLACES } from './places'
import { sizeOf } from './stickers'

function dice(seed = 7) {
  let n = seed
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}

const award = (i: number, sticker = 'art:vehicles-green', more: Partial<StickerAward> = {}): StickerAward => ({ id: `s${i}`, childId: 'c', sticker, reason: 'parent', ts: i, ...more })
const awards = (n: number, stickers = ['art:vehicles-green', '🚒', 'art:helicopter-blue', '🚲', 'art:fire-gold']) => Array.from({ length: n }, (_, i) => award(i, stickers[i % stickers.length]))

test('new stickers wait, the newest first, until they are stuck', () => {
  const [a, b, c] = awards(3)
  const stickers = [a, { ...b, at: { page: 0, x: 0.5, y: 0.5 } }, c]
  expect(waiting(stickers).map((s) => s.id)).toEqual(['s2', 's0'])
  expect(onPage(stickers, 0).map((s) => s.id)).toEqual(['s1'])
  expect(onPage(stickers, 1)).toEqual([])
})

test('what stands lower is in front, whatever its size', () => {
  const at = (y: number) => ({ page: 0, x: 0.5, y })
  // The cat's middle is lower, but the bus reaches further down.
  const cat = award(1, 'pic:cat', { at: at(0.52) })
  const bus = award(2, 'pic:bus', { at: at(0.5) })
  expect(onPage([bus, cat], 0).map((s) => s.sticker)).toEqual(['pic:cat', 'pic:bus'])
})

test('a page is full with twelve, and what waits does not count', () => {
  const stuck = awards(PAGE_STICKERS).map((s) => ({ ...s, at: { page: 1, x: 0.5, y: 0.5 } }))
  expect(isFull(stuck, 1)).toBe(true)
  expect(isFull(stuck, 0)).toBe(false)
  expect(isFull([...stuck.slice(1), award(99)], 1)).toBe(false)
})

test('a sticker stays on the page as a whole', () => {
  for (const sticker of ['art:plane-blue', 'pic:elephant', '🚒']) {
    const { w, h } = sizeOf(sticker)
    for (const [x, y] of [[-1, -1], [2, 2], [0, 0.5], [0.5, 1]]) {
      const spot = inside(sticker, { page: 3, x, y })
      expect(spot.page).toBe(3)
      expect(spot.x - w / 2).toBeGreaterThanOrEqual(-1e-9)
      expect(spot.x + w / 2).toBeLessThanOrEqual(1 + 1e-9)
      expect(spot.y - h / 2).toBeGreaterThanOrEqual(-1e-9)
      expect(spot.y + h / 2).toBeLessThanOrEqual(1 + 1e-9)
    }
    expect(inside(sticker, { page: 0, x: 0.5, y: 0.5 })).toEqual({ page: 0, x: 0.5, y: 0.5 })
  }
})

// ---------- Where to go next ----------

test('there are three other places, and one of them is from what the child likes', () => {
  for (let seed = 1; seed < 40; seed++) {
    const options = nextPlaces(['city'], ['vehicles'], dice(seed))
    expect(new Set(options).size).toBe(3)
    expect(options).not.toContain('city')
    expect(options.filter((id) => id === 'build')).toHaveLength(1)
  }
})

test('new places come first, whatever the child likes, and never the same one twice in a row', () => {
  for (const worlds of [['vehicles'], ['sea'], [...WORLD_IDS]] as WorldId[][]) {
    const rng = dice(5)
    const album: PlaceId[] = [homesOf(worlds)[0].id]
    for (let i = 0; i < 40; i++) {
      const options = nextPlaces(album, worlds, rng)
      const fewest = Math.min(...PLACES.filter((p) => p.id !== album.at(-1)).map((p) => album.filter((id) => id === p.id).length))
      const fresh = PLACES.filter((p) => p.id !== album.at(-1) && album.filter((id) => id === p.id).length === fewest)
      expect(options).toHaveLength(3)
      expect(options).not.toContain(album.at(-1))
      expect(options.filter((id) => fresh.some((p) => p.id === id))).toHaveLength(Math.min(3, fresh.length))
      album.push(options[0])
    }
  }
})

// ---------- What was collected before there were pages ----------

test('a new child starts with an empty page from what they like', () => {
  expect(arrange([], ['space'])).toEqual({ album: ['space'], stickers: [] })
  expect(arrange([], ['sea', 'vehicles']).album).toEqual(['sea'])
})

test('stickers from before get pages by themselves, in order, and none is lost', () => {
  const before = awards(31)
  const { album, stickers } = arrange(before, ['vehicles'])
  expect(album.slice(0, 2)).toEqual(['city', 'build'])
  expect(album).toHaveLength(3)
  expect(stickers.map(({ at: _, ...s }) => s)).toEqual(before)
  expect([0, 1, 2].map((page) => onPage(stickers, page).length)).toEqual([12, 12, 7])
  expect(waiting(stickers)).toEqual([])
})

test('exactly full pages leave the choice of the next one to the child', () => {
  const { album, stickers } = arrange(awards(24), ['vehicles'])
  expect(album).toHaveLength(2)
  expect(isFull(stickers, 1)).toBe(true)
})

test('on such a page a helicopter is in the air, a truck stands on the ground, and nothing hides another one', () => {
  const { stickers } = arrange(awards(12), ['vehicles'])
  for (const { sticker, at } of stickers) {
    if (sticker.includes('helicopter')) expect(at!.y).toBeLessThan(0.35)
    else expect(at!.y).toBeGreaterThan(0.5)
  }
  for (const a of stickers) for (const b of stickers) if (a.id < b.id) expect(Math.hypot(a.at!.x - b.at!.x, (a.at!.y - b.at!.y) / 1.6)).toBeGreaterThan(0.07)
})

test('very many stickers fill the places again and again', () => {
  const { album, stickers } = arrange(awards(12 * 20), ['animals'])
  expect(album).toHaveLength(20)
  expect(album[14]).toBe(album[0])
  expect(stickers.every((s) => s.at!.x > 0 && s.at!.x < 1 && s.at!.y > 0 && s.at!.y < 1)).toBe(true)
})
