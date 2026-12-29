import { expect, test } from 'vitest'
import type { SoundName } from '../game/run'
import { renderSound } from './sounds'

const NAMES: SoundName[] = ['chime', 'pop', 'whoosh', 'truck', 'drive', 'fanfare', 'tick']

test.each(NAMES)('%s can be heard, does not clip, and ends quietly', (name) => {
  const samples = renderSound(name)
  const peak = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
  expect(peak).toBeGreaterThan(0.08)
  expect(peak).toBeLessThan(0.9)
  expect(Math.abs(samples[samples.length - 1])).toBeLessThan(0.01)
})
