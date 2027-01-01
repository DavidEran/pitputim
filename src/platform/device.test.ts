import { expect, test } from 'vitest'
import { isInsideApp, isIPad, isNotSafari, isPhone, isStandalone, opensWith } from './device'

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

const ANDROID =
  'Mozilla/5.0 (Linux; Android 14; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

test('a phone is a phone however it is held, and a tablet or a computer is not', () => {
  expect(isPhone(IPHONE, 5, 390, 844)).toBe(true)
  expect(isPhone(IPHONE, 5, 844, 390)).toBe(true)
  // It asks for the page of a computer, and its touch screen gives it away. And the other way around.
  expect(isPhone(MAC_UA, 5, 390, 844)).toBe(true)
  expect(isPhone(IPHONE, 0, 390, 844)).toBe(true)
  expect(isPhone(ANDROID, 5, 1280, 800)).toBe(false)
  expect(isPhone(ANDROID, 5, 961, 601)).toBe(false) // 8 inches
  expect(isPhone(IPAD_OLD, 5, 744, 1133)).toBe(false) // an iPad mini
  expect(isPhone(WIN, 0, 1366, 500)).toBe(false)
})

test('on an iPad, other browsers and the windows inside other apps are told apart from Safari', () => {
  expect(isNotSafari(IPAD_OLD)).toBe(false)
  expect(isNotSafari(MAC_UA)).toBe(false)
  expect(isNotSafari(IPAD_OLD.replace('Version/17.0', 'CriOS/130.0'))).toBe(true)
  expect(isNotSafari(`${IPAD_OLD} [FBAN/FBIOS;FBAV/450.0]`)).toBe(true)
})

test('a window inside another app is told apart from a browser', () => {
  expect(isInsideApp(ANDROID)).toBe(false)
  expect(isInsideApp(WIN)).toBe(false)
  expect(isInsideApp(ANDROID.replace('SM-X200)', 'SM-X200; wv)'))).toBe(true)
  expect(isInsideApp(`${ANDROID} [FB_IAB/FB4A;FBAV/450.0;]`)).toBe(true)
})

test('isStandalone', () => {
  expect(isStandalone(true, undefined)).toBe(true)
  expect(isStandalone(false, true)).toBe(true)
  expect(isStandalone(false, false)).toBe(false)
  expect(isStandalone(false, undefined)).toBe(false)
})

test('in a browser the welcome page comes first, until somebody goes on from it', () => {
  const visit = { standalone: false, entered: false }
  expect(opensWith({ kind: 'ipad', ...visit })).toBe('welcome')
  // Where the data stays, only it knows whether somebody already plays.
  expect(opensWith({ kind: 'other', ...visit })).toBe('ask')
  expect(opensWith({ kind: 'phone', ...visit })).toBe('ask')
  for (const kind of ['ipad', 'phone', 'other'] as const) {
    expect(opensWith({ kind, standalone: false, entered: true })).toBe('app')
    expect(opensWith({ kind, standalone: true, entered: false })).toBe('app')
  }
})
