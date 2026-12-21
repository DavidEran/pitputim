import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  hebrewVoices,
  loadVoices,
  speakWith,
  ttsWatchdogMs,
  type SynthLike,
  type UtteranceLike,
  type VoiceLike,
} from './speech'

type Behavior = 'end' | 'never' | 'error'

class FakeSynth extends EventTarget implements SynthLike {
  voices: VoiceLike[] = []
  calls: string[] = []
  last: UtteranceLike | null = null
  constructor(private behavior: Behavior = 'end') {
    super()
  }
  getVoices() {
    return this.voices
  }
  cancel() {
    this.calls.push('cancel')
  }
  speak(u: UtteranceLike) {
    this.calls.push('speak')
    this.last = u
    if (this.behavior === 'end') setTimeout(() => u.onend?.(), 500)
    if (this.behavior === 'error') setTimeout(() => u.onerror?.({ error: 'synthesis-failed' }), 100)
  }
}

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

test('speakWith cancels first, then speaks with the given settings', async () => {
  const synth = new FakeSynth('end')
  const carmit = voice('he-IL', 'Carmit')
  const result = speakWith(synth, make, 'שלום', { lang: 'he-IL', rate: 0.85, voice: carmit, now: Date.now })
  expect(synth.calls).toEqual(['cancel', 'speak'])
  expect(synth.last).toMatchObject({ text: 'שלום', lang: 'he-IL', rate: 0.85, voice: carmit })
  await vi.advanceTimersByTimeAsync(500)
  await result
})

test('speakWith reports ended', async () => {
  const synth = new FakeSynth('end')
  const result = speakWith(synth, make, 'שלום', { lang: 'he-IL', rate: 1, now: Date.now })
  await vi.advanceTimersByTimeAsync(500)
  expect(await result).toEqual({ outcome: 'ended', ms: 500 })
})

test('speakWith times out when onend never comes', async () => {
  const synth = new FakeSynth('never')
  const result = speakWith(synth, make, 'abcd', { lang: 'he-IL', rate: 1, now: Date.now })
  await vi.advanceTimersByTimeAsync(3999)
  await vi.advanceTimersByTimeAsync(1)
  expect(await result).toEqual({ outcome: 'timeout', ms: 4000 })
  expect(synth.calls).toEqual(['cancel', 'speak', 'cancel'])
})

test('speakWith reports errors', async () => {
  const synth = new FakeSynth('error')
  const result = speakWith(synth, make, 'שלום', { lang: 'he-IL', rate: 1, now: Date.now })
  await vi.advanceTimersByTimeAsync(100)
  expect(await result).toEqual({ outcome: 'error', ms: 100, error: 'synthesis-failed' })
})
