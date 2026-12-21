export interface Unlockable {
  unlock(): Promise<void>
  needsUnlock(): boolean
  markLocked(): void
}

/**
 * Events that count as a user activation in the HTML spec. A touch's
 * pointerdown does not (it may turn into a scroll), so it is left out.
 */
const ACTIVATION_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'] as const

/**
 * Spec §4.1: iOS plays audio and speech only after a user gesture. Each tap
 * unlocks until audio is actually running, so a gesture the browser didn't
 * accept is retried on the next one. Returning from the background locks
 * again, so the next tap unlocks again.
 */
export function installAudioUnlock(
  doc: EventTarget & { visibilityState: string },
  engine: Unlockable,
): void {
  const onGesture = () => {
    if (engine.needsUnlock()) {
      engine.unlock().catch(() => {
        // The engine records its own errors.
      })
    }
  }
  for (const type of ACTIVATION_EVENTS) doc.addEventListener(type, onGesture, { capture: true })
  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState === 'visible') engine.markLocked()
  })
}
