import { expect, test } from 'vitest'
import { dragCrop, fitWithin } from './image'

test('a landscape photo shrinks to 1024 wide', () => {
  expect(fitWithin(4032, 3024, 1024)).toEqual({ width: 1024, height: 768 })
})

test('a portrait photo shrinks to 1024 tall', () => {
  expect(fitWithin(3024, 4032, 1024)).toEqual({ width: 768, height: 1024 })
})

test('a small photo keeps its size', () => {
  expect(fitWithin(800, 600, 1024)).toEqual({ width: 800, height: 600 })
})

test('a very thin image keeps at least one pixel', () => {
  expect(fitWithin(5000, 2, 1024)).toEqual({ width: 1024, height: 1 })
})

test('a corner moves two sides of the crop, and stays inside the photo', () => {
  const crop = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }
  const nw = dragCrop(crop, 'nw', 0.2, 0.1)
  expect(nw.x).toBeCloseTo(0.3)
  expect(nw.y).toBeCloseTo(0.2)
  expect(nw.x + nw.w).toBeCloseTo(0.9)
  expect(nw.y + nw.h).toBeCloseTo(0.9)
  const se = dragCrop(crop, 'se', 5, 5)
  expect(se.x + se.w).toBe(1)
  expect(se.y + se.h).toBe(1)
  expect(dragCrop(crop, 'ne', -5, 5).w).toBeGreaterThan(0.1)
})

test('the whole frame moves without changing size', () => {
  const crop = { x: 0.1, y: 0.1, w: 0.5, h: 0.5 }
  expect(dragCrop(crop, 'all', 9, -9)).toEqual({ x: 0.5, y: 0, w: 0.5, h: 0.5 })
})
