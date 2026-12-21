import { useCallback, useEffect } from 'react'
import { describeError } from '../../platform/errors'
import { useCheck } from '../useDiagnostics'

const mb = (bytes: number | undefined) => (bytes === undefined ? '?' : (bytes / 1048576).toFixed(1))

function storageApi(): StorageManager | undefined {
  const storage = navigator.storage as StorageManager | undefined
  return storage && typeof storage.persist === 'function' && typeof storage.estimate === 'function'
    ? storage
    : undefined
}

/** Check e: ask the browser not to evict the app's data, and how much space it has. */
export function StorageCheck() {
  const { setFacts } = useCheck('e')
  const storage = storageApi()

  const refresh = useCallback(async () => {
    const api = storageApi()
    if (!api) {
      setFacts({ api: 'unsupported' })
      return
    }
    try {
      const [persisted, estimate] = await Promise.all([api.persisted(), api.estimate()])
      setFacts({ persisted: String(persisted), usage: `${mb(estimate.usage)} MB of ${mb(estimate.quota)} MB` })
    } catch (err) {
      setFacts({ error: describeError(err) })
    }
  }, [setFacts])

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function requestPersist() {
    if (!storage) return
    try {
      setFacts({ persistRequest: (await storage.persist()) ? 'granted' : 'denied' })
    } catch (err) {
      setFacts({ persistRequest: `error ${describeError(err)}` })
    }
    await refresh()
  }

  if (!storage) return <p className="hint">הדפדפן הזה לא תומך בבקשת שמירה קבועה.</p>
  return (
    <button type="button" className="button primary" onClick={requestPersist}>
      בקשת שמירה קבועה
    </button>
  )
}
