import { clearErrors } from '../platform/errors'
import type { KeyValueStore } from '../platform/kv'

export const OLD_RESULTS = 'pitputim.diagnostics'
export const OLD_DB = 'pitputim-diagnostics'

/**
 * The first Phase 0 screen kept its results, and 4 MB of generated test data in a
 * database of its own. Both go the first time a version without it starts, along
 * with the errors captured back then. None of it was cards or recordings.
 */
export function clearOldDiagnostics(store: KeyValueStore, deleteDatabase: (name: string) => void): void {
  try {
    if (store.getItem(OLD_RESULTS) === null) return
    deleteDatabase(OLD_DB)
    clearErrors(store)
    store.removeItem(OLD_RESULTS)
  } catch {
    // Storage is blocked: there is nothing to clear.
  }
}
