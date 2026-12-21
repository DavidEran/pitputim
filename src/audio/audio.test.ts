import { expect, test } from 'vitest'
import { shouldUnlock } from './audio'

test('locked at start and after returning from the background', () => {
  expect(shouldUnlock(true, 'running')).toBe(true)
})

test('a running context needs nothing', () => {
  expect(shouldUnlock(false, 'running')).toBe(false)
})

test('a context that never started, or is suspended or interrupted, needs another try', () => {
  for (const state of ['none', 'suspended', 'interrupted']) {
    expect(shouldUnlock(false, state), state).toBe(true)
  }
})
