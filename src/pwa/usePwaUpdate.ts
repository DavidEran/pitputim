import { useRegisterSW } from 'virtual:pwa-register/react'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'

/**
 * Registers the service worker (call once, at the top of the app) and reports
 * when a new version is waiting. Checks for updates each time the app returns
 * to the foreground, since a home-screen app may stay open for days.
 */
export function usePwaUpdate(): { needRefresh: boolean; update: () => void } {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          registration.update().catch(() => {
            // Offline: try again next time.
          })
        }
      })
    },
    onRegisterError(error: unknown) {
      recordError(browserStore(), 'service-worker', describeError(error))
    },
  })

  return { needRefresh, update: () => void updateServiceWorker(true) }
}
