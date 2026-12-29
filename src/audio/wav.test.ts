import { expect, test } from 'vitest'
import { encodeWav } from './wav'

test('encodes 16-bit mono WAV with a correct header', async () => {
  const blob = encodeWav(new Float32Array([0, 1, -1, 2]), 24000)
  expect(blob.type).toBe('audio/wav')
  const view = new DataView(await blob.arrayBuffer())
  const text = (at: number) => String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(at + i)))
  expect([text(0), text(8), text(12), text(36)]).toEqual(['RIFF', 'WAVE', 'fmt ', 'data'])
  expect(view.byteLength).toBe(44 + 8)
  expect(view.getUint32(4, true)).toBe(36 + 8)
  expect(view.getUint16(22, true)).toBe(1)
  expect(view.getUint32(24, true)).toBe(24000)
  expect(view.getUint32(28, true)).toBe(48000)
  expect(view.getUint32(40, true)).toBe(8)
  // Out-of-range samples are clamped, not wrapped around.
  expect([44, 46, 48, 50].map((at) => view.getInt16(at, true))).toEqual([0, 32767, -32767, 32767])
})
