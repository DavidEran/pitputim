import { expect, test } from 'vitest'
import { classifyShareError } from './share'

test('closing the share sheet is cancelled', () => {
  expect(classifyShareError(new DOMException('', 'AbortError'))).toBe('cancelled')
})

test('sharing outside a fresh tap is not-allowed', () => {
  expect(classifyShareError(new DOMException('', 'NotAllowedError'))).toBe('not-allowed')
})

test('files the browser cannot share are unsupported', () => {
  expect(classifyShareError(new TypeError('files not supported'))).toBe('unsupported')
})

test('anything else failed', () => {
  expect(classifyShareError(new Error('boom'))).toBe('failed')
})
