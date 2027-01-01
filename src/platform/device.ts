import { storageKey } from './address'

/** sessionStorage key: somebody went on from the welcome page, so it doesn't come back in this tab. */
export const ENTERED_KEY = storageKey('continueInBrowser')

export type DeviceKind = 'ipad' | 'phone' | 'other'

/**
 * iPadOS Safari reports a Mac user agent ("desktop-class browsing"), so a Mac UA
 * with more than one touch point is an iPad. Older iPads still say "iPad".
 */
export function isIPad(userAgent: string, maxTouchPoints: number): boolean {
  if (/iPad/.test(userAgent)) return true
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1
}

/** Between the widest phones (about 480) and the smallest tablets (600, or less when everything on them is set to be larger). */
const TABLET_WIDTH = 540

/** A screen in the hand that is too narrow for the games, however it is held. */
export const isPhone = (userAgent: string, maxTouchPoints: number, width: number, height: number): boolean =>
  Math.min(width, height) < TABLET_WIDTH && (maxTouchPoints > 0 || /iPhone|Android/.test(userAgent))

/** A window inside another app, such as Facebook's. What is stored there isn't in the real browser, and may be gone tomorrow. */
export const isInsideApp = (userAgent: string): boolean => /FBAN|FBAV|Instagram|; wv\)/.test(userAgent)

/** On an iPad only Safari adds to the home screen in the way that the welcome page shows. */
export const isNotSafari = (userAgent: string): boolean => /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(userAgent) || isInsideApp(userAgent)

/** True when running as a home-screen app rather than in a browser tab. */
export function isStandalone(standaloneMedia: boolean, navigatorStandalone: boolean | undefined): boolean {
  return standaloneMedia || navigatorStandalone === true
}

/**
 * What opens first (spec §5.5). From the home screen the app. In a browser the welcome page, until somebody goes on
 * from it. On an iPad it comes back with every visit, since what is stored in Safari doesn't last. Elsewhere it
 * doesn't, once somebody played there: 'ask' means that only the stored data can tell.
 */
export function opensWith({ kind, standalone, entered }: { kind: DeviceKind; standalone: boolean; entered: boolean }): 'app' | 'welcome' | 'ask' {
  if (standalone || entered) return 'app'
  return kind === 'ipad' ? 'welcome' : 'ask'
}

/** Reads the current device. In development, `?ipad` and `?phone` in the URL pretend to be one. */
export function readDevice(): { kind: DeviceKind; standalone: boolean } {
  const nav = navigator as Navigator & { standalone?: boolean }
  const asked = import.meta.env.DEV ? new URLSearchParams(location.search) : undefined
  const points = nav.maxTouchPoints ?? 0
  const ipad = asked?.has('ipad') || isIPad(nav.userAgent, points)
  const phone = asked?.has('phone') || isPhone(nav.userAgent, points, screen.width, screen.height)
  return {
    kind: ipad ? 'ipad' : phone ? 'phone' : 'other',
    standalone: isStandalone(matchMedia('(display-mode: standalone)').matches, nav.standalone),
  }
}
