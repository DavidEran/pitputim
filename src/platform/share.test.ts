import { expect, test } from 'vitest'
import { classifyShareError } from './share'

test('closing the share sheet is not a failure', () => {
  expect(classifyShareError(new DOMException('', 'AbortError'))).toBe('cancelled')
  expect(classifyShareError(new DOMException('', 'NotAllowedError'))).toBe('failed')
  expect(classifyShareError(new TypeError())).toBe('failed')
  expect(classifyShareError(undefined)).toBe('failed')
})
