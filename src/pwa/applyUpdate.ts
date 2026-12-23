/** How long a waiting worker gets to take over before the page reloads anyway. */
export const UPDATE_TIMEOUT_MS = 3000

interface WaitingWorker extends EventTarget {
  readonly state: string
  postMessage(message: unknown): void
}

/**
 * Switches to the new version. Always ends in a reload: on a first launch no
 * worker controls the page, so the new one is already active, nothing is
 * waiting, and the browser never reports a change of controller.
 */
export function applyUpdate(
  registration: { readonly waiting: WaitingWorker | null } | null,
  reload: () => void,
): void {
  const worker = registration?.waiting
  if (!worker) {
    reload()
    return
  }
  let done = false
  const finish = () => {
    if (done) return
    done = true
    clearTimeout(timer)
    reload()
  }
  const timer = setTimeout(finish, UPDATE_TIMEOUT_MS)
  worker.addEventListener('statechange', () => {
    if (worker.state === 'activated') finish()
  })
  worker.postMessage({ type: 'SKIP_WAITING' })
}
