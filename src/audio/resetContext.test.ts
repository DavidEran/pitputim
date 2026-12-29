import { afterEach, expect, test, vi } from 'vitest'
import { audio } from './audio'
import { startRecording } from './recorder'

class FakeContext {
  static made: FakeContext[] = []
  state = 'running'
  sampleRate = 48000
  destination = {}
  constructor() {
    FakeContext.made.push(this)
  }
  createBuffer() {
    return {}
  }
  createBufferSource() {
    return { buffer: null, connect: () => {}, start: () => {} }
  }
  async resume() {}
  async close() {
    this.state = 'closed'
  }
}

class FakeAudio {
  src = ''
  paused = true
  error = null
  async play() {}
  pause() {}
}

class FakeRecorder {
  static isTypeSupported = () => true
  state = 'inactive'
  mimeType = 'audio/mp4'
  onstop: (() => void) | null = null
  start() {
    this.state = 'recording'
  }
  stop() {
    this.state = 'inactive'
    this.onstop?.()
  }
}

function fakeBrowser(getUserMedia: () => Promise<unknown>) {
  FakeContext.made = []
  const audioSession = { type: 'auto' }
  vi.stubGlobal('window', { AudioContext: FakeContext })
  vi.stubGlobal('navigator', { audioSession, mediaDevices: { getUserMedia } })
  vi.stubGlobal('Audio', FakeAudio)
  vi.stubGlobal('MediaRecorder', FakeRecorder)
  return audioSession
}

const fakeStream = () => {
  const track = { readyState: 'live', stop: () => void (track.readyState = 'ended') }
  return { getTracks: () => [track] }
}

afterEach(() => {
  audio.resetContext()
  vi.unstubAllGlobals()
})

test('after a recording, the next tap gets a fresh audio context', async () => {
  const session = fakeBrowser(async () => fakeStream())
  await audio.unlock()
  expect(audio.needsUnlock()).toBe(false)

  const rec = await startRecording(4000)
  await rec.stop()
  expect(FakeContext.made[0].state).toBe('closed')
  expect(audio.contextState()).toBe('none')
  expect(audio.needsUnlock()).toBe(true)
  expect(session.type).toBe('playback')

  await audio.unlock()
  expect(FakeContext.made).toHaveLength(2)
  expect(audio.contextState()).toBe('running')
})

test('a refused microphone also leaves a fresh context for the next tap', async () => {
  fakeBrowser(async () => {
    throw new Error('NotAllowedError')
  })
  await audio.unlock()
  await expect(startRecording(4000)).rejects.toThrow('NotAllowedError')
  expect(FakeContext.made[0].state).toBe('closed')
  expect(audio.needsUnlock()).toBe(true)
})

test('resetting before any context exists does nothing harmful', () => {
  fakeBrowser(async () => fakeStream())
  audio.resetContext()
  expect(audio.contextState()).toBe('none')
  expect(FakeContext.made).toHaveLength(0)
})
