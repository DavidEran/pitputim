import { expect, test } from 'vitest'
import { ERRORS_KEY, clearErrors, getErrors, installErrorCapture, recordError } from './errors'
import { memoryStore } from './kv'

test('keeps the newest 20', () => {
  const store = memoryStore()
  for (let i = 0; i < 25; i++) recordError(store, 'test', `e${i}`, i)
  const errors = getErrors(store)
  expect(errors).toHaveLength(20)
  expect(errors[0].message).toBe('e5')
  expect(errors[19].message).toBe('e24')
})

test('persists in the store', () => {
  const store = memoryStore()
  recordError(store, 'window', 'boom', 1000)
  expect(getErrors(store)).toEqual([{ ts: 1000, where: 'window', message: 'boom' }])
  clearErrors(store)
  expect(getErrors(store)).toEqual([])
})

test('corrupt JSON reads as empty', () => {
  const store = memoryStore()
  store.setItem(ERRORS_KEY, '{oops')
  expect(getErrors(store)).toEqual([])
})

test('recording never throws, even when the store is full', () => {
  const full = { ...memoryStore(), setItem: () => {
    throw new Error('QuotaExceededError')
  } }
  expect(() => recordError(full, 'test', 'x')).not.toThrow()
})

test('captures window errors and unhandled rejections', () => {
  const store = memoryStore()
  const target = new EventTarget()
  installErrorCapture(target, store)
  target.dispatchEvent(Object.assign(new Event('error'), { message: 'Script error', filename: 'https://x/assets/index.js', lineno: 12 }))
  target.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: new TypeError('nope') }))
  expect(getErrors(store).map((e) => [e.where, e.message])).toEqual([
    ['window', 'Script error (index.js:12)'],
    ['promise', 'TypeError: nope'],
  ])
})
