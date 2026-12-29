import { encodeWav } from '../audio/wav'
import type { SoundName } from '../game/run'

/** The app's sounds, made in code: no audio files (spec §4.3). Kept softer than the recordings. */

const RATE = 24000
const TAU = 2 * Math.PI

type Voice = (t: number) => number

const decay = (t: number, seconds: number) => (t < 0 ? 0 : Math.min(1, t / 0.008) * Math.exp((-4 * t) / seconds))

/** A soft bell-like note that starts at `at` seconds. */
const note =
  (freq: number, at: number, seconds: number, level = 0.3): Voice =>
  (t) => {
    const u = t - at
    return u < 0
      ? 0
      : level * decay(u, seconds) * (Math.sin(TAU * freq * u) + 0.35 * Math.sin(TAU * freq * 2 * u) + 0.12 * Math.sin(TAU * freq * 3 * u))
  }

/** A tone that slides between two pitches. */
const slide =
  (from: number, to: number, at: number, seconds: number, level: number): Voice =>
  (t) => {
    const u = t - at
    if (u < 0 || u > seconds) return 0
    const phase = TAU * (from * u + ((to - from) * u * u) / (2 * seconds))
    return level * Math.sin(phase) * Math.sin((Math.PI * u) / seconds)
  }

/** Noise shaped by `shape`, with the highs taken off: more so for a small `cutoff`. */
function noise(cutoff: number, shape: (t: number) => number): Voice {
  let seed = 11
  let held = 0
  return (t) => {
    seed = (seed * 16807) % 2147483647
    held += cutoff * (seed / 1073741823.5 - 1 - held)
    return held * shape(t)
  }
}

const SOUNDS: Record<SoundName, { seconds: number; voices: () => Voice[] }> = {
  chime: { seconds: 0.55, voices: () => [note(784, 0, 0.35), note(1175, 0.1, 0.45)] },
  /** Two low, quiet notes going down a little: not this one. */
  oops: { seconds: 0.4, voices: () => [note(262, 0, 0.22, 0.24), note(220, 0.13, 0.3, 0.24)] },
  pop: { seconds: 0.12, voices: () => [slide(420, 900, 0, 0.11, 0.4)] },
  /** Two things that snap together. */
  click: {
    seconds: 0.14,
    voices: () => [noise(0.8, (t) => 0.9 * Math.exp(-t * 260)), slide(1250, 900, 0.004, 0.03, 0.4), slide(330, 200, 0.018, 0.09, 0.45)],
  },
  tick: { seconds: 0.12, voices: () => [note(660, 0, 0.1, 0.22)] },
  whoosh: { seconds: 0.4, voices: () => [noise(0.25, (t) => 0.9 * Math.sin((Math.PI * t) / 0.4) ** 2)] },
  fanfare: {
    seconds: 1.7,
    voices: () => [
      note(523, 0, 0.4, 0.24),
      note(659, 0.13, 0.4, 0.24),
      note(784, 0.26, 0.4, 0.24),
      note(1047, 0.42, 1.1, 0.28),
      note(1319, 0.42, 1.1, 0.14),
      note(1568, 0.62, 0.7, 0.1),
      note(2093, 0.78, 0.7, 0.08),
    ],
  },
}

export function renderSound(name: SoundName): Float32Array {
  const { seconds, voices } = SOUNDS[name]
  const parts = voices()
  const out = new Float32Array(Math.round(seconds * RATE))
  const fade = 0.02 * RATE
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE
    const sum = parts.reduce((s, v) => s + v(t), 0)
    out[i] = Math.tanh(sum) * 0.8 * Math.min(1, (out.length - 1 - i) / fade)
  }
  return out
}

const cache = new Map<SoundName, Blob>()

export function sound(name: SoundName): Blob {
  let clip = cache.get(name)
  if (!clip) cache.set(name, (clip = encodeWav(renderSound(name), RATE)))
  return clip
}
