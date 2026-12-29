/**
 * Makes a recorded word loud and even (spec §4.1). The iPad's raw recordings had
 * full-scale peaks but were very quiet to the ear, so scaling to the peak can't
 * help: the level of the speech itself is what gets raised.
 */

/** The level speech is brought to, as RMS in dB below full scale. */
export const TARGET_DB = -15
const MAX_GAIN_DB = 30
const MAX_CUT_DB = -6
const CEILING_DB = -1

const WINDOW_MS = 20
/**
 * Speech holds a level: some HOLD_MS of it stay within HOLD_DB of each other. A
 * click or a tap falls faster than that all the way down, however loud it is.
 */
const HOLD_MS = 80
const HOLD_DB = 8
/** Quiet gaps up to this long belong to the word around them. */
const MAX_GAP_MS = 160
const PAD_BEFORE_MS = 100
const PAD_AFTER_MS = 300
/**
 * A burst this soon after the word is its last consonant, and one this soon before
 * it is its first sound, unless it is this much louder: then it is a tap.
 */
const ENDING_GAP_MS = 240
const OPENING_GAP_MS = 160
const TAP_OVER_SPEECH_DB = 8
/** A soft first sound, such as a het, may start this far ahead, only this much over the noise. */
const SOFT_START_MS = 160
const SOFT_START_DB = 4
/** Speech already under way this early in a recording probably started before it. */
const LATE_START_MS = 60
const FADE_MS = 8

export interface NormalizedSpeech {
  samples: Float32Array
  /** The level of the speech before the boost, or null if there was none. */
  speechDb: number | null
  gainDb: number
  /** The recording seems to start in the middle of the word. */
  cutStart: boolean
}

const toDb = (power: number) => 10 * Math.log10(power + 1e-12)
const toAmp = (db: number) => 10 ** (db / 20)
const percentile = (sorted: number[], p: number) => sorted[Math.floor((sorted.length - 1) * p)]

function holdsLevel(run: number[]): boolean {
  const windows = HOLD_MS / WINDOW_MS
  const loudestFirst = [...run].sort((a, b) => b - a)
  return loudestFirst.some((level, i) => level - loudestFirst[i + windows - 1] <= HOLD_DB)
}

const noiseFloor = (levels: number[]) => percentile([...levels].sort((a, b) => a - b), 0.1)

/** Runs of windows with sound, as [first, last] window indexes. */
function soundRuns(levels: number[]): [number, number][] {
  const floor = noiseFloor(levels)
  const threshold = Math.max(-55, Math.min(floor + 10, -30))
  const runs: [number, number][] = []
  levels.forEach((level, i) => {
    if (level <= threshold) return
    const last = runs[runs.length - 1]
    if (last && i === last[1] + 1) last[1] = i
    else runs.push([i, i])
  })
  return runs
}

/** The runs that are speech, with short gaps closed. */
function speechRuns(levels: number[], runs: [number, number][]): [number, number][] {
  // Clicks go before runs are joined, so a click near a word isn't pulled into it.
  const spoken = runs.filter(([a, b]) => holdsLevel(levels.slice(a, b + 1)))
  const joined: [number, number][] = []
  for (const [a, b] of spoken) {
    const last = joined[joined.length - 1]
    if (last && (a - last[1] - 1) * WINDOW_MS <= MAX_GAP_MS) last[1] = b
    else joined.push([a, b]) // A copy, so joining doesn't change the runs themselves.
  }
  return joined
}

/**
 * The level of the louder part of the speech. A percentile and not a mean, so a
 * tap on top of the word, far louder than the voice, can't pull it up.
 */
function speechLevel(levels: number[], runs: [number, number][]): number {
  const spoken = runs.flatMap(([a, b]) => levels.slice(a, b + 1)).sort((x, y) => x - y)
  return percentile(spoken, 0.65)
}

/**
 * Where the word really ends, and where a tap after it starts. A final t or k is
 * a burst too short to count as speech, so it would be cut like a click.
 */
