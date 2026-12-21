import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  hebrewVoices,
  INTERRUPT_GAP_MS,
  loadVoices,
  primeSpeech,
  speakWith,
  ttsWatchdogMs,
  type SynthLike,
  type UtteranceLike,
  type VoiceLike,
} from './speech'

type Behavior = 'end' | 'never' | 'error'

/** Like WebKit: `speaking` while an utterance plays, and cancel() fires 'canceled' on it at once. */
class FakeSynth extends EventTarget implements SynthLike {
  voices: VoiceLike[] = []
  calls: string[] = []
  last: UtteranceLike | null = null
  speaking = false
  pending = false
  private current: UtteranceLike | null = null
  private timer: ReturnType<typeof setTimeout> | undefined
  constructor(private behavior: Behavior = 'end') {
    super()
  }
  getVoices() {
    return this.voices
  }
  cancel() {
    this.calls.push('cancel')
    clearTimeout(this.timer)
    const u = this.current
    this.current = null
    if (this.speaking) {
      this.speaking = false
      u?.onerror?.({ error: 'canceled' })
    }
  }
  speak(u: UtteranceLike) {
    this.calls.push('speak')
    this.last = u
    this.current = u
    this.speaking = true
    const done = (fire: () => void) => {
      this.speaking = false
      this.current = null
      fire()
    }
    if (this.behavior === 'end') this.timer = setTimeout(() => done(() => u.onend?.()), 500)
    if (this.behavior === 'error')
      this.timer = setTimeout(() => done(() => u.onerror?.({ error: 'synthesis-failed' })), 100)
  }
}

// Read the clock at call time: the fake timers replace Date after this module loads.
const opts = { lang: 'he-IL', rate: 1, now: () => Date.now() }

const make = (text: string): UtteranceLike => ({
  text,
  lang: '',
  rate: 1,
  volume: 1,
  voice: null,
  onend: null,
  onerror: null,
})

const voice = (lang: string, name = lang): VoiceLike => ({
  lang,
  name,
  voiceURI: name,
  localService: true,
  default: false,
})

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test('hebrewVoices keeps he and iw in any form', () => {
  const all = [voice('he-IL'), voice('he_IL'), voice('HE'), voice('iw-IL'), voice('en-US'), voice('hr-HR')]
  expect(hebrewVoices(all).map((v) => v.lang)).toEqual(['he-IL', 'he_IL', 'HE', 'iw-IL'])
})

test('ttsWatchdogMs', () => {
  expect(ttsWatchdogMs('abcd', 1)).toBe(4000)
  expect(ttsWatchdogMs('x'.repeat(1000), 1)).toBe(20000)
})

test('loadVoices returns at once when voices exist', async () => {
  const synth = new FakeSynth()
  synth.voices = [voice('he-IL')]
  expect(await loadVoices(synth)).toHaveLength(1)
})

test('loadVoices waits for voiceschanged', async () => {
  const synth = new FakeSynth()
  const result = loadVoices(synth)
  setTimeout(() => {
    synth.voices = [voice('he-IL'), voice('en-US')]
    synth.dispatchEvent(new Event('voiceschanged'))
  }, 100)
  await vi.advanceTimersByTimeAsync(100)
  expect(await result).toHaveLength(2)
})

test('loadVoices gives [] after the timeout', async () => {
  const synth = new FakeSynth()
  const result = loadVoices(synth)
  await vi.advanceTimersByTimeAsync(2000)
  expect(await result).toEqual([])
})

test('speakWith speaks at once, without canceling, when nothing is playing', async () => {
  const synth = new FakeSynth('end')
  const carmit = voice('he-IL', 'Carmit')
  const result = speakWith(synth, make, 'שלום', { lang: 'he-IL', rate: 0.85, voice: carmit, now: Date.now })
  expect(synth.calls).toEqual(['speak'])
  expect(synth.last).toMatchObject({ text: 'שלום', lang: 'he-IL', rate: 0.85, voice: carmit })
  await vi.advanceTimersByTimeAsync(500)
  await result
})

test('speakWith reports ended', async () => {
  const synth = new FakeSynth('end')
  const result = speakWith(synth, make, 'שלום', { lang: 'he-IL', rate: 1, now: Date.now })
  await vi.advanceTimersByTimeAsync(500)
  expect(await result).toEqual({ outcome: 'ended', ms: 500, waitedMs: 0 })
})

