import { useState, type ChangeEvent } from 'react'
import { describeError } from '../../platform/errors'
import { verifyTestBackup } from '../testBackup'
import { useCheck } from '../useDiagnostics'

/** Check g: the test file saved to Files can be picked and read back intact. */
export function RestoreCheck() {
  const { setFacts } = useCheck('g')
  const [busy, setBusy] = useState(false)

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget
    const file = input.files?.[0]
    input.value = '' // Picking the same file again still fires 'change'.
    if (!file) return
    const picked = `${file.name} ${(file.size / 1048576).toFixed(1)} MB ${file.type || '(no type)'}`
    setBusy(true)
    try {
      const started = performance.now()
      const buffer = await file.arrayBuffer()
      const readMs = String(Math.round(performance.now() - started))
      const result = await verifyTestBackup(new Uint8Array(buffer))
      setFacts({ picked, readMs, verify: result.ok ? 'ok' : result.reason })
    } catch (err) {
      setFacts({ picked, readMs: '-', verify: `error ${describeError(err)}` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {/* No accept filter: iOS greys out files whose type it doesn't recognize. */}
      <label className={`button primary pick-button ${busy ? 'busy' : ''}`}>
        📂 בחירת קובץ הבדיקה
        <input type="file" className="visually-hidden" onChange={onPick} disabled={busy} />
      </label>
      {busy && <p className="hint">קוראים ובודקים את הקובץ…</p>}
    </>
  )
}
