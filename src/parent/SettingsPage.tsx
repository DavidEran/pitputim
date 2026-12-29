import { useEffect, useState, type ReactNode } from 'react'
import { updateSettings } from '../db/store'
import type { Settings } from '../db/types'
import { getErrors } from '../platform/errors'
import { readDevice } from '../platform/device'
import { browserStore } from '../platform/kv'
import { buildReport } from '../platform/report'
import { keepStorage, storageStatus, type StorageStatus } from '../platform/storage'
import { ofChild, VERB_FORMS } from './data'
import type { PageProps } from './nav'
import { Choice, PageFrame } from './parts'

const YES_NO = [
  { value: true, text: 'כן' },
  { value: false, text: 'לא' },
]

const numbers = (values: number[]) => values.map((value) => ({ value, text: String(value) }))

export function SettingsPage({ data, nav }: PageProps) {
  const { child } = data
  const { settings } = child
  const save = (change: Partial<Settings>) => nav.attempt(() => updateSettings(child.id, change))
  const row = (title: string, control: ReactNode, note?: string) => (
    <div className="setting">
      <span>
        {title}
        {note && <small>{note}</small>}
      </span>
      {control}
    </div>
  )
  return (
    <PageFrame nav={nav} title={ofChild(data, 'הגדרות')} about="כל שינוי נשמר מיד. אפשר גם לא לגעת בכלום: ברירות המחדל מתאימות להתחלה.">
      <section className="panel">
        <h2>פעלים</h2>
        {row(
          'איזו צורה מתרגלים?',
          <Choice<Settings['verbForms']>
            label="צורת הפעלים"
            value={settings.verbForms}
            options={VERB_FORMS}
            onChange={(verbForms) => save({ verbForms })}
          />,
          'זכר: ישן, אוכל. נקבה: ישנה, אוכלת. צורה אחת קלה יותר להתחלה.',
        )}
      </section>

      <section className="panel">
        <h2>משחקים</h2>
        {row(
          '"הכרות": מתי נשמעת מילה שכבר הופיעה?',
          <Choice<Settings['teachSays']>
            label="מתי נשמעת המילה"
            value={settings.teachSays}
            options={[
              { value: 'tap', text: 'רק בהקשה' },
              { value: 'auto', text: 'לבד, אחרי 5 שניות' },
            ]}
            onChange={(teachSays) => save({ teachSays })}
          />,
          'השקט נותן זמן להיזכר ולומר את המילה. בהקשה, אתם מחליטים כמה לחכות. מילה חדשה נשמעת תמיד מיד.',
        )}
        {row(
          '"מצא": כמה מילים בכל משחק',
          <Choice
            label="כמה מילים"
            value={settings.findWordsPerRun}
            options={numbers([5, 8, 10, 12])}
            onChange={(findWordsPerRun) => save({ findWordsPerRun })}
          />,
          `מילים חדשות, ומילים שטעו בהן, מופיעות פעמיים. לכן ${settings.findWordsPerRun} מילים הן עד ${2 * settings.findWordsPerRun} שאלות.`,
        )}
        {row(
          '"מצא": כמה כרטיסיות על המסך',
          <Choice
            label="כמה כרטיסיות"
            value={settings.findOptions}
            options={[2, 3, 4].map((value) => ({ value: value as 2 | 3 | 4, text: String(value) }))}
            onChange={(findOptions) => save({ findOptions })}
          />,
          'יותר כרטיסיות: קשה יותר.',
        )}
        {row(
          '"מירוץ": כמה צעדים עד הסוף',
          <Choice
            label="כמה צעדים"
            value={settings.raceSquares}
            options={numbers([4, 6, 8])}
            onChange={(raceSquares) => save({ raceSquares })}
          />,
        )}
        {row(
          '"פאזל": תמונה חלשה ברקע',
          <Choice label="תמונה ברקע" value={settings.puzzleGhost} options={YES_NO} onChange={(puzzleGhost) => save({ puzzleGhost })} />,
          'עוזרת לדעת איפה לשים כל חלק. את מספר החלקים בוחרים לפני כל פאזל.',
        )}
      </section>

      <StorageAndHelp />
    </PageFrame>
  )
}

function StorageAndHelp() {
  const [status, setStatus] = useState<StorageStatus>()
  const [report, setReport] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    void storageStatus().then(setStatus)
  }, [])

  async function copyReport() {
    const text = buildReport(
      {
        appVersion: `${__APP_VERSION__} (${__BUILD_SHA__})`,
        userAgent: navigator.userAgent,
        screen: `${screen.width}×${screen.height} @${window.devicePixelRatio}x`,
        standalone: readDevice().standalone,
        now: Date.now(),
      },
      getErrors(browserStore()),
    )
    try {
      await navigator.clipboard.writeText(text)
      setMessage('הדוח הועתק. אפשר להדביק אותו בהודעה.')
    } catch {
      setReport(text)
      setMessage('סמנו את הטקסט והעתיקו.')
    }
  }

  return (
    <section className="panel">
      <h2>האפליקציה</h2>
      <div className="setting">
        <span>
          שמירת הנתונים באייפד
          <small>
            {status &&
              (status.persisted
                ? 'האייפד לא ימחק את הנתונים גם כשנגמר המקום.'
                : 'האייפד עלול למחוק נתונים אם לא משתמשים באפליקציה זמן רב. כדאי לגבות.')}
            {status?.usedMb !== undefined && ` תפוסים ${status.usedMb < 1 ? 'פחות מ-1' : Math.round(status.usedMb)} מ"ב.`}
          </small>
        </span>
        {status && !status.persisted && (
          <button type="button" className="button" onClick={() => void keepStorage().then(storageStatus).then(setStatus)}>
            לבקש שמירה קבועה
          </button>
        )}
      </div>
      <div className="setting">
        <span>
          משהו לא עובד?
          <small>הדוח כולל רק את סוג המכשיר, הגרסה והתקלות. אין בו שמות, מילים או תמונות.</small>
        </span>
        <button type="button" className="button" onClick={copyReport}>
          העתקת דוח תקלות
        </button>
      </div>
      {message && <p className="note" role="status">{message}</p>}
      {report && <textarea className="report" readOnly value={report} rows={8} dir="auto" onFocus={(e) => e.currentTarget.select()} />}
      <p className="note" dir="ltr">
        {__APP_VERSION__} ({__BUILD_SHA__})
      </p>
    </section>
  )
}
