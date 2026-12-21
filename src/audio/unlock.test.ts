import { expect, test } from 'vitest'
import { installAudioUnlock } from './unlock'

function fakeDocument() {
  const doc = new EventTarget() as EventTarget & { visibilityState: string }
  doc.visibilityState = 'visible'
  return doc
}

function fakeEngine() {
  let locked = true
  const calls = { unlock: 0, markLocked: 0 }
  return {
    calls,
    unlock: async () => {
      calls.unlock++
      locked = false
    },
    needsUnlock: () => locked,
    markLocked: () => {
      calls.markLocked++
      locked = true
    },
  }
}

test('the first pointerdown unlocks, and the second does nothing', () => {
  const doc = fakeDocument()
  const engine = fakeEngine()
  installAudioUnlock(doc, engine)
  doc.dispatchEvent(new Event('pointerdown'))
  doc.dispatchEvent(new Event('pointerdown'))
  expect(engine.calls.unlock).toBe(1)
})

test('after returning to the foreground, the next pointerdown unlocks again', () => {
  const doc = fakeDocument()
  const engine = fakeEngine()
  installAudioUnlock(doc, engine)
  doc.dispatchEvent(new Event('pointerdown'))
  doc.visibilityState = 'hidden'
  doc.dispatchEvent(new Event('visibilitychange'))
  doc.visibilityState = 'visible'
  doc.dispatchEvent(new Event('visibilitychange'))
  doc.dispatchEvent(new Event('pointerdown'))
  expect(engine.calls.unlock).toBe(2)
  expect(engine.calls.markLocked).toBe(1)
})
