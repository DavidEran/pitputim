import { useEffect, useRef, useState } from 'react'
import { describeError } from '../../platform/errors'
import { clearIdbTestData, verifyIdbTestData, writeIdbTestData } from '../idbTest'
import { formatStampSeconds } from '../report'
import { useCheck } from '../useDiagnostics'

async function verify(): Promise<string> {
  const r = await verifyIdbTestData()
  return `blob=${r.blob}, buffer=${r.buffer}${r.detail ? ` (${r.detail})` : ''}`
}

/** Check d: test data in IndexedDB survives closing the app and restarting the iPad. */
export function IdbCheck() {
  const { result, setFacts } = useCheck('d')
  const [busy, setBusy] = useState(false)
  const written = useRef(Object.keys(result.facts).some((key) => key.startsWith('written@')))

  async function run(label: string, action: () => Promise<string>) {
    setBusy(true)
    const key = `${label}@${formatStampSeconds(Date.now())}`
    try {
      setFacts({ [key]: await action() })
    } catch (err) {
      setFacts({ [key]: `error ${describeError(err)}` })
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    // Every time the screen opens after a write, check again without a tap.
    if (written.current) void run('autoCheck', verify)
  }, [])

  return (
    <div className="button-column">
      <p className="hint">האפליקציה שומרת לבד שני קובצי בדיקה, 2MB כל אחד. אין מה להקליד.</p>
      <button
        type="button"
        className="button primary"
        disabled={busy}
        onClick={() =>
          run('written', async () => {
            await writeIdbTestData()
            written.current = true
            return 'blob + buffer, 2 MB each'
          })
        }
      >
        1. שמירת נתוני בדיקה
      </button>
      <button type="button" className="button" disabled={busy} onClick={() => run('afterClose', verify)}>
        2. בדיקה אחרי סגירה ופתיחה
      </button>
      <button type="button" className="button" disabled={busy} onClick={() => run('afterRestart', verify)}>
        3. בדיקה אחרי כיבוי והדלקה של האייפד
      </button>
      <button
        type="button"
        className="button"
        disabled={busy}
        onClick={() =>
          run('deleted', async () => {
            await clearIdbTestData()
            return 'ok'
          })
        }
      >
        מחיקת נתוני הבדיקה
      </button>
    </div>
  )
}
