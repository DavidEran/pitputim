import { useRef, useState, type ComponentType } from 'react'
import { readDevice } from '../platform/device'
import { clearErrors, getErrors } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { UpdateBanner } from '../ui/UpdateBanner'
import { CheckCard } from './CheckCard'
import { CameraCheck } from './checks/CameraCheck'
import { IdbCheck } from './checks/IdbCheck'
import { MicCheck } from './checks/MicCheck'
import { PrintCheck } from './checks/PrintCheck'
import { RestoreCheck } from './checks/RestoreCheck'
import { ResumeCheck } from './checks/ResumeCheck'
import { ShareCheck } from './checks/ShareCheck'
import { StandaloneCheck } from './checks/StandaloneCheck'
import { StorageCheck } from './checks/StorageCheck'
import { TtsCheck } from './checks/TtsCheck'
import { CHECKS, type CheckId } from './checks'
import { buildReport, type ReportEnv } from './report'
import { DiagnosticsProvider, useDiagnostics } from './useDiagnostics'

/** Each check's own controls. Checks without a panel show only their steps and verdict. */
const PANELS: Partial<Record<CheckId, ComponentType>> = {
  a: TtsCheck,
  b: MicCheck,
  c: CameraCheck,
  d: IdbCheck,
  e: StorageCheck,
  f: ShareCheck,
  g: RestoreCheck,
  h: PrintCheck,
  i: ResumeCheck,
  j: StandaloneCheck,
}

interface Props {
  onBack: () => void
  needRefresh: boolean
  update: () => void
}

/** The iPad capability check (spec §16). Stays in the app so other families can test their iPad. */
export function DiagnosticsScreen(props: Props) {
  return (
    <DiagnosticsProvider>
      <DiagnosticsContent {...props} />
    </DiagnosticsProvider>
  )
}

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

function DiagnosticsContent({ onBack, needRefresh, update }: Props) {
  const { state, setDeviceNote, clearResults } = useDiagnostics()
  const [message, setMessage] = useState('')
  const reportRef = useRef<HTMLTextAreaElement>(null)
  const report = buildReport(state, reportEnv(), getErrors(browserStore()))
  const canShare = typeof navigator.share === 'function'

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

  async function shareReport() {
    try {
      await navigator.share({ title: 'פטפוטים: דוח בדיקת התאמה', text: report })
    } catch {
      // Cancelled or unavailable: copying still works.
    }
  }

  function resetResults() {
    if (confirm('לאפס את כל התוצאות?')) {
      clearErrors(browserStore())
      clearResults()
      setMessage('')
    }
  }

  return (
    <main className="parent-screen diagnostics">
      <header className="diag-header">
        <button type="button" className="button" onClick={onBack}>
          חזרה
        </button>
        <h1>בדיקת התאמה לאייפד</h1>
      </header>
      <UpdateBanner needRefresh={needRefresh} update={update} />
      <p className="diag-intro">
        כאן בודקים שהאייפד עושה את כל מה שפטפוטים צריכה. עברו על הבדיקות מהאפליקציה שבמסך הבית, סמנו
        בכל אחת אם עבדה, ובסוף העתיקו את הדוח. התוצאות נשמרות גם אם סוגרים את האפליקציה.
      </p>
      <label className="device-note">
        דגם האייפד וגרסת iPadOS (לא חובה)
        <input
          value={state.deviceNote}
          onChange={(e) => setDeviceNote(e.target.value)}
          placeholder="למשל: iPad Air 5, iPadOS 18.2"
        />
      </label>
      {CHECKS.map((meta) => {
        const Panel = PANELS[meta.id]
        return (
          <CheckCard key={meta.id} meta={meta}>
            {Panel ? <Panel /> : null}
          </CheckCard>
        )
      })}
      <section className="report">
        <h2>הדוח</h2>
        <textarea ref={reportRef} readOnly value={report} rows={14} dir="auto" />
        <div className="report-actions">
          <button type="button" className="button primary" onClick={copyReport}>
            העתקת הדוח
          </button>
          {canShare && (
            <button type="button" className="button" onClick={shareReport}>
              שיתוף הדוח
            </button>
          )}
          <button type="button" className="button" onClick={resetResults}>
            איפוס תוצאות
          </button>
        </div>
        {message && <p className="hint">{message}</p>}
      </section>
    </main>
  )
}
