export interface Unlockable {
  unlock(): Promise<void>
  needsUnlock(): boolean
  markLocked(): void
}

/**
 * Spec §4.1: iOS plays audio and speech only after a user gesture. The first
 * tap anywhere unlocks; returning from the background locks again, so the
 * next tap unlocks again.
 */
export function installAudioUnlock(
  doc: EventTarget & { visibilityState: string },
  engine: Unlockable,
): void {
  doc.addEventListener(
    'pointerdown',
    () => {
      if (engine.needsUnlock()) {
        engine.unlock().catch(() => {
          // The engine records its own errors.
        })
      }
    },
    { capture: true },
  )
  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState === 'visible') engine.markLocked()
  })
}
