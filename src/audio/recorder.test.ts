import { expect, test } from 'vitest'
import { pickRecorderMime } from './recorder'

const only =
  (...types: string[]) =>
  (type: string) =>
    types.includes(type)

test('Safari supports only mp4', () => {
  expect(pickRecorderMime(only('audio/mp4'))).toBe('audio/mp4')
})

test('Chrome supports webm with opus', () => {
  expect(pickRecorderMime(only('audio/webm;codecs=opus', 'audio/webm'))).toBe('audio/webm;codecs=opus')
})

test('mp4 wins when everything is supported', () => {
  expect(pickRecorderMime(() => true)).toBe('audio/mp4')
})

test('nothing supported gives undefined', () => {
  expect(pickRecorderMime(() => false)).toBeUndefined()
})
