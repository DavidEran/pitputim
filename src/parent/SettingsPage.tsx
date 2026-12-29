import { useEffect, useState, type ReactNode } from 'react'
import { updateChild, updateSettings } from '../db/store'
import type { Category, Gender, PracticeScope, Settings } from '../db/types'
import { getErrors } from '../platform/errors'
import { readDevice } from '../platform/device'
import { browserStore } from '../platform/kv'
import { buildReport } from '../platform/report'
import { keepStorage, storageStatus, type StorageStatus } from '../platform/storage'
import { CATEGORY_NAMES } from './data'
import type { PageProps } from './nav'
import { Choice, PageFrame, TextField } from './parts'

const YES_NO = [
  { value: true, text: 'כן' },
  { value: false, text: 'לא' },
]

const numbers = (values: number[], text = (n: number) => String(n)) => values.map((value) => ({ value, text: text(value) }))

export function SettingsPage({ data, nav }: PageProps) {
  const { child } = data
  const { settings } = child
  const save = (change: Partial<Settings>) => nav.attempt(() => updateSettings(child, change))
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
    <PageFrame nav={nav} title="הגדרות">
      <section className="panel">
        <h2>מי משחק?</h2>
        {row(
          'שם',
          <TextField label="שם" optional value={child.name} onSave={(name) => nav.attempt(() => updateChild(child, { name }))} />,
          'לא חובה. נשמר רק באייפד הזה.',
        )}
        {row(
          'בן או בת',
          <Choice<Gender>
            label="בן או בת"
            value={child.gender}
            options={[
              { value: 'boy', text: 'בן' },
              { value: 'girl', text: 'בת' },
            ]}
            onChange={(gender) => nav.attempt(() => updateChild(child, { gender }))}
          />,
        )}
      </section>

      <section className="panel">
        <h2>אילו מילים במשחק?</h2>
        <ScopeSetting data={data} scope={settings.practiceScope} onChange={(practiceScope) => save({ practiceScope })} />
      </section>

      <section className="panel">
        <h2>במשחקים</h2>
        {row(
          'להמליץ על "הכרות" למילים חדשות',
          <Choice label="הכרות" value={settings.teachByDefault} options={YES_NO} onChange={(teachByDefault) => save({ teachByDefault })} />,
          'אם מכירים את המילים גם מכרטיסיות אמיתיות, אפשר לוותר.',
        )}
        {row(
          'לעצור ולשאול "מה זה?"',
          <Choice label="מה זה" value={settings.namingPrompt} options={YES_NO} onChange={(namingPrompt) => save({ namingPrompt })} />,
          'הכרטיסייה גדלה, אתם שואלים, ואחרי כמה שניות נשמעת המילה.',
        )}
        {settings.namingPrompt &&
          row(
            'כמה זמן לחכות לתשובה',
            <Choice
              label="כמה זמן לחכות"
              value={settings.namingPauseMs}
              options={numbers([2000, 3000, 4000, 6000], (n) => `${n / 1000} שניות`)}
              onChange={(namingPauseMs) => save({ namingPauseMs })}
            />,
          )}
        {row(
          '"מצא": כמה מילים בכל משחק',
          <Choice
            label="כמה מילים"
            value={settings.findWordsPerRun}
            options={numbers([5, 8, 10, 12])}
            onChange={(findWordsPerRun) => save({ findWordsPerRun })}
          />,
        )}
        {row(
          '"מצא": כמה כרטיסיות על המסך',
          <Choice
            label="כמה כרטיסיות"
            value={settings.findOptions}
            options={[2, 3, 4].map((value) => ({ value: value as 2 | 3 | 4, text: String(value) }))}
            onChange={(findOptions) => save({ findOptions })}
          />,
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
          '"פאזל": כמה חלקים',
          <Choice
            label="כמה חלקים"
            value={settings.puzzlePieces}
            options={[
              { value: 'auto' as const, text: 'אוטומטי' },
              { value: 4 as const, text: '4' },
              { value: 6 as const, text: '6' },
              { value: 9 as const, text: '9' },
            ]}
            onChange={(puzzlePieces) => save({ puzzlePieces })}
          />,
          'אוטומטי: עולה אחרי שני פאזלים בלי עזרה.',
        )}
        {row(
          '"פאזל": תמונה חלשה ברקע',
          <Choice label="תמונה ברקע" value={settings.puzzleGhost} options={YES_NO} onChange={(puzzleGhost) => save({ puzzleGhost })} />,
        )}
      </section>

      <StorageAndHelp />
    </PageFrame>
  )
}

/** Automatic, or a choice of sets and kinds of words (spec §8.1). */
function ScopeSetting({
  data,
  scope,
  onChange,
}: {
  data: PageProps['data']
  scope: PracticeScope
  onChange: (scope: PracticeScope) => void
}) {
  const custom = scope.mode === 'custom' ? scope : null
  const flip = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item])
  const chip = (key: string, text: string, on: boolean, onClick: () => void) => (
    <button key={key} type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>
      {text}
    </button>
  )
  return (
    <>
      <Choice
        label="אילו מילים"
        value={scope.mode}
        options={[
          { value: 'auto' as const, text: 'אוטומטי' },
          { value: 'custom' as const, text: 'לבחור לבד' },
        ]}
        onChange={(mode) => onChange(mode === 'auto' ? { mode } : { mode, setIds: [], categories: [] })}
      />
      {custom ? (
        <>
          <p className="field-title">סטים</p>
          <div className="chips">
            {chip('all', 'כולם', custom.setIds.length === 0, () => onChange({ ...custom, setIds: [] }))}
            {data.sets.map((s) =>
              chip(s.id, s.name, custom.setIds.includes(s.id), () => onChange({ ...custom, setIds: flip(custom.setIds, s.id) })),
            )}
          </div>
          <p className="field-title">סוגי מילים</p>
          <div className="chips">
            {chip('all', 'הכול', custom.categories.length === 0, () => onChange({ ...custom, categories: [] }))}
            {(Object.keys(CATEGORY_NAMES) as Category[]).map((c) =>
              chip(c, CATEGORY_NAMES[c], custom.categories.includes(c), () =>
                onChange({ ...custom, categories: flip(custom.categories, c) }),
              ),
            )}
          </div>
          <p className="note">
            {data.snapshot.inPlay.length
              ? `${data.snapshot.inPlay.length} מילים במשחק.`
              : 'אין מילים שמתאימות לבחירה הזו, ולכן אין במה לשחק.'}
          </p>
        </>
      ) : (
        <p className="note">הסט החדש ביותר, סטים שסימנתם "תמיד", וחזרה על מילים ישנות. החלשות יותר חוזרות יותר.</p>
      )}
    </>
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
