import { expect, test } from 'vitest'
import { fitWithin } from './image'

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
