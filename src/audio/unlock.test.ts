import { expect, test } from 'vitest'
import { installAudioUnlock } from './unlock'

function fakeDocument() {
  const doc = new EventTarget() as EventTarget & { visibilityState: string }
  doc.visibilityState = 'visible'
  return doc
}

/** `unlocks: false` plays a gesture the browser didn't accept: audio stays locked. */
function fakeEngine({ unlocks = true } = {}) {
  let locked = true
  const calls = { unlock: 0, markLocked: 0 }
  return {
    calls,
    unlock: async () => {
      calls.unlock++
      if (unlocks) locked = false
    },
    needsUnlock: () => locked,
    markLocked: () => {
      calls.markLocked++
      locked = true
    },
  }
}

test("a touch's pointerdown does not unlock: it is not a user activation", () => {
  const doc = fakeDocument()
  const engine = fakeEngine()
  installAudioUnlock(doc, engine)
  doc.dispatchEvent(new Event('pointerdown'))
  expect(engine.calls.unlock).toBe(0)
})

test('pointerup, touchend, click and keydown each unlock', () => {
  for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
    const doc = fakeDocument()
    const engine = fakeEngine()
    installAudioUnlock(doc, engine)
    doc.dispatchEvent(new Event(type))
    expect(engine.calls.unlock, type).toBe(1)
  }
})

test('once unlocked, later taps do nothing', () => {
  const doc = fakeDocument()
  const engine = fakeEngine()
  installAudioUnlock(doc, engine)
  doc.dispatchEvent(new Event('pointerup'))
  doc.dispatchEvent(new Event('click'))
  expect(engine.calls.unlock).toBe(1)
})

test('a gesture that leaves audio locked is retried on the next one', () => {
  const doc = fakeDocument()
  const engine = fakeEngine({ unlocks: false })
  installAudioUnlock(doc, engine)
  doc.dispatchEvent(new Event('pointerup'))
  doc.dispatchEvent(new Event('click'))
  expect(engine.calls.unlock).toBe(2)
})

test('after returning to the foreground, the next tap unlocks again', () => {
  const doc = fakeDocument()
  const engine = fakeEngine()
  installAudioUnlock(doc, engine)
  doc.dispatchEvent(new Event('pointerup'))
  doc.visibilityState = 'hidden'
  doc.dispatchEvent(new Event('visibilitychange'))
  doc.visibilityState = 'visible'
  doc.dispatchEvent(new Event('visibilitychange'))
  doc.dispatchEvent(new Event('pointerup'))
  expect(engine.calls.unlock).toBe(2)
  expect(engine.calls.markLocked).toBe(1)
})
