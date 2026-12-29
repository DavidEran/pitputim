import { useState } from 'react'
import { createChild } from '../db/store'
import type { Gender } from '../db/types'
import { RestoreBackup } from '../parent/BackupPage'
import { Choice } from '../parent/parts'
import { keepStorage } from '../platform/storage'
import { Truck } from '../theme/Truck'

/** The first screen in a new install (spec §5.5). Everything here can be changed later in Settings. */
export function FirstRun({ onDone }: { onDone: () => void }) {
  const [gender, setGender] = useState<Gender>()
  const [name, setName] = useState('')
  const [cards, setCards] = useState<boolean>()
  const [restoring, setRestoring] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<unknown>()
  if (failure) throw failure

  async function start() {
    if (!gender) return
    setSaving(true)
    // Asked first, straight from the tap. The answer is shown in Settings.
    void keepStorage()
    try {
      await createChild({ name, gender, teachByDefault: !cards })
      onDone()
    } catch (e) {
      setFailure(e)
    }
  }

  return (
    <div className="parent-area">
      <main className="page setup">
        <div className="page-body">
          <Truck />
          <h1>ברוכים הבאים לפטפוטים</h1>
          <p className="lead">לומדים מילים חדשות יחד, עם כרטיסיות ומשחקים קצרים.</p>
          <section className="panel">
            <div className="setting">
              <span>מי משחק?</span>
              <Choice<Gender>
                label="בן או בת"
                value={gender}
                options={[
                  { value: 'boy', text: 'בן' },
                  { value: 'girl', text: 'בת' },
                ]}
                onChange={setGender}
              />
            </div>
            <div className="setting">
              <span>
                שם
                <small>לא חובה. נשמר רק באייפד הזה.</small>
              </span>
              <input
                type="text"
                className="text-field"
                aria-label="שם"
                value={name}
                maxLength={40}
                autoComplete="off"
                enterKeyHint="done"
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
            </div>
            <div className="setting">
              <span>מתרגלים בבית גם עם כרטיסיות אמיתיות?</span>
              <Choice
                label="כרטיסיות אמיתיות"
                value={cards}
                options={[
                  { value: true, text: 'כן' },
                  { value: false, text: 'לא' },
                ]}
                onChange={setCards}
              />
            </div>
          </section>
          <button type="button" className="button primary wide" disabled={!gender || saving} onClick={start}>
            לבחירת כרטיסיות
          </button>
          {restoring ? (
            <RestoreBackup />
          ) : (
            <button type="button" className="link-button" onClick={() => setRestoring(true)}>
              יש לי קובץ גיבוי
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