function wordEnd(
  levels: number[],
  runs: [number, number][],
  last: number,
  speechDb: number,
): { end: number; tap: number } {
  let end = last
  for (const [a, b] of runs) {
    if (a <= last) continue
    const peak = Math.max(...levels.slice(a, b + 1))
    if (peak > speechDb + TAP_OVER_SPEECH_DB) return { end, tap: a }
    if ((a - end - 1) * WINDOW_MS <= ENDING_GAP_MS) end = b
  }
  return { end, tap: levels.length }
}

/**
 * Where the word really starts, and where a tap before it ends (-1 if there is none).
 * A short first syllable, or a first t or k, doesn't hold a level long enough to count
 * as speech either: "tsohek" said quickly would come out as "hek".
 */
function wordStart(
  levels: number[],
  runs: [number, number][],
  first: number,
  speechDb: number,
): { start: number; tap: number } {
  let start = first
  for (const [a, b] of [...runs].reverse()) {
    if (b >= first) continue
    const peak = Math.max(...levels.slice(a, b + 1))
    if (peak > speechDb + TAP_OVER_SPEECH_DB) return { start, tap: b }
    if ((start - b - 1) * WINDOW_MS > OPENING_GAP_MS) break
    start = a
  }
  const audible = noiseFloor(levels) + SOFT_START_DB
  const from = Math.max(0, start - SOFT_START_MS / WINDOW_MS)
  const soft = levels.slice(from, start).findIndex((level) => level > audible)
  return { start: soft < 0 ? start : from + soft, tap: -1 }
}

/** Turns the gain down ahead of each peak and back up after it. Never exceeds the ceiling. */
function limit(samples: Float32Array, rate: number): void {
  const ceiling = toAmp(CEILING_DB)
  const attack = 1 / (0.004 * rate)
  const release = 1 / (0.08 * rate)
  const gain = new Float32Array(samples.length)
  let g = 1
  for (let i = samples.length - 1; i >= 0; i--) {
    g = Math.min(1, g + attack, ceiling / Math.max(ceiling, Math.abs(samples[i])))
    gain[i] = g
  }
  g = 1
  for (let i = 0; i < samples.length; i++) {
    g = Math.min(gain[i], g + release)
    samples[i] *= g
  }
}

export function normalizeSpeech(samples: Float32Array, rate: number): NormalizedSpeech {
  const size = Math.round((WINDOW_MS / 1000) * rate)
  const levels: number[] = []
  for (let at = 0; at + size <= samples.length; at += size) {
    let power = 0
    for (let i = at; i < at + size; i++) power += samples[i] * samples[i]
    levels.push(toDb(power / size))
  }
  const sounds = levels.length ? soundRuns(levels) : []
  const runs = speechRuns(levels, sounds)
  if (runs.length === 0) return { samples, speechDb: null, gainDb: 0, cutStart: false }

  const speechDb = speechLevel(levels, runs)
  const gainDb = Math.max(MAX_CUT_DB, Math.min(MAX_GAIN_DB, TARGET_DB - speechDb))
  const windows = (ms: number) => Math.round((ms / 1000) * rate)
  const opening = wordStart(levels, sounds, runs[0][0], speechDb)
  const from = Math.max(0, (opening.tap + 1) * size, opening.start * size - windows(PAD_BEFORE_MS))
  const ending = wordEnd(levels, sounds, runs[runs.length - 1][1], speechDb)
  const to = Math.min(samples.length, ending.tap * size, (ending.end + 1) * size + windows(PAD_AFTER_MS))

  const out = samples.slice(from, to)
  const k = toAmp(gainDb)
  const fade = windows(FADE_MS)
  for (let i = 0; i < out.length; i++) out[i] *= k * Math.min(1, i / fade, (out.length - 1 - i) / fade)
  limit(out, rate)
  return { samples: out, speechDb, gainDb, cutStart: opening.start * WINDOW_MS < LATE_START_MS }
}
