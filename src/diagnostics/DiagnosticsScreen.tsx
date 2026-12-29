import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { audio } from '../audio/audio'
import { startRecording, WORD_MAX_MS, type RecordingSession } from '../audio/recorder'
import { readDevice } from '../platform/device'
import { describeError, getErrors } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { UpdateBanner } from '../ui/UpdateBanner'
import { ANSWER_TEXT, buildReport, type Answer, type CheckRound, type ReportEnv } from './report'

type Phase = 'idle' | 'starting' | 'recording' | 'stopping' | 'playing'

const HOLD_LABEL: Record<Phase, string> = {
  idle: '🎙️ החזיקו כדי להקליט',
  starting: 'מפעילים את המיקרופון…',
  recording: '🔴 מקליט… שחררו בסוף המילה',
  stopping: 'שומרים…',
  playing: '🎙️ החזיקו כדי להקליט',
}

/** Browsers stop counting a tap after about 5 seconds, so a play this late has none, as in a game. */
const NO_TAP_MS = 6000

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function reportEnv(): ReportEnv {
  return {
    appVersion: __APP_VERSION__,
    buildSha: __BUILD_SHA__,
    userAgent: navigator.userAgent,
    screen: `${screen.width}×${screen.height} @${window.devicePixelRatio}x`,
    standalone: readDevice().standalone,
    now: Date.now(),
  }
}

/** The recording check (spec §16): the parents' recordings are the app's only voice. */
export function DiagnosticsScreen({
  onBack,
  needRefresh,
  update,
}: {
  onBack: () => void
  needRefresh: boolean
  update: () => void
}) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [round, setRound] = useState<CheckRound>({ plays: [] })
  const [hint, setHint] = useState('')
  const [message, setMessage] = useState('')
  const phaseRef = useRef<Phase>('idle')
  const holding = useRef(false)
  const session = useRef<RecordingSession | null>(null)
  const mounted = useRef(true)
  const reportRef = useRef<HTMLTextAreaElement>(null)
  const report = buildReport(round, reportEnv(), getErrors(browserStore()))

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
    setMessage('')
    go('starting')
    let started: RecordingSession
    try {
      started = await startRecording(WORD_MAX_MS)
    } catch (err) {
      go('idle')
      setRound({ plays: [], error: describeError(err) })
      setHint('המיקרופון לא זמין. בדקו שאישרתם לאפליקציה להשתמש בו.')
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
      const recording = await active.stop()
      if (mounted.current) setRound({ recording, plays: [] })
    } catch (err) {
      if (mounted.current) setRound({ plays: [], error: describeError(err) })
    } finally {
      go('idle')
    }
  }

  async function listen() {
    const recording = round.recording
    if (!recording || phaseRef.current !== 'idle') return
    const tappedAt = performance.now()
    go('playing')
    setRound({ recording, plays: [] })
    const first = await audio.playClip(recording.blob)
    if (!mounted.current) return
    setRound({ recording, plays: [first] })
    await wait(Math.max(1000, tappedAt + NO_TAP_MS - performance.now()))
    if (!mounted.current) return
    const second = await audio.playClip(recording.blob)
    if (!mounted.current) return
    setRound({ recording, plays: [first, second] })
    go('idle')
  }

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report)
      setMessage('הדוח הועתק.')
    } catch {
      reportRef.current?.focus()
      reportRef.current?.setSelectionRange(0, report.length)
      setMessage('סמנו את הטקסט והעתיקו.')
    }
  }

  const played = round.plays.length === 2

  return (
    <main className="parent-screen diagnostics">
      <header className="diag-header">
        <button type="button" className="button" onClick={onBack}>
          חזרה
        </button>
        <h1>בדיקת הקלטה</h1>
      </header>
      <UpdateBanner needRefresh={needRefresh} update={update} />

      <section className="check-card">
        <ol className="check-steps">
          <li>הגבירו את עוצמת הקול של האייפד.</li>
          <li>החזיקו את הכפתור, אמרו מילה ושחררו.</li>
          <li>הקישו "השמעה" והקשיבו. המילה תישמע פעמיים: מיד, ושוב לבד אחרי כמה שניות.</li>
        </ol>
        <div className="check-panel">
          <button
            type="button"
            className={`button hold-button ${phase === 'recording' ? 'recording' : ''}`}
            disabled={phase === 'playing'}
            onPointerDown={press}
            onPointerUp={release}
            onPointerCancel={release}
            onContextMenu={(e) => e.preventDefault()}
          >
            {HOLD_LABEL[phase]}
          </button>
          <button
            type="button"
            className="button primary"
            disabled={!round.recording || phase !== 'idle'}
            onClick={listen}
          >
            ▶ השמעה
          </button>
          {hint && <p className="hint">{hint}</p>}
          {phase === 'playing' && (
            <p className="now-playing" role="status">
              {round.plays.length === 0 ? 'פעם ראשונה…' : 'עוד פעם, בלי לגעת במסך…'}
            </p>
          )}
        </div>
        {played && (
          <div className="check-answer">
            <h2>איך זה נשמע?</h2>
            <div className="answer-row">
              {(Object.keys(ANSWER_TEXT) as Answer[]).map((answer) => (
                <button
                  key={answer}
                  type="button"
                  className={`button answer ${round.answer === answer ? 'selected' : ''}`}
                  aria-pressed={round.answer === answer}
                  onClick={() => setRound({ ...round, answer })}
                >
                  {ANSWER_TEXT[answer]}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="report">
        <h2>הדוח</h2>
        <textarea ref={reportRef} readOnly value={report} rows={12} dir="auto" />
        <div className="report-actions">
          <button type="button" className="button primary" onClick={copyReport}>
            העתקת הדוח
          </button>
        </div>
        {message && <p className="hint">{message}</p>}
      </section>
    </main>
  )
}
