import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createLongPress } from './longPress'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test('fires once after holding 2000 ms', () => {
  const onFire = vi.fn()
  const press = createLongPress(2000, onFire)
  press.down()
  vi.advanceTimersByTime(1999)
  expect(onFire).toHaveBeenCalledTimes(0)
  vi.advanceTimersByTime(1)
  expect(onFire).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(5000)
  expect(onFire).toHaveBeenCalledTimes(1)
})

test('releasing early cancels', () => {
  const onFire = vi.fn()
  const press = createLongPress(2000, onFire)
  press.down()
  vi.advanceTimersByTime(1500)
  press.up()
  vi.advanceTimersByTime(1000)
  expect(onFire).toHaveBeenCalledTimes(0)
})

test('cancel (pointer leaves) cancels', () => {
  const onFire = vi.fn()
  const press = createLongPress(2000, onFire)
  press.down()
  vi.advanceTimersByTime(1500)
  press.cancel()
  vi.advanceTimersByTime(1000)
  expect(onFire).toHaveBeenCalledTimes(0)
})

test('a new press after firing fires again', () => {
  const onFire = vi.fn()
  const press = createLongPress(2000, onFire)
  press.down()
  vi.advanceTimersByTime(2000)
  press.up()
  press.down()
  vi.advanceTimersByTime(2000)
  expect(onFire).toHaveBeenCalledTimes(2)
})
