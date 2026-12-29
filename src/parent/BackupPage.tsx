import { useEffect, useState } from 'react'
import { buildBackup, readBackup, restoreBackup, type Backup, type BackupCounts, type RestoreError } from '../backup/backup'
import { markBackedUp } from '../db/store'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { canShareFile, shareFile } from '../platform/share'
import type { PageProps } from './nav'
import { PageFrame } from './parts'

const countsText = (c: BackupCounts): string =>
  [
    `סטים: ${c.sets}`,
    `מילים: ${c.words}`,
    `צילומים: ${c.photos}`,
    `הקלטות: ${c.recordings}`,
    `ימי משחק: ${c.playDays}`,
  ].join(' · ')

export function BackupPage({ nav }: PageProps) {
  return (
    <PageFrame nav={nav} title="גיבוי ושחזור">
      <SaveBackup nav={nav} />
      <section className="panel">
        <h2>שחזור מגיבוי</h2>
        <p className="note">מה ששמור עכשיו באפליקציה יוחלף במה שבקובץ. אם יש כאן משהו חשוב, גבו אותו קודם.</p>
        <RestoreBackup />
      </section>
    </PageFrame>
  )
}

/** In two taps: the share sheet has to open straight from a tap, so the file is built before it. */
function SaveBackup({ nav }: Pick<PageProps, 'nav'>) {
  const [state, setState] = useState<{ file: File; counts: BackupCounts; now: number } | 'building'>()
  const [message, setMessage] = useState('')
  const [url, setUrl] = useState('')
  const ready = state && state !== 'building' ? state : null

  useEffect(() => {
    if (!ready) return
    const next = URL.createObjectURL(ready.file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [ready])

  const build = () => {
    setState('building')
    setMessage('')
    nav.attempt(async () => {
      try {
        const now = Date.now()
        setState({ ...(await buildBackup(now)), now })
      } catch (e) {
        setState(undefined)
        throw e
      }
    })
  }

  const done = (now: number) => {
    setMessage('הגיבוי נשמר.')
    nav.attempt(() => markBackedUp(now))
  }

  const download = (now: number, label: string) => (
    <a className="button primary" href={url} download={ready?.file.name} onClick={() => done(now)}>
      {label}
    </a>
  )

  return (
    <section className="panel">
      <h2>גיבוי</h2>
      <p className="note">הכול בקובץ אחד: כרטיסיות, צילומים, הקלטות, התקדמות ומדבקות. שמרו אותו ב"קבצים" או שלחו לעצמכם, פעם בשבוע.</p>
      {ready ? (
        <>
          <p>{countsText(ready.counts)}</p>
          <div className="toolbar">
            {canShareFile(ready.file) ? (
              <>
                <button
                  type="button"
                  className="button primary"
                  onClick={async () => {
                    const outcome = await shareFile(ready.file)
                    if (outcome === 'shared') done(ready.now)
                    if (outcome === 'failed') setMessage('השיתוף לא הצליח. נסו "הורדה".')
                  }}
                >
                  שמירה או שליחה
                </button>
                {message.includes('לא הצליח') && download(ready.now, 'הורדה')}
              </>
            ) : (
              download(ready.now, 'הורדת הקובץ')
            )}
          </div>
        </>
      ) : (
        <button type="button" className="button primary" disabled={state === 'building'} onClick={build}>
          {state === 'building' ? 'מכין…' : 'הכנת גיבוי'}
        </button>
      )}
      {message && (
        <p className="note" role="status">
          {message}
        </p>
      )}
    </section>
  )
}

const PROBLEM: Record<RestoreError, string> = {
  'not-a-backup': 'זה לא קובץ גיבוי של פטפוטים.',
  'newer-version': 'הגיבוי נוצר בגרסה חדשה יותר. עדכנו את האפליקציה ונסו שוב.',
  damaged: 'הקובץ פגום וחסרים בו חלקים. שום דבר לא השתנה.',
}

/** Picks a backup, shows what is in it, and replaces everything after a confirmation. */
export function RestoreBackup() {
  const [backup, setBackup] = useState<Backup>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function pick(file: File | undefined) {
    if (!file) return
    setBackup(undefined)
    setMessage('')
    try {
      const result = readBackup(new Uint8Array(await file.arrayBuffer()))
      if (result.ok) setBackup(result.backup)
      else setMessage(PROBLEM[result.error])
    } catch (e) {
      setMessage(`לא הצלחנו לקרוא את הקובץ (${describeError(e)}).`)
    }
  }

  async function restore() {
    if (!backup) return
    setBusy(true)
    try {
      await restoreBackup(backup)
      // Everything on screen came from the old data.
      location.reload()
    } catch (e) {
      recordError(browserStore(), 'restore', describeError(e))
      setBusy(false)
      setMessage(`השחזור לא הצליח ושום דבר לא השתנה (${describeError(e)}).`)
    }
  }

  return (
    <div className="restore">
      {backup ? (
        <>
          <p>
            <b>גיבוי מ-{new Date(backup.createdAt).toLocaleDateString('he-IL')}</b>
            <br />
            {countsText(backup.counts)}
          </p>
          <div className="toolbar">
            <button type="button" className="button danger solid" disabled={busy} onClick={restore}>
              {busy ? 'משחזר…' : 'להחליף הכול בגיבוי הזה'}
            </button>
            <button type="button" className="button" disabled={busy} onClick={() => setBackup(undefined)}>
              ביטול
            </button>
          </div>
        </>
      ) : (
        <label className="button">
          {/* No type filter: the iPad doesn't know this kind of file, and would gray it out. */}
          <input
            type="file"
            className="file-input"
            onChange={(e) => {
              void pick(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          בחירת קובץ גיבוי
        </label>
      )}
      {message && <p className="problem">{message}</p>}
    </div>
  )
}
