import { describeError } from '../platform/errors'
import { peakDb } from './level'
import { createPlayer, type PlayerResult } from './player'
import { encodeWav, toneSamples } from './wav'

/**
 * The one audio module (spec §4.1): recorded clips and synthesized sounds.
 * Every play returns a promise that settles when playback ends, so games can
 * sequence sounds and measure response times. Nothing here waits forever.
 */

const TONE_LEVEL = 0.35
const WAV_RATE = 24000

let ctx: AudioContext | null = null
let locked = true
let lastUnlockError = ''

function context(): AudioContext {
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new Ctor()
  }
  return ctx
}

const player = createPlayer({
  element: () => new Audio(),
  createUrl: (blob) => URL.createObjectURL(blob),
  revokeUrl: (url) => URL.revokeObjectURL(url),
})

/** Resolves when `done` settles or after `ms`, whichever comes first. */
function settleWithin(ms: number, done: (resolve: () => void) => void): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms)
    done(() => {
      clearTimeout(timer)
      resolve()
    })
  })
}

/** The context needs a gesture until unlock() has run since the last lock and the context is actually running. */
export function shouldUnlock(locked: boolean, contextState: string): boolean {
  return locked || contextState !== 'running'
}

export const audio = {
  needsUnlock: (): boolean => shouldUnlock(locked, ctx ? ctx.state : 'none') || !player.isPrimed(),

  markLocked: (): void => {
    locked = true
  },

  /** 'none' until the first unlock creates the context. iOS may report 'interrupted'. */
  contextState: (): string => (ctx ? ctx.state : 'none'),

  /** State, sample rate and session type, for the diagnostics report. */
  describeContext(): string {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    const rate = ctx ? ` ${ctx.sampleRate} Hz` : ''
    return `ctx ${audio.contextState()}${rate}, session ${session?.type ?? 'unsupported'}`
  },

  /**
   * Drops the context, so the next tap's unlock() makes a fresh one. The recorder
   * calls this when it releases the microphone: on the iPad, a context that lived
   * through a recording reported 'running' and played to the end, but in silence.
   */
  resetContext(): void {
    const old = ctx
    ctx = null
    locked = true
    if (old && old.state !== 'closed') {
      old.close().catch(() => {
        // Already unusable, and nothing refers to it any more.
      })
    }
  },

  lastUnlockError: (): string => lastUnlockError,

  /** Must run inside a tap: resumes the context, and plays a moment of silence through it and through the player. */
  async unlock(): Promise<void> {
    locked = false
    try {
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
      if (session) session.type = 'playback' // Play even when the iPad is in silent mode.
      const c = context()
      const source = c.createBufferSource()
      source.buffer = c.createBuffer(1, 1, 22050)
      source.connect(c.destination)
      source.start(0)
      const primed = player.prime()
      if (c.state !== 'running') await c.resume()
      await settleWithin(500, (done) => void primed.then(done))
      lastUnlockError = ''
    } catch (e) {
      lastUnlockError = describeError(e)
    }
  },

  /** A short synthesized tone with a soft envelope. */
  playTone(freq = 660, ms = 300): Promise<void> {
    const c = context()
    const osc = c.createOscillator()
    const gain = c.createGain()
    const t = c.currentTime
    const end = t + ms / 1000
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(TONE_LEVEL, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    osc.connect(gain).connect(c.destination)
    return settleWithin(ms + 500, (done) => {
      osc.onended = done
      osc.start(t)
      osc.stop(end + 0.02)
    })
  },

  /** Decodes and plays a recording, and measures its loudest sample. Throws if the browser can't decode it. */
  async playBlob(blob: Blob): Promise<{ durationMs: number; peakDb: number }> {
    const c = context()
    const buffer = await c.decodeAudioData(await blob.arrayBuffer())
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i))
    const source = c.createBufferSource()
    source.buffer = buffer
    source.connect(c.destination)
    await settleWithin(buffer.duration * 1000 + 1000, (done) => {
      source.onended = done
      source.start()
    })
    return { durationMs: Math.round(buffer.duration * 1000), peakDb: peakDb(channels) }
  },

  /** Plays a recording through the shared audio element instead of the context. */
  playBlobWithElement: (blob: Blob): Promise<PlayerResult> => player.play(blob),

  /** The tone of playTone, rendered to a WAV file and played through the audio element. */
  playToneWithElement: (freq = 660, ms = 300): Promise<PlayerResult> =>
    player.play(encodeWav(toneSamples(freq, ms, WAV_RATE, TONE_LEVEL), WAV_RATE)),
}