test('speakWith times out when onend never comes', async () => {
  const synth = new FakeSynth('never')
  const result = speakWith(synth, make, 'abcd', { lang: 'he-IL', rate: 1, now: Date.now })
  await vi.advanceTimersByTimeAsync(3999)
  await vi.advanceTimersByTimeAsync(1)
  expect(await result).toEqual({ outcome: 'timeout', ms: 4000, waitedMs: 0 })
  expect(synth.calls).toEqual(['speak', 'cancel'])
})

test('speakWith reports errors', async () => {
  const synth = new FakeSynth('error')
  const result = speakWith(synth, make, 'שלום', { lang: 'he-IL', rate: 1, now: Date.now })
  await vi.advanceTimersByTimeAsync(100)
  expect(await result).toEqual({ outcome: 'error', ms: 100, waitedMs: 0, error: 'synthesis-failed' })
})

test('a new request interrupts the speech playing, and waits after the cancel before speaking', async () => {
  const synth = new FakeSynth('end')
  const first = speakWith(synth, make, 'אחת', opts)
  await vi.advanceTimersByTimeAsync(200)
  const second = speakWith(synth, make, 'שתיים', opts)
  expect(await first).toEqual({ outcome: 'interrupted', ms: 200, waitedMs: 0 })
  expect(synth.calls).toEqual(['speak', 'cancel'])
  await vi.advanceTimersByTimeAsync(INTERRUPT_GAP_MS - 1)
  expect(synth.calls).toEqual(['speak', 'cancel'])
  await vi.advanceTimersByTimeAsync(1)
  expect(synth.calls).toEqual(['speak', 'cancel', 'speak'])
  expect(synth.last?.text).toBe('שתיים')
  await vi.advanceTimersByTimeAsync(500)
  expect(await second).toEqual({ outcome: 'ended', ms: 500, waitedMs: INTERRUPT_GAP_MS })
})

test('a request made during the wait replaces the waiting one, and only it is spoken', async () => {
  const synth = new FakeSynth('end')
  void speakWith(synth, make, 'אחת', opts)
  await vi.advanceTimersByTimeAsync(200)
  const second = speakWith(synth, make, 'שתיים', opts)
  await vi.advanceTimersByTimeAsync(100)
  const third = speakWith(synth, make, 'שלוש', opts)
  expect(await second).toEqual({ outcome: 'interrupted', ms: 0, waitedMs: 100 })
  await vi.advanceTimersByTimeAsync(INTERRUPT_GAP_MS - 100)
  expect(synth.calls).toEqual(['speak', 'cancel', 'speak'])
  expect(synth.last?.text).toBe('שלוש')
  await vi.advanceTimersByTimeAsync(500)
  expect(await third).toEqual({ outcome: 'ended', ms: 500, waitedMs: INTERRUPT_GAP_MS - 100 })
})

test('after the watchdog cancels stuck speech, the next request waits before speaking', async () => {
  const synth = new FakeSynth('never')
  const stuck = speakWith(synth, make, 'abcd', opts)
  await vi.advanceTimersByTimeAsync(4000)
  expect((await stuck).outcome).toBe('timeout')
  void speakWith(synth, make, 'abcd', opts)
  expect(synth.calls).toEqual(['speak', 'cancel'])
  await vi.advanceTimersByTimeAsync(INTERRUPT_GAP_MS)
  expect(synth.calls).toEqual(['speak', 'cancel', 'speak'])
})

test('primeSpeech speaks a silent empty utterance when nothing is playing', () => {
  const synth = new FakeSynth('end')
  primeSpeech(synth, make)
  expect(synth.calls).toEqual(['speak'])
  expect(synth.last).toMatchObject({ text: '', volume: 0 })
})

test('primeSpeech never disturbs speech that is playing or waiting to start', async () => {
  const synth = new FakeSynth('end')
  void speakWith(synth, make, 'אחת', opts)
  primeSpeech(synth, make)
  expect(synth.calls).toEqual(['speak'])
  await vi.advanceTimersByTimeAsync(200)
  void speakWith(synth, make, 'שתיים', opts)
  primeSpeech(synth, make)
  expect(synth.calls).toEqual(['speak', 'cancel'])
})
