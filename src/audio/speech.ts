/**
 * Text-to-speech logic, separate from the browser so it can be tested:
 * the speech engine and the utterance factory are passed in.
 */

export interface VoiceLike {
  lang: string
  name: string
  voiceURI: string
  localService: boolean
  default: boolean
}

export interface UtteranceLike {
  text: string
  lang: string
  rate: number
  volume: number
  voice: unknown
  onend: (() => void) | null
  onerror: ((e: { error?: string }) => void) | null
}

export interface SynthLike extends EventTarget {
  readonly speaking: boolean
  readonly pending: boolean
  getVoices(): VoiceLike[]
  speak(utterance: UtteranceLike): void
  cancel(): void
}

/** 'interrupted': a newer request replaced this one, before or while it played. */
export type SpeakOutcome = 'ended' | 'timeout' | 'error' | 'interrupted'

export interface SpeakResult {
  outcome: SpeakOutcome
  /** How long it played: from speak() to the outcome, 0 if it never started. */
  ms: number
  /** How long it waited after an earlier cancel before speak(). */
  waitedMs: number
  error?: string
}

/**
 * After cancel(), how long the engine stays quiet before the next speak(). On iOS,
 * speak() right after cancel() can drop the new utterance, or hand it the end or
 * error event of the one that was canceled.
 */
export const INTERRUPT_GAP_MS = 400

/** The request speaking, or waiting to speak, on each engine. */
const active = new WeakMap<SynthLike, () => void>()
/** When each engine may speak again after a cancel. */
const quietUntil = new WeakMap<SynthLike, number>()

function cancelSpeech(synth: SynthLike, now: () => number): void {
  synth.cancel()
  quietUntil.set(synth, now() + INTERRUPT_GAP_MS)
}

/**
 * The voice list. Browsers often return an empty list until 'voiceschanged'
 * fires, so wait for it, but never longer than timeoutMs.
 */
export function loadVoices(synth: SynthLike, timeoutMs = 2000): Promise<VoiceLike[]> {
  const voices = synth.getVoices()
  if (voices.length > 0) return Promise.resolve(voices)
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer)
      synth.removeEventListener('voiceschanged', onChange)
      resolve(synth.getVoices())
    }
    const onChange = () => {
      if (synth.getVoices().length > 0) finish()
    }
    const timer = setTimeout(finish, timeoutMs)
    synth.addEventListener('voiceschanged', onChange)
  })
}

/** Hebrew voices: lang 'he' or the old code 'iw', in any case, with '-' or '_'. */
export function hebrewVoices<T extends { lang: string }>(voices: T[]): T[] {
  return voices.filter((v) => /^(he|iw)([-_]|$)/i.test(v.lang))
}

/** How long to wait for 'end' before giving up, so a stuck engine never freezes a game. */
export function ttsWatchdogMs(text: string, rate: number): number {
  return Math.min(20000, 3000 + Math.ceil((text.length * 250) / rate))
}

/**
 * Speaks text and resolves when speech ends, fails, is interrupted by a newer
 * request, or the watchdog fires. Only something already playing is canceled,
 * and then the new utterance waits out INTERRUPT_GAP_MS first.
 */
export function speakWith(
  synth: SynthLike,
  make: (text: string) => UtteranceLike,
  text: string,
  opts: { lang: string; rate: number; voice?: unknown; volume?: number; now?: () => number },
): Promise<SpeakResult> {
  const now = opts.now ?? (() => performance.now())
  return new Promise((resolve) => {
    const requested = now()
    let spoke: number | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    let settled = false

    const finish = (outcome: SpeakOutcome, error?: string) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (active.get(synth) === interrupt) active.delete(synth)
      const end = now()
      const result: SpeakResult = {
        outcome,
        ms: spoke === null ? 0 : Math.round(end - spoke),
        waitedMs: Math.round((spoke ?? end) - requested),
      }
      if (error !== undefined) result.error = error
      resolve(result)
    }
    const interrupt = () => finish('interrupted')

    const start = () => {
      try {
        const utterance = make(text)
        utterance.lang = opts.lang
        utterance.rate = opts.rate
        if (opts.voice) utterance.voice = opts.voice
        if (opts.volume !== undefined) utterance.volume = opts.volume
        utterance.onend = () => finish('ended')
        utterance.onerror = (e) => finish('error', e?.error ?? 'unknown')
        timer = setTimeout(() => {
          // Settle first: WebKit fires 'canceled' on the utterance inside cancel().
          finish('timeout')
          cancelSpeech(synth, now)
        }, ttsWatchdogMs(text, opts.rate))
        spoke = now()
        synth.speak(utterance)
      } catch (e) {
        finish('error', e instanceof Error ? e.message : String(e))
      }
    }

    try {
      active.get(synth)?.()
      active.set(synth, interrupt)
      if (synth.speaking || synth.pending) cancelSpeech(synth, now)
      const wait = (quietUntil.get(synth) ?? 0) - now()
      if (wait > 0) timer = setTimeout(start, wait)
      else start()
    } catch (e) {
      finish('error', e instanceof Error ? e.message : String(e))
    }
  })
}

/**
 * iOS starts speech only inside a tap until the page's first speak() there.
 * Speaks an empty, silent utterance, but never over speech that is playing or
 * waiting to start.
 */
export function primeSpeech(synth: SynthLike, make: (text: string) => UtteranceLike): void {
  if (active.has(synth) || synth.speaking || synth.pending) return
  const utterance = make('')
  utterance.volume = 0
  synth.speak(utterance)
}
