import { expect, test } from 'vitest'
import { makePayload, sha256Hex } from './payload'

test('makePayload gives the same bytes for the same seed', () => {
  expect(makePayload(1000, 7)).toEqual(makePayload(1000, 7))
})

test('makePayload gives other bytes for another seed', () => {
  expect(makePayload(1000, 7)).not.toEqual(makePayload(1000, 8))
})

test('makePayload has the exact length', () => {
  expect(makePayload(0, 1)).toHaveLength(0)
  expect(makePayload(1, 1)).toHaveLength(1)
  expect(makePayload(1_000_003, 1)).toHaveLength(1_000_003)
})

test('sha256Hex matches the standard test vector', async () => {
  expect(await sha256Hex(new TextEncoder().encode('abc'))).toBe(
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  )
})
