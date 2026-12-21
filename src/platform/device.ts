/** sessionStorage key set by the install guide's "continue anyway" link. */
export const CONTINUE_KEY = 'pitputim.continueInBrowser'

/**
 * iPadOS Safari reports a Mac user agent ("desktop-class browsing"), so a Mac UA
 * with more than one touch point is an iPad. Older iPads still say "iPad".
 */
export function isIPad(userAgent: string, maxTouchPoints: number): boolean {
  if (/iPad/.test(userAgent)) return true
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1
}

/** True when running as a home-screen app rather than in a browser tab. */
export function isStandalone(
  standaloneMedia: boolean,
  navigatorStandalone: boolean | undefined,
): boolean {
  return standaloneMedia || navigatorStandalone === true
}

/** Spec §4: an iPad not running standalone opens on the "add to home screen" guide. */
export function shouldShowInstallGuide(d: {
  ipad: boolean
  standalone: boolean
  continued: boolean
}): boolean {
  return d.ipad && !d.standalone && !d.continued
}

/** Reads the current device. In development, `?ipad` in the URL pretends to be an iPad. */
export function readDevice(): { ipad: boolean; standalone: boolean } {
  const nav = navigator as Navigator & { standalone?: boolean }
  const forcedIPad = import.meta.env.DEV && new URLSearchParams(location.search).has('ipad')
  return {
    ipad: forcedIPad || isIPad(nav.userAgent, nav.maxTouchPoints ?? 0),
    standalone: isStandalone(matchMedia('(display-mode: standalone)').matches, nav.standalone),
  }
}
