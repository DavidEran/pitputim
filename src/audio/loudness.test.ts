import { expect, test } from 'vitest'
import { normalizeSpeech, TARGET_DB } from './loudness'

const RATE = 24000
const db = (x: number) => 20 * Math.log10(x)
const amp = (d: number) => 10 ** (d / 20)

/** Syllable-like bursts at the given RMS level, `ms` long. */
function speech(ms: number, rmsDb: number): Float32Array {
  const out = new Float32Array((ms / 1000) * RATE)
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE
    const syllable = 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * t * 4))
    out[i] = syllable * (Math.sin(2 * Math.PI * 180 * t) + 0.5 * Math.sin(2 * Math.PI * 900 * t))
  }
  return scale(out, rmsDb)
}
function rms(samples: Float32Array): number {
  return Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length)
}
function scale(samples: Float32Array, rmsDb: number): Float32Array {
  const k = amp(rmsDb) / rms(samples)
  return samples.map((v) => v * k)
}
function noise(ms: number, rmsDb: number): Float32Array {
  let seed = 7
  const out = new Float32Array((ms / 1000) * RATE)
  for (let i = 0; i < out.length; i++) {
    seed = (seed * 16807) % 2147483647
    out[i] = seed / 1073741823.5 - 1
  }
  return scale(out, rmsDb)
}
function click(): Float32Array {
  return noise(12, -3).map((v) => Math.max(-1, Math.min(1, v * 1.4)))
}
function join(...parts: Float32Array[]): Float32Array {
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}
/** A tap as a microphone hears it: a full-scale click that rings for a while. */
function tap(): Float32Array {
  const ring = noise(160, -4)
  return ring.map((v, i) => Math.max(-1, Math.min(1, v * 1.6)) * Math.exp(-i / (0.018 * RATE)))
}
const peak = (samples: Float32Array) => samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
const ms = (samples: Float32Array) => (samples.length / RATE) * 1000

test('quiet speech behind a full-scale click comes out at the target level', () => {
  const raw = join(noise(200, -65), click(), noise(400, -65), speech(700, -38), noise(500, -65), click(), noise(100, -65))
  expect(db(peak(raw))).toBeGreaterThan(-1)
  const r = normalizeSpeech(raw, RATE)
  expect(r.speechDb).toBeGreaterThan(-41)
  expect(r.speechDb).toBeLessThan(-34)
  expect(r.gainDb).toBeGreaterThan(18)
  const middle = r.samples.slice(r.samples.length / 4, (r.samples.length * 3) / 4)
  expect(Math.abs(db(rms(middle)) - TARGET_DB)).toBeLessThan(4)
})

test('clicks and silence around the word are trimmed, with a little room left', () => {
  const raw = join(noise(200, -65), click(), noise(400, -65), speech(700, -38), noise(500, -65), click(), noise(100, -65))
  const r = normalizeSpeech(raw, RATE)
  expect(ms(r.samples)).toBeGreaterThan(700)
  expect(ms(r.samples)).toBeLessThan(1150)
})

test('a tap that rings is still not speech', () => {
  const raw = join(noise(150, -65), tap(), noise(300, -65), speech(700, -38), noise(300, -65), tap(), noise(200, -65))
  const r = normalizeSpeech(raw, RATE)
  expect(r.speechDb).toBeGreaterThan(-41)
  expect(r.speechDb).toBeLessThan(-34)
  expect(ms(r.samples)).toBeLessThan(1150)
})

test('a tap on top of the word does not lower the boost', () => {
  const word = speech(900, -38)
  tap().forEach((v, i) => (word[i + 6000] += v))
  const r = normalizeSpeech(join(noise(300, -65), word, noise(300, -65)), RATE)
  expect(r.speechDb).toBeLessThan(-34)
  expect(peak(r.samples)).toBeLessThanOrEqual(amp(-1) + 1e-4)
})

