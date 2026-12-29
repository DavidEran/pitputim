import { describeError } from '../platform/errors'
import { encodeWav } from './wav'

export interface PlayerResult {
  outcome: 'ended' | 'interrupted' | 'error' | 'timeout'
  ms: number
  error?: string
}

/** The part of HTMLAudioElement the player uses. */
export interface MediaElementLike {
  src: string
  readonly paused: boolean
  readonly error: { code: number } | null
  onended: ((...args: never[]) => unknown) | null
  onerror: ((...args: never[]) => unknown) | null
  play(): Promise<void>
  pause(): void
}

interface PlayerDeps {
  element: () => MediaElementLike
  createUrl: (blob: Blob) => string
  revokeUrl: (url: string) => void
}

/** Recordings last at most 8 s (spec §4.1), so a clip that hasn't ended by now is stuck. */
const WATCHDOG_MS = 10000

/**
 * Plays clips through one audio element. iOS lets an element play without a tap
 * only after it has played once inside a tap, so every clip reuses the same
 * element, and prime() plays a moment of silence on it.
 */
export function createPlayer(deps: PlayerDeps) {
  let el: MediaElementLike | null = null
  let primed = false
  let interrupt: (() => void) | null = null
  const element = () => (el ??= deps.element())

  return {
    isPrimed: (): boolean => primed,

    /** Must run inside a tap. Does nothing while a clip plays. */
    async prime(): Promise<void> {
      if (primed || interrupt || !element().paused) return
      const url = deps.createUrl(encodeWav(new Float32Array(1200), 24000))
      try {
        element().src = url
        await element().play()
        primed = true
      } catch {
        // Refused: the next tap tries again.
      } finally {
        deps.revokeUrl(url)
      }
    },

    /** Stops the clip that is playing, which then counts as interrupted. */
    stop: (): void => interrupt?.(),

    /** Plays a clip from its start. A clip already playing is interrupted. Always settles. */
    play(blob: Blob): Promise<PlayerResult> {
      interrupt?.()
      const audio = element()
      const url = deps.createUrl(blob)
      const start = performance.now()
      return new Promise((resolve) => {
        const settle = (outcome: PlayerResult['outcome'], error?: string) => {
          if (interrupt !== onInterrupt) return
          interrupt = null
          clearTimeout(timer)
          audio.onended = null
          audio.onerror = null
          audio.pause()
          deps.revokeUrl(url)
          resolve({ outcome, ms: Math.round(performance.now() - start), ...(error ? { error } : {}) })
        }
        const onInterrupt = () => settle('interrupted')
        const timer = setTimeout(() => settle('timeout'), WATCHDOG_MS)
        interrupt = onInterrupt
        audio.onended = () => settle('ended')
        audio.onerror = () => settle('error', audio.error ? `media error ${audio.error.code}` : 'media error')
        audio.src = url
        audio.play().then(
          () => {
            primed = true
          },
          (e: unknown) => settle('error', describeError(e)),
        )
      })
    },
  }
}
