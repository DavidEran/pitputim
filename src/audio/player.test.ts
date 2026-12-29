import { beforeEach, expect, test, vi } from 'vitest'
import { createPlayer, type MediaElementLike } from './player'

class FakeElement implements MediaElementLike {
  src = ''
  paused = true
  error: { code: number } | null = null
  onended: (() => void) | null = null
  onerror: (() => void) | null = null
  played: string[] = []
  refuse = false
  async play() {
    if (this.refuse) throw new Error('NotAllowedError')
    this.paused = false
    this.played.push(this.src)
  }
  pause() {
    this.paused = true
  }
  end() {
    this.paused = true
    this.onended?.()
  }
}

let el: FakeElement
let made: number
let live: Set<string>
let player: ReturnType<typeof createPlayer>

beforeEach(() => {
  el = new FakeElement()
  made = 0
  live = new Set()
  let n = 0
  player = createPlayer({
    element: () => {
      made++
      return el
    },
    createUrl: () => {
      const url = `blob:${++n}`
      live.add(url)
      return url
    },
    revokeUrl: (url) => void live.delete(url),
  })
})

const clip = new Blob(['x'])

test('priming inside a tap plays silence on the element every later clip reuses', async () => {
  expect(player.isPrimed()).toBe(false)
  await player.prime()
  expect(player.isPrimed()).toBe(true)
  const done = player.play(clip)
  el.end()
  expect((await done).outcome).toBe('ended')
  expect(made).toBe(1)
  expect(el.played).toHaveLength(2)
})

test('a refused prime stays unprimed, so the next tap tries again', async () => {
  el.refuse = true
  await player.prime()
  expect(player.isPrimed()).toBe(false)
  el.refuse = false
  await player.prime()
  expect(player.isPrimed()).toBe(true)
})

test('priming never cuts off a clip that is playing', async () => {
  const done = player.play(clip)
  const before = el.src
  await player.prime()
  expect(el.src).toBe(before)
  el.end()
  expect((await done).outcome).toBe('ended')
})

test('a new clip interrupts the one before it', async () => {
  const first = player.play(clip)
  const second = player.play(clip)
  expect((await first).outcome).toBe('interrupted')
  el.end()
  expect((await second).outcome).toBe('ended')
})

test('errors and refusals settle with a reason', async () => {
  const broken = player.play(clip)
  el.error = { code: 4 }
  el.onerror?.()
  expect(await broken).toMatchObject({ outcome: 'error', error: 'media error 4' })
  el.refuse = true
  expect(await player.play(clip)).toMatchObject({ outcome: 'error', error: 'Error: NotAllowedError' })
})

test('a stuck clip times out', async () => {
  vi.useFakeTimers()
  try {
    const done = player.play(clip)
    await vi.advanceTimersByTimeAsync(10000)
    expect((await done).outcome).toBe('timeout')
    expect(el.paused).toBe(true)
  } finally {
    vi.useRealTimers()
  }
})

test('every object URL is released', async () => {
  await player.prime()
  const first = player.play(clip)
  const second = player.play(clip)
  await first
  el.end()
  await second
  expect(live.size).toBe(0)
})