test('the result never clips', () => {
  const spiky = speech(800, -30)
  for (let i = 3000; i < spiky.length; i += 2400) spiky[i] = 1
  const r = normalizeSpeech(join(noise(200, -65), spiky, noise(200, -65)), RATE)
  expect(peak(r.samples)).toBeLessThanOrEqual(amp(-1) + 1e-4)
})

test('silence is not turned into noise', () => {
  const r = normalizeSpeech(noise(1500, -65), RATE)
  expect(r.speechDb).toBeNull()
  expect(r.gainDb).toBe(0)
  expect(db(rms(r.samples))).toBeLessThan(-60)
})

test('a recording that is already loud hardly changes', () => {
  const r = normalizeSpeech(join(noise(200, -60), speech(800, TARGET_DB), noise(300, -60)), RATE)
  expect(Math.abs(r.gainDb)).toBeLessThan(3)
})

test('the boost is capped, so a whisper from across the room is not all hiss', () => {
  const r = normalizeSpeech(join(noise(200, -80), speech(800, -58), noise(300, -80)), RATE)
  expect(r.gainDb).toBeLessThanOrEqual(30)
})

test('a pause inside a phrase stays', () => {
  const raw = join(noise(300, -65), speech(500, -35), noise(600, -65), speech(500, -35), noise(300, -65))
  expect(ms(normalizeSpeech(raw, RATE).samples)).toBeGreaterThan(1600)
})

/** The release of a final t or k: a short soft burst after a moment of closed-mouth silence. */
const stopConsonant = () => join(noise(100, -65), noise(40, -44), noise(20, -56))

test('a word that ends in a stop consonant keeps its ending', () => {
  const word = join(speech(600, -38), stopConsonant())
  const r = normalizeSpeech(join(noise(300, -65), word, noise(600, -65)), RATE)
  // 100 ms before the word, the whole word, and at least 200 ms after the burst.
  expect(ms(r.samples)).toBeGreaterThan(100 + 760 + 200)
})

test('a tap just after the word is cut, but not the word', () => {
  const r = normalizeSpeech(join(noise(300, -65), speech(700, -38), noise(160, -65), tap(), noise(400, -65)), RATE)
  expect(ms(r.samples)).toBeGreaterThan(100 + 700 + 100)
  expect(ms(r.samples)).toBeLessThan(100 + 700 + 200)
})

test('a short first syllable stays with its word', () => {
  // "tsoḥek" said quickly: 60 ms of "tso", a moment of closed mouth, and then "ḥek".
  const word = join(speech(60, -40), noise(40, -65), speech(350, -36))
  const r = normalizeSpeech(join(noise(400, -65), word, noise(400, -65)), RATE)
  // 100 ms before the word, the whole word, and 300 ms after it.
  expect(ms(r.samples)).toBeGreaterThan(100 + 450 + 250)
})

test('the burst of a first t or k stays with its word', () => {
  const raw = join(noise(400, -65), noise(30, -46), noise(60, -65), speech(500, -36), noise(400, -65))
  expect(ms(normalizeSpeech(raw, RATE).samples)).toBeGreaterThan(100 + 590 + 250)
})

test('a tap just before the word is cut, but not the word', () => {
  const r = normalizeSpeech(join(noise(300, -65), tap(), noise(100, -65), speech(700, -38), noise(400, -65)), RATE)
  expect(ms(r.samples)).toBeGreaterThan(700 + 300)
  expect(ms(r.samples)).toBeLessThan(100 + 700 + 340)
  expect(peak(r.samples.slice(0, RATE * 0.05))).toBeLessThan(0.2)
})

test('a recording that starts in the middle of the word is noticed', () => {
  expect(normalizeSpeech(join(speech(500, -36), noise(400, -65)), RATE).cutStart).toBe(true)
  expect(normalizeSpeech(join(noise(200, -65), speech(500, -36), noise(400, -65)), RATE).cutStart).toBe(false)
  expect(normalizeSpeech(join(tap(), noise(200, -65), speech(500, -36), noise(400, -65)), RATE).cutStart).toBe(false)
})

test('empty input is safe', () => {
  expect(normalizeSpeech(new Float32Array(0), RATE).samples).toHaveLength(0)
})
