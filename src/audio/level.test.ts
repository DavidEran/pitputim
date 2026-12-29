import { expect, test } from 'vitest'
import { peakDb } from './level'

test('a full-scale sample is 0 dB', () => {
  expect(peakDb([new Float32Array([0, 1, -0.5])])).toBe(0)
})

test('half scale is about -6 dB, and negative samples count', () => {
  expect(peakDb([new Float32Array([0.1, -0.5, 0.2])])).toBeCloseTo(-6.02, 2)
})

test('the loudest channel wins', () => {
  expect(peakDb([new Float32Array([0.25]), new Float32Array([0.5])])).toBeCloseTo(-6.02, 2)
})

test('silence is -Infinity', () => {
  expect(peakDb([new Float32Array(100)])).toBe(-Infinity)
  expect(peakDb([])).toBe(-Infinity)
})
