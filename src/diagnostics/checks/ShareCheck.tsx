import { useState } from 'react'
import { describeError } from '../../platform/errors'
import { classifyShareError } from '../share'
import { buildTestBackup, TEST_BACKUP_BYTES, TEST_BACKUP_NAME } from '../testBackup'
import { useCheck } from '../useDiagnostics'

const SHARE_TYPES = ['application/octet-stream', 'application/zip'] as const

function canShareFile(file: File): boolean {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

/** Check f: a backup-sized file reaches Files and AirDrop through the share sheet. */
export function ShareCheck() {
  const { result, setFacts } = useCheck('f')
  const [file, setFile] = useState<File | null>(null)
  const [building, setBuilding] = useState(false)
  const shares = Object.keys(result.facts).filter((key) => /^share\d+$/.test(key)).length

  async function build() {
    setBuilding(true)
    try {
      const started = performance.now()
      const bytes = await buildTestBackup(TEST_BACKUP_BYTES, Date.now())
      const buildMs = Math.round(performance.now() - started)
      const blob = new Blob([bytes as Uint8Array<ArrayBuffer>])
      const files = SHARE_TYPES.map((type) => new File([blob], TEST_BACKUP_NAME, { type }))
      const shareable = files.map(canShareFile)
      setFile(files[shareable.indexOf(true)] ?? files[0])
      setFacts({
        buildMs: String(buildMs),
        sizeMB: (bytes.length / 1048576).toFixed(1),
        'canShare(octet-stream)': String(shareable[0]),
        'canShare(zip)': String(shareable[1]),
      })
    } catch (err) {
      setFacts({ build: `error ${describeError(err)}` })
    } finally {
      setBuilding(false)
    }
  }

  function share() {
    if (!file) return
    const key = `share${shares + 1}`
    if (typeof navigator.share !== 'function') {
      setFacts({ [key]: 'unsupported' })
      return
    }
    // Called straight from the tap, with no await before it: iOS refuses share() otherwise.
    navigator.share({ files: [file] }).then(
      () => setFacts({ [key]: `shared (${file.type})` }),
      (err: unknown) => {
        const outcome = classifyShareError(err)
        setFacts({ [key]: outcome === 'failed' ? `failed (${describeError(err)})` : outcome })
      },
    )
  }

  function download() {
    if (!file) return
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = TEST_BACKUP_NAME
    document.body.append(link)
    link.click()
    link.remove()
    // Give the download time to start before freeing the file.
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    setFacts({ download: 'clicked' })
  }

  return (
    <div className="button-column">
      <button type="button" className="button primary" disabled={building} onClick={build}>
        {building ? 'מכינים…' : '1. הכנת קובץ בדיקה (20MB)'}
      </button>
      <button type="button" className="button primary" disabled={!file || building} onClick={share}>
        2. שיתוף
      </button>
      <button type="button" className="button" disabled={!file || building} onClick={download}>
        הורדה (קישור)
      </button>
    </div>
  )
}
