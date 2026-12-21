import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { audio } from '../../audio/audio'
import { formatPeak } from '../../audio/level'
import { startRecording, WORD_MAX_MS, type Recording, type RecordingSession } from '../../audio/recorder'
import { describeError } from '../../platform/errors'
import { useCheck } from '../useDiagnostics'

type Phase = 'idle' | 'starting' | 'recording' | 'stopping'

const LABELS: Record<Phase, string> = {
  idle: '🎙️ החזיקו כדי להקליט',
  starting: 'מפעילים את המיקרופון…',
  recording: '🔴 מקליט… שחררו בסוף המילה',
  stopping: 'שומרים…',
}

/** Check b: record a word from the microphone and play it back. */
export function MicCheck() {
  const { setFacts } = useCheck('b')
  const [phase, setPhase] = useState<Phase>('idle')
  const [recording, setRecording] = useState<Recording | null>(null)
  const [hint, setHint] = useState('')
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
    if (phaseRef.current !== 'idle') return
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
      setFacts({
        mime: rec.mime || '(none)',
        sizeKB: (rec.blob.size / 1024).toFixed(1),
        recordMs: String(rec.durationMs),
        micReleased: rec.tracksEnded ? 'yes' : 'no',
        decode: 'not played yet',
        player: 'not played yet',
      })
    } catch (err) {
      setFacts({ error: describeError(err) })
    } finally {
      go('idle')
    }
  }

  async function play() {
    if (!recording) return
    // Recording can leave the audio context suspended on iOS; this tap may resume it.
    const before = audio.contextState()
    try {
      if (before !== 'running') await audio.unlock()
      const { durationMs, peakDb } = await audio.playBlob(recording.blob)
      const ctxNote = before === 'running' ? '' : ` (ctx was ${before})`
      setFacts({ decode: `ok ${durationMs} ms, peak ${formatPeak(peakDb)}${ctxNote}` })
    } catch (err) {
      setFacts({ decode: `error ${err instanceof Error ? err.name : String(err)}` })
    }
  }

  async function playWithPlayer() {
    if (!recording) return
    const r = await audio.playBlobWithElement(recording.blob)
    setFacts({ player: `${r.outcome} ${r.ms} ms${r.error ? `, ${r.error}` : ''}` })
  }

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
      <button type="button" className="button" disabled={!recording || phase !== 'idle'} onClick={play}>
        ▶ השמעה
      </button>
      <button type="button" className="button" disabled={!recording || phase !== 'idle'} onClick={playWithPlayer}>
        ▶ השמעה בנגן רגיל
      </button>
      {hint && <p className="hint">{hint}</p>}
    </>
  )
}
