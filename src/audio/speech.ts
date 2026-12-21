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
  getVoices(): VoiceLike[]
  speak(utterance: UtteranceLike): void
  cancel(): void
}

export type SpeakOutcome = 'ended' | 'timeout' | 'error'

export interface SpeakResult {
  outcome: SpeakOutcome
  ms: number
  error?: string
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
 * Speaks text and resolves when speech ends, fails, or the watchdog fires.
 * Cancels anything queued first: iOS can leave the queue stuck.
 */
export function speakWith(
  synth: SynthLike,
  make: (text: string) => UtteranceLike,
  text: string,
  opts: { lang: string; rate: number; voice?: unknown; volume?: number; now?: () => number },
): Promise<SpeakResult> {
  const now = opts.now ?? (() => performance.now())
  return new Promise((resolve) => {
    const start = now()
    let timer: ReturnType<typeof setTimeout> | undefined
    let settled = false

    const finish = (outcome: SpeakOutcome, error?: string) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      const result: SpeakResult = { outcome, ms: Math.round(now() - start) }
      if (error !== undefined) result.error = error
      resolve(result)
    }

    try {
      synth.cancel()
      const utterance = make(text)
      utterance.lang = opts.lang
      utterance.rate = opts.rate
      if (opts.voice) utterance.voice = opts.voice
      if (opts.volume !== undefined) utterance.volume = opts.volume
      utterance.onend = () => finish('ended')
      utterance.onerror = (e) => finish('error', e?.error ?? 'unknown')
      timer = setTimeout(() => {
        synth.cancel()
        finish('timeout')
      }, ttsWatchdogMs(text, opts.rate))
      synth.speak(utterance)
    } catch (e) {
      finish('error', e instanceof Error ? e.message : String(e))
    }
  })
}
