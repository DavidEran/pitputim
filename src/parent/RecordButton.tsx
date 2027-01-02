import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { audio } from '../audio/audio'
import { SENTENCE_MAX_MS, startRecording, WORD_MAX_MS, type RecordingSession } from '../audio/recorder'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { MicIcon } from '../ui/icons'

type Phase = 'idle' | 'starting' | 'recording' | 'saving'

const LABEL: Record<Exclude<Phase, 'idle'>, string> = {
  starting: 'רגע…',
  recording: 'עכשיו!',
  saving: 'שומר…',
}

/** Hold to record a word or a sentence, and let go at its end. The text is above the button, where the hand doesn't cover it, with `first` before it. */
export function RecordButton({ sentence, first, onRecorded }: { sentence: boolean; first?: ReactNode; onRecorded: (clip: Blob) => void }) {
  const what = sentence ? 'המשפט' : 'המילה'
  const [phase, setPhase] = useState<Phase>('idle')
  const [problem, setProblem] = useState('')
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
      // Leaving in the middle of a recording must still release the microphone.
      session.current?.stop().catch(() => {})
      session.current = null
    }
  }, [])

  function fail(e: unknown, message: string) {
    recordError(browserStore(), 'recording', describeError(e))
    if (mounted.current) setProblem(message)
  }

  async function press(e: PointerEvent<HTMLButtonElement>) {
    if (phaseRef.current !== 'idle') return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Not an active pointer: the release still reaches the button.
    }
    holding.current = true
    // The microphone would pick up a clip that is still playing.
    audio.stop()
    setProblem('')
    go('starting')
    let started: RecordingSession
    try {
      started = await startRecording(sentence ? SENTENCE_MAX_MS : WORD_MAX_MS)
    } catch (err) {
      go('idle')
      fail(err, 'המיקרופון לא זמין. בדקו בהגדרות המכשיר שהאפליקציה מורשית להשתמש בו.')
      return
    }
    if (!holding.current || !mounted.current) {
      // Released while the permission question was up: nothing was said yet.
      await started.stop().catch(() => {})
      go('idle')
      if (mounted.current) setProblem(`המיקרופון מוכן. מחזיקים את הכפתור כל עוד אומרים את ${what}.`)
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
    go('saving')
    try {
      const recording = await active.stop()
      if (recording.levelError) recordError(browserStore(), 'recording', recording.levelError)
      if (recording.levels?.speechDb === null) {
        if (mounted.current) setProblem('לא נשמע קול. מחזיקים את הכפתור כל עוד מדברים, ומנסים שוב.')
      }
      // Also when the parent has already moved on: the word was said.
      else {
        onRecorded(recording.blob)
        if (recording.levels?.cutStart && mounted.current) {
          setProblem('אולי ההתחלה נחתכה. כדאי להקשיב, ואם צריך להקליט שוב: מחזיקים, ומדברים כשכתוב "עכשיו!".')
        }
      }
    } catch (err) {
      fail(err, 'ההקלטה לא הצליחה. נסו שוב.')
    } finally {
      go('idle')
    }
  }

  return (
    <div className="recorder">
      <p className={problem ? 'problem' : `record-label ${phase}`} role="status">
        {problem || (phase === 'idle' ? <>{first} מחזיקים את הכפתור, אומרים את {what} ומשחררים</> : LABEL[phase])}
      </p>
      <button
        type="button"
        className={`record-button ${phase}`}
        aria-label="הקלטה"
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        onContextMenu={(e) => e.preventDefault()}
      >
        <MicIcon />
      </button>
    </div>
  )
}
