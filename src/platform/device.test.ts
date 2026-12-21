import { expect, test } from 'vitest'
import { isIPad, isStandalone, shouldShowInstallGuide } from './device'

const IPAD_OLD =
  'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const MAC_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15'
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
const WIN =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'

test('isIPad', () => {
  expect(isIPad(IPAD_OLD, 5)).toBe(true)
  expect(isIPad(MAC_UA, 5)).toBe(true) // iPadOS desktop-class UA
  expect(isIPad(MAC_UA, 0)).toBe(false) // a real Mac
  expect(isIPad(IPHONE, 5)).toBe(false)
  expect(isIPad(WIN, 10)).toBe(false)
})

test('isStandalone', () => {
  expect(isStandalone(true, undefined)).toBe(true)
  expect(isStandalone(false, true)).toBe(true)
  expect(isStandalone(false, false)).toBe(false)
  expect(isStandalone(false, undefined)).toBe(false)
})

test('shouldShowInstallGuide', () => {
  expect(shouldShowInstallGuide({ ipad: true, standalone: false, continued: false })).toBe(true)
  expect(shouldShowInstallGuide({ ipad: true, standalone: false, continued: true })).toBe(false)
  expect(shouldShowInstallGuide({ ipad: true, standalone: true, continued: false })).toBe(false)
  expect(shouldShowInstallGuide({ ipad: false, standalone: false, continued: false })).toBe(false)
})
