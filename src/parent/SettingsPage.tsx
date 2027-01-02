import { CONTACT } from '../contact'
import { useEffect, useState, type ReactNode } from 'react'
import { setParentLock, updateSettings } from '../db/store'
import type { Settings } from '../db/types'
import { FEWEST, lengthOf, LENGTHS, MOST } from '../engine/length'
import { VOICED } from '../library/voice'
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
        <h2>זכר או נקבה</h2>
        {row(
          'איזו צורה מתרגלים?',
          <Choice<Settings['verbForms']>
            label="צורת הפעלים"
            value={settings.verbForms}
            options={VERB_FORMS}
            onChange={(verbForms) => save({ verbForms })}
          />,
          'בפעולות וברגשות. זכר: ישן, שמח. נקבה: ישנה, שמחה. צורה אחת קלה יותר להתחלה.',
        )}
      </section>

      <LengthPanel length={settings.length} onChange={(length) => save({ length })} />

      <section className="panel">
        <h2>משחקים</h2>
        {VOICED.length > 0 &&
          row(
            'כרטיסייה שלא הקלטתם: מי אומר אותה?',
            <Choice
              label="מי אומר כרטיסייה בלי הקלטה"
              value={settings.readyVoice}
              options={[
                { value: true, text: 'קול מוכן' },
                { value: false, text: 'אתם, בזמן המשחק' },
              ]}
              onChange={(readyVoice) => save({ readyVoice })}
            />,
            'הקלטה שלכם קודמת לשניהם. בעמוד של כל כרטיסייה אפשר לבחור אחרת.',
          )}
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
          '"פאזל": תמונה חלשה ברקע',
          <Choice label="תמונה ברקע" value={settings.puzzleGhost} options={YES_NO} onChange={(puzzleGhost) => save({ puzzleGhost })} />,
          'עוזרת לדעת איפה לשים כל חלק. את מספר החלקים בוחרים לפני כל פאזל.',
        )}
      </section>

      <section className="panel">
        <h2>אזור ההורים</h2>
        {row(
          'נעילה: נכנסים רק בלחיצה ארוכה',
          <Choice label="נעילה" value={data.locked} options={YES_NO} onChange={(locked) => nav.attempt(() => setParentLock(locked))} />,
          'מונעת כניסה בטעות. לוחצים ומחזיקים שתי שניות עד שהטבעת מתמלאת. חל על כל מי שמשחק במכשיר הזה.',
        )}
      </section>

      <StorageAndHelp />
    </PageFrame>
  )
}

/** One length for all the games, by name or by number (spec §5.2). */
function LengthPanel({ length, onChange }: { length: number; onChange: (length: number) => void }) {
  const named = Object.values(LENGTHS).includes(length)
  const [custom, setCustom] = useState(!named)
  /** How often a child who is right nine times out of ten ends such a game without a mistake. */
  const perfect = (n: number) => Math.round(100 * 0.9 ** n)
  const { short, medium, long } = LENGTHS
  return (
    <section className="panel">
      <h2>כמה ארוך כל משחק?</h2>
      <div className="length-choice">
        <Choice
          label="אורך המשחקים"
          value={custom ? 0 : length}
          options={[
            { value: short, text: `קצר · ${short}` },
            { value: medium, text: `בינוני · ${medium}` },
            { value: long, text: `ארוך · ${long}` },
            { value: 0, text: 'מספר אחר' },
          ]}
          onChange={(value) => {
            setCustom(value === 0)
            if (value) onChange(value)
          }}
        />
        {custom && (
          <div className="stepper" role="group" aria-label="מספר השאלות">
            <button type="button" aria-label="פחות" disabled={length <= FEWEST} onClick={() => onChange(length - 1)}>
              −
            </button>
            <b aria-live="polite">{length}</b>
            <button type="button" aria-label="יותר" disabled={length >= MOST} onClick={() => onChange(length + 1)}>
              +
            </button>
          </div>
        )}
      </div>
      <ul className="length-table">
        <li>
          <b>{lengthOf('find', length)}</b> שאלות ב"מצא", בועות, פנס, נכון / לא נכון ומה שייך לאן
        </li>
        <li>
          <b>{lengthOf('teach', length)}</b> כרטיסיות בהכרות
        </li>
        <li>
          <b>{lengthOf('missing', length)}</b> סיבובים ב"מה חסר?" וב"מי מסתתר?", שבהם כל שאלה לוקחת יותר זמן
        </li>
        <li>
          <b>{lengthOf('race', length)}</b> צעדים במירוץ
        </li>
      </ul>
      <p className="note">
        כשיש מעט מילים, המשחק עשוי להיות קצר יותר. במשחק ארוך קשה יותר לקבל את המדבקה על "בלי אף טעות": מי שעונה נכון 9 פעמים מתוך 10 יקבל אותה
        בערך ב-{perfect(length)}% מהמשחקים של {length} שאלות
        {length > short && `, לעומת ${perfect(short)}% במשחקים של ${short}`}. משחק קצר לא פוגע בלמידה: מה שקובע הוא כמה פעמים פוגשים כל מילה בסך הכול.
      </p>
    </section>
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
          שמירת הנתונים במכשיר
          <small>
            {status &&
              (status.persisted
                ? 'המכשיר לא ימחק את הנתונים גם כשנגמר המקום.'
                : 'המכשיר עלול למחוק נתונים אם לא משתמשים באפליקציה זמן רב. כדאי לגבות.')}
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
      {CONTACT && (
        <p className="note">
          שאלה או רעיון? כותבים לנו: <a href={CONTACT.href}>{CONTACT.text}</a>
        </p>
      )}
      {report && <textarea className="report" readOnly value={report} rows={8} dir="auto" onFocus={(e) => e.currentTarget.select()} />}
      <p className="note">
        הציורים נעשו בשביל פטפוטים. ציורים של חפצים, חיות ומאכלים מבוססים על Noto Emoji של Google, ברישיון Apache 2.0.{' '}
        <a href={`${import.meta.env.BASE_URL}NOTICE.txt`} target="_blank" rel="noreferrer">
          פרטי הרישיון
        </a>
      </p>
      <p className="note" dir="ltr">
        {__APP_VERSION__} ({__BUILD_SHA__})
      </p>
    </section>
  )
}
