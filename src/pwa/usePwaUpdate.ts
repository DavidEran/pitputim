import { useRef } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { applyUpdate } from './applyUpdate'

/**
 * Registers the service worker (call once, at the top of the app) and reports
 * when a new version is waiting. Checks for updates each time the app returns
 * to the foreground, since a home-screen app may stay open for days.
 */
export function usePwaUpdate(): { needRefresh: boolean; update: () => void } {
  const registered = useRef<ServiceWorkerRegistration | null>(null)
  const {
    needRefresh: [needRefresh],
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      registered.current = registration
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

  return { needRefresh, update: () => applyUpdate(registered.current, () => window.location.reload()) }
}
