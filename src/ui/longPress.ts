/** Spec §5.4: the parent area opens after a 2-second press on the parent icon. */
export const PARENT_HOLD_MS = 2000

export interface LongPress {
  down(): void
  up(): void
  cancel(): void
}

/** Calls onFire once when a press is held for `ms`. Releasing or cancelling earlier does nothing. */
export function createLongPress(ms: number, onFire: () => void): LongPress {
  let timer: ReturnType<typeof setTimeout> | undefined

  function clear() {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  return {
    down() {
      clear()
      timer = setTimeout(() => {
        timer = undefined
        onFire()
      }, ms)
    },
    up: clear,
    cancel: clear,
  }
}
