import type { KeyValueStore } from './kv'

/** A runtime error kept for the diagnostics report, since an iPad has no developer console. */
export interface CapturedError {
  ts: number
  where: string
  message: string
}

export const ERRORS_KEY = 'pitputim.errors'
const MAX_ERRORS = 20

/** Saved errors, oldest first. Unreadable data reads as none. */
export function getErrors(store: KeyValueStore): CapturedError[] {
  try {
    const raw = store.getItem(ERRORS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as CapturedError[]) : []
  } catch {
    return []
  }
}

/** Saves an error, keeping the newest 20. Never throws: it runs inside error handlers. */
export function recordError(
  store: KeyValueStore,
  where: string,
  message: string,
  now = Date.now(),
): void {
  try {
    const next = [...getErrors(store), { ts: now, where, message }].slice(-MAX_ERRORS)
    store.setItem(ERRORS_KEY, JSON.stringify(next))
  } catch {
    // Nowhere left to report it.
  }
}

export function clearErrors(store: KeyValueStore): void {
  try {
    store.removeItem(ERRORS_KEY)
  } catch {
    // Nothing to clear.
  }
}

/** "TypeError: message" for errors, the value as text otherwise. */
export function describeError(err: unknown): string {
  if (err instanceof Error) return `${err.name}: ${err.message}`
  return String(err)
}

/** Records uncaught errors and unhandled promise rejections. */
export function installErrorCapture(target: EventTarget, store: KeyValueStore): void {
  target.addEventListener('error', (event) => {
    const e = event as Partial<ErrorEvent>
    const message = e.message || (e.error === undefined ? 'unknown error' : describeError(e.error))
    const file = e.filename ? e.filename.split('/').pop() : ''
    recordError(store, 'window', file ? `${message} (${file}:${e.lineno ?? 0})` : message)
  })
  target.addEventListener('unhandledrejection', (event) => {
    recordError(store, 'promise', describeError((event as Partial<PromiseRejectionEvent>).reason))
  })
}
