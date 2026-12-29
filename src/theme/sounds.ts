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

/** A friendly two-note truck horn. */
const honk =
  (at: number, seconds: number, level: number): Voice =>
  (t) => {
    const u = t - at
    if (u < 0 || u > seconds) return 0
    const envelope = Math.min(1, u / 0.015, (seconds - u) / 0.04)
    const reed = (f: number) => Math.tanh(1.6 * Math.sin(TAU * f * u))
    return level * envelope * (reed(392) + reed(494)) * 0.5
  }

const bump = (t: number, at: number, seconds: number) => (t < at ? 0 : Math.exp((-5 * (t - at)) / seconds))

const SOUNDS: Record<SoundName, { seconds: number; voices: () => Voice[] }> = {
  chime: { seconds: 0.55, voices: () => [note(784, 0, 0.35), note(1175, 0.1, 0.45)] },
  pop: { seconds: 0.12, voices: () => [slide(420, 900, 0, 0.11, 0.4)] },
  tick: { seconds: 0.12, voices: () => [note(660, 0, 0.1, 0.22)] },
  whoosh: { seconds: 0.4, voices: () => [noise(0.25, (t) => 0.9 * Math.sin((Math.PI * t) / 0.4) ** 2)] },
  drive: {
    seconds: 0.8,
    voices: () => [
      slide(70, 120, 0, 0.8, 0.35),
      noise(0.08, (t) => 1.3 * (0.6 + 0.4 * Math.sin(TAU * 22 * t)) * Math.sin((Math.PI * t) / 0.8)),
    ],
  },
  truck: {
    seconds: 1.6,
    voices: () => [
      // The card lands, the lid shuts, and the truck honks and drives off.
      slide(170, 60, 0.42, 0.3, 0.6),
      noise(0.5, (t) => 0.6 * bump(t, 0.44, 0.18)),
      note(523, 0.7, 0.18, 0.12),
      honk(0.86, 0.14, 0.26),
      honk(1.06, 0.26, 0.26),
      noise(0.07, (t) => (t < 0.9 ? 0 : 1.2 * Math.sin((Math.PI * (t - 0.9)) / 0.7))),
    ],
  },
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
