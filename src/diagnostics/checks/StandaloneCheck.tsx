import { useEffect } from 'react'
import { isIPad } from '../../platform/device'
import { summarizeLaunches } from '../store'
import { useCheck, useDiagnostics } from '../useDiagnostics'

/**
 * Check j: the app knows when it runs from the home screen, and Safari keeps
 * separate storage (spec §4.3). Safari's launch log never sees home-screen launches.
 */
export function StandaloneCheck() {
  const { setFacts } = useCheck('j')
  const { state } = useDiagnostics()
  const launches = summarizeLaunches(state.launches)
  const displayMode = matchMedia('(display-mode: standalone)').matches
  const navigatorStandalone = (navigator as Navigator & { standalone?: boolean }).standalone
  const standalone = displayMode || navigatorStandalone === true

  useEffect(() => {
    setFacts({
      displayModeStandalone: String(displayMode),
      navigatorStandalone: String(navigatorStandalone),
      isIPad: String(isIPad(navigator.userAgent, navigator.maxTouchPoints)),
      launchesHere: `standalone ${launches.standalone}, browser ${launches.browser}`,
    })
  }, [setFacts, displayMode, navigatorStandalone, launches.standalone, launches.browser])

  return (
    <p className="standalone-status">
      <span dir="ltr">standalone: {standalone ? 'yes' : 'no'}</span>
      {' · '}
      הפעלות ממסך הבית: {launches.standalone} · בדפדפן: {launches.browser}
    </p>
  )
}
