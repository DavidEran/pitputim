/** The slice of the Storage API the app uses, so logic can be tested without a browser. */
export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

/** A store that lives only in memory. */
export function memoryStore(): KeyValueStore {
  const items = new Map<string, string>()
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value)
    },
    removeItem: (key) => {
      items.delete(key)
    },
  }
}

let fallback: KeyValueStore | undefined

/** localStorage, or an in-memory store if the browser blocks it. */
export function browserStore(): KeyValueStore {
  try {
    return window.localStorage
  } catch {
    fallback ??= memoryStore()
    return fallback
  }
}
