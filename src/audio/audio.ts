import { describeError } from '../platform/errors'
import { createPlayer, type PlayerResult } from './player'
import { encodeWav, toneSamples } from './wav'

/**
 * The one audio module (spec §4.1): recorded clips and synthesized sounds.
 * Every play returns a promise that settles when playback ends, so games can
 * sequence sounds and measure response times. Nothing here waits forever.
 */

const TONE_LEVEL = 0.35
const WAV_RATE = 24000

export interface PlayResult extends PlayerResult {
  /** 'context' means the player failed and the audio context played instead. */
  via: 'player' | 'context'
}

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

  /** Plays a recorded clip or a synthesized sound to its end. */
  playClip: (clip: Blob): Promise<PlayResult> => play(clip),

  /** Stops what is playing, for a pause. */
  stop: (): void => player.stop(),

  /** A short synthesized tone that fades out. */
  playTone: (freq = 660, ms = 300): Promise<PlayResult> =>
    play(encodeWav(toneSamples(freq, ms, WAV_RATE, TONE_LEVEL), WAV_RATE)),
}

/**
 * Plays through the audio element: on the iPad it was heard after a recording,
 * and the context was not. The context is only the fallback for a refusal.
 */
async function play(clip: Blob): Promise<PlayResult> {
  const result = await player.play(clip)
  if (result.outcome !== 'error') return { ...result, via: 'player' }
  const start = performance.now()
  const done = (outcome: PlayResult['outcome'], error?: string): PlayResult => ({
    outcome,
    ms: Math.round(performance.now() - start),
    via: 'context',
    error: [result.error, error].filter(Boolean).join('; '),
  })
  try {
    const c = context()
    const source = c.createBufferSource()
    source.buffer = await c.decodeAudioData(await clip.arrayBuffer())
    source.connect(c.destination)
    let ended = false
    await settleWithin(source.buffer.duration * 1000 + 1000, (settle) => {
      source.onended = () => {
        ended = true
        settle()
      }
      source.start()
    })
    return done(ended ? 'ended' : 'timeout')
  } catch (e) {
    return done('error', describeError(e))
  }
}
