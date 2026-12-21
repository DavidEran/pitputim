import { describeError } from '../platform/errors'
import { loadVoices, speakWith, type SpeakResult, type SynthLike, type UtteranceLike } from './speech'

/**
 * The one audio module (spec §4.1): recorded clips, synthesized sounds and TTS.
 * Every play returns a promise that settles when playback ends, so games can
 * sequence sounds and measure response times. Nothing here waits forever.
 */

const TTS_LANG = 'he-IL'
const TTS_RATE = 0.85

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

function synth(): SynthLike | null {
  return 'speechSynthesis' in window ? (window.speechSynthesis as unknown as SynthLike) : null
}

function utterance(text: string): UtteranceLike {
  return new SpeechSynthesisUtterance(text) as unknown as UtteranceLike
}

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

/** Audio needs a gesture until unlock() has run since the last lock and the context is actually running. */
export function shouldUnlock(locked: boolean, contextState: string): boolean {
  return locked || contextState !== 'running'
}

export const audio = {
  needsUnlock: (): boolean => shouldUnlock(locked, ctx ? ctx.state : 'none'),

  markLocked: (): void => {
    locked = true
  },

  /** 'none' until the first unlock creates the context. iOS may report 'interrupted'. */
  contextState: (): string => (ctx ? ctx.state : 'none'),

  lastUnlockError: (): string => lastUnlockError,

  /** Must run inside a tap: resumes the context, plays a silent frame and an empty utterance. */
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
      const s = synth()
      if (s) {
        const u = utterance('')
        u.volume = 0
        s.speak(u)
      }
      if (c.state !== 'running') await c.resume()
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
    gain.gain.exponentialRampToValueAtTime(0.35, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    osc.connect(gain).connect(c.destination)
    return settleWithin(ms + 500, (done) => {
      osc.onended = done
      osc.start(t)
      osc.stop(end + 0.02)
    })
  },

  /** Decodes and plays a recording. Throws if the browser can't decode it. */
  async playBlob(blob: Blob): Promise<{ durationMs: number }> {
    const c = context()
    const buffer = await c.decodeAudioData(await blob.arrayBuffer())
    const source = c.createBufferSource()
    source.buffer = buffer
    source.connect(c.destination)
    await settleWithin(buffer.duration * 1000 + 1000, (done) => {
      source.onended = done
      source.start()
    })
    return { durationMs: Math.round(buffer.duration * 1000) }
  },

  /** Speaks Hebrew text with the chosen voice (or the default Hebrew voice) at rate 0.85. */
  async speak(text: string, opts: { voiceURI?: string; rate?: number } = {}): Promise<SpeakResult> {
    const s = synth()
    if (!s) return { outcome: 'error', ms: 0, error: 'speechSynthesis unavailable' }
    const voice = opts.voiceURI
      ? (await loadVoices(s)).find((v) => v.voiceURI === opts.voiceURI)
      : undefined
    return speakWith(s, utterance, text, { lang: TTS_LANG, rate: opts.rate ?? TTS_RATE, voice })
  },

  synth,
}
