import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { applyUpdate, UPDATE_TIMEOUT_MS } from './applyUpdate'

class FakeWorker extends EventTarget {
  state = 'installed'
  messages: unknown[] = []
  postMessage(message: unknown) {
    this.messages.push(message)
  }
  become(state: string) {
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test('reloads at once when no worker is waiting: on a first launch the new version is already active', () => {
  const reload = vi.fn()
  applyUpdate({ waiting: null }, reload)
  expect(reload).toHaveBeenCalledTimes(1)
})

test('reloads at once when there is no registration', () => {
  const reload = vi.fn()
  applyUpdate(null, reload)
  expect(reload).toHaveBeenCalledTimes(1)
})

test('tells a waiting worker to take over, and reloads once it is active', () => {
  const worker = new FakeWorker()
  const reload = vi.fn()
  applyUpdate({ waiting: worker }, reload)
  expect(worker.messages).toEqual([{ type: 'SKIP_WAITING' }])
  worker.become('activating')
  expect(reload).not.toHaveBeenCalled()
  worker.become('activated')
  expect(reload).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(UPDATE_TIMEOUT_MS)
  expect(reload).toHaveBeenCalledTimes(1)
})

test('reloads anyway when the waiting worker never answers', () => {
  const reload = vi.fn()
  applyUpdate({ waiting: new FakeWorker() }, reload)
  vi.advanceTimersByTime(UPDATE_TIMEOUT_MS - 1)
  expect(reload).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(reload).toHaveBeenCalledTimes(1)
})
