import { useState } from 'react'
import { createChild, unspoken } from '../db/store'
import type { WorldId } from '../db/types'
import { addStarter, STARTER_SPEAKS } from '../library/starter'
import { RestoreBackup } from '../parent/BackupPage'
import { keepStorage } from '../platform/storage'
import { WorldPicker } from '../ui/WorldPicker'

/** The first screen in a new install (spec §5.5). Everything here can be changed later. If the app chose the words, `onDone` gets those that somebody has to record. */
export function FirstRun({ onDone }: { onDone: (record?: string[]) => void }) {
  const [name, setName] = useState('')
  const [worlds, setWorlds] = useState<WorldId[]>([])
  const [restoring, setRestoring] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<unknown>()
  if (failure) throw failure

  async function start(now: boolean) {
    setSaving(true)
    // Asked first, straight from the tap. The answer is shown in Settings.
    void keepStorage()
    try {
      const { settings } = await createChild({ name, worlds })
      onDone(now ? await unspoken(await addStarter(), settings) : undefined)
    } catch (e) {
      setFailure(e)
    }
  }

  return (
    <div className="parent-area">
      <main className="page setup">
        <div className="page-body">
          <h1>ברוכים הבאים לפטפוטים</h1>
          <p className="lead">לומדים מילים חדשות יחד, עם כרטיסיות ומשחקים קצרים.</p>
          <section className="panel">
            <div className="setting">
              <span>
                מי משחק?
                <small>לא חובה. השם נשמר רק במכשיר הזה.</small>
              </span>
              <input
                type="text"
                className="text-field"
                aria-label="שם"
                placeholder="שם"
                value={name}
                maxLength={40}
                autoComplete="off"
                enterKeyHint="done"
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
            </div>
            <div className="setting column">
              <span>
                מה אוהבים?
                <small>אפשר לבחור כמה. מכאן באות הדמות, החגיגה בסוף והדף הראשון באלבום המדבקות.</small>
              </span>
              <WorldPicker worlds={worlds} onChange={setWorlds} />
            </div>
          </section>
          {restoring ? (
            <RestoreBackup />
          ) : (
            <button type="button" className="link-button" onClick={() => setRestoring(true)}>
              יש לי קובץ גיבוי
            </button>
          )}
        </div>
        <footer className="page-foot">
          <span className="foot-note">{STARTER_SPEAKS ? '6 מילים מוכנות, עם קול. אפשר להקליט אותן בקול שלכם אחר כך.' : '6 מילים מוכנות: מקליטים אותן בקול שלכם, ומשחקים.'}</span>
          <button type="button" className="button" disabled={saving} onClick={() => void start(false)}>
            לבחור כרטיסיות לבד
          </button>
          <button type="button" className="button primary wide" disabled={saving} onClick={() => void start(true)}>
            מתחילים עכשיו
          </button>
        </footer>
      </main>
    </div>
  )
}
