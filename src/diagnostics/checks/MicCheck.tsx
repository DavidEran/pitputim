import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { audio } from '../../audio/audio'
import { formatPeak } from '../../audio/level'
import { startRecording, WORD_MAX_MS, type Recording, type RecordingSession } from '../../audio/recorder'
import { describeError } from '../../platform/errors'
import type { PlayerResult } from '../../audio/player'
import { useCheck } from '../useDiagnostics'

type Phase = 'idle' | 'starting' | 'recording' | 'stopping'

const LABELS: Record<Phase, string> = {
  idle: '🎙️ החזיקו כדי להקליט',
  starting: 'מפעילים את המיקרופון…',
  recording: '🔴 מקליט… שחררו בסוף המילה',
  stopping: 'שומרים…',
}

type SoundId = '1' | '2' | '3' | '4'

const SOUNDS: { id: SoundId; label: string }[] = [
  { id: '1', label: 'ההקלטה' },
  { id: '2', label: 'צפצוף' },
  { id: '3', label: 'ההקלטה' },
  { id: '4', label: 'צפצוף' },
]

const PAUSE_MS = 1000

/** Browsers stop counting a tap after about 5 seconds, so a sound this late plays without one. */
const NO_TAP_MS = 6000

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function describePlayer(key: string, r: PlayerResult): Record<string, string> {
  return { [key]: `${r.outcome} ${r.ms} ms${r.error ? `, ${r.error}` : ''}` }
}

/**
 * Check b: record a word, then play it back four ways after a single tap. 1 and 2
 * use the audio context, 3 and 4 the audio element. Only a person can tell which
 * were heard, and games play words without a tap of their own.
 */
export function MicCheck() {
  const { result, setFacts, setVerdict } = useCheck('b')
  const [phase, setPhase] = useState<Phase>('idle')
  const [recording, setRecording] = useState<Recording | null>(null)
  const [hint, setHint] = useState('')
  const [playing, setPlaying] = useState<SoundId | 'wait' | null>(null)
  const [heard, setHeard] = useState<SoundId[] | null>(null)
  const phaseRef = useRef<Phase>('idle')
  const holding = useRef(false)
  const session = useRef<RecordingSession | null>(null)
  const mounted = useRef(true)

  function go(next: Phase) {
    phaseRef.current = next
    if (mounted.current) setPhase(next)
  }

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      // Leaving the screen mid-recording must still release the microphone.
      session.current?.stop().catch(() => {})
      session.current = null
    }
  }, [])

  async function press(e: PointerEvent<HTMLButtonElement>) {
    if (phaseRef.current !== 'idle' || playing) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Not an active pointer: the release still reaches the button.
    }
    holding.current = true
    setHint('')
    go('starting')
    let started: RecordingSession
    try {
      started = await startRecording(WORD_MAX_MS)
    } catch (err) {
      go('idle')
      setFacts({ error: describeError(err) })
      return
    }
    if (!holding.current || !mounted.current) {
      // Released while the permission prompt was up: nothing useful was recorded.
      await started.stop().catch(() => {})
      go('idle')
      if (mounted.current) setHint('המיקרופון מוכן. עכשיו לחצו והחזיקו בזמן שאומרים מילה.')
      return
    }
    session.current = started
    go('recording')
  }

  async function release() {
    holding.current = false
    const active = session.current
    if (phaseRef.current !== 'recording' || !active) return
    session.current = null
    go('stopping')
    try {
      const rec = await active.stop()
      if (!mounted.current) return
      setRecording(rec)
      setHeard(null)
      setFacts({
        mime: rec.mime || '(none)',
        sizeKB: (rec.blob.size / 1024).toFixed(1),
        recordMs: String(rec.durationMs),
        micReleased: rec.tracksEnded ? 'yes' : 'no',
        decode: 'not played yet',
        player: 'not played yet',
        heard: 'not answered',
      })
    } catch (err) {
      setFacts({ error: describeError(err) })
    } finally {
      go('idle')
    }
  }

  async function listen() {
    if (!recording || playing) return
    const tappedAt = performance.now()
    setHeard(null)
    setFacts({ heard: 'not answered' })
    // Recording drops the audio context; this tap makes a new one if the document's handler hasn't yet.
    await audio.unlock()

    const steps: Record<SoundId, () => Promise<Record<string, string>>> = {
      '1': async () => {
        const { durationMs, peakDb } = await audio.playBlob(recording.blob)
        return { decode: `ok ${durationMs} ms, peak ${formatPeak(peakDb)} (${audio.describeContext()})` }
      },
      '2': async () => {
        await audio.playTone()
        return {}
      },
      '3': async () => describePlayer('player', await audio.playBlobWithElement(recording.blob)),
      '4': async () => describePlayer('playerTone', await audio.playToneWithElement()),
    }
    for (const { id } of SOUNDS) {
      if (id === '3') {
        setPlaying('wait')
        await wait(Math.max(0, tappedAt + NO_TAP_MS - performance.now()))
      }
      if (!mounted.current) return
      setPlaying(id)
      try {
        setFacts(await steps[id]())
      } catch (err) {
        setFacts({ [id === '1' ? 'decode' : `sound${id}`]: `error ${describeError(err)}` })
      }
      if (!mounted.current) return
      await wait(PAUSE_MS)
    }
    if (!mounted.current) return
    setPlaying(null)
    setHeard([])
  }

  /** The answer also sets the verdict: the app needs one way that plays recordings. */
  function answer(next: SoundId[]) {
    setHeard(next)
    setFacts({ heard: `${next.length ? [...next].sort().join(', ') : 'none'} (${__BUILD_SHA__})` })
    setVerdict(next.includes('1') || next.includes('3') ? 'pass' : 'fail')
  }

  const toggle = (id: SoundId) =>
    answer(heard?.includes(id) ? heard.filter((other) => other !== id) : [...(heard ?? []), id])

  const answeredNone = heard?.length === 0 && result.facts.heard?.startsWith('none')

  return (
    <>
      <button
        type="button"
        className={`button hold-button ${phase === 'recording' ? 'recording' : ''}`}
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        onContextMenu={(e) => e.preventDefault()}
      >
        {LABELS[phase]}
      </button>
      <button
        type="button"
        className="button primary"
        disabled={!recording || phase !== 'idle' || playing !== null}
        onClick={listen}
      >
        ▶ השמעת 4 הצלילים
      </button>
      {playing && (
        <p className="now-playing" role="status">
          {playing === 'wait' ? 'עוד רגע…' : `${playing}. ${SOUNDS.find((s) => s.id === playing)?.label}`}
        </p>
      )}
      {heard && (
        <div className="button-column">
          <p>מה נשמע? סמנו כל מה ששמעתם.</p>
          <div className="phrase-group">
            {SOUNDS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={`button verdict-pass ${heard.includes(id) ? 'selected' : ''}`}
                aria-pressed={heard.includes(id)}
                onClick={() => toggle(id)}
              >
                {id}. {label}
              </button>
            ))}
            <button
              type="button"
              className={`button verdict-fail ${answeredNone ? 'selected' : ''}`}
              aria-pressed={answeredNone}
              onClick={() => answer([])}
            >
              לא נשמע כלום
            </button>
          </div>
        </div>
      )}
      {hint && <p className="hint">{hint}</p>}
    </>
  )
}
