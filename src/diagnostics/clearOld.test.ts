import { expect, test } from 'vitest'
import { ERRORS_KEY } from '../platform/errors'
import { clearOldDiagnostics, OLD_DB, OLD_RESULTS } from './clearOld'

function memoryStore(entries: Record<string, string>) {
  const map = new Map(Object.entries(entries))
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
  }
}

test('old results, old errors and the old test database go, and nothing else', () => {
  const store = memoryStore({ [OLD_RESULTS]: '{}', [ERRORS_KEY]: '[]', other: 'kept' })
  const deleted: string[] = []
  clearOldDiagnostics(store, (name) => deleted.push(name))
  expect(deleted).toEqual([OLD_DB])
  expect([...store.map.keys()]).toEqual(['other'])
})

test('without old results nothing is touched', () => {
  const store = memoryStore({ [ERRORS_KEY]: '[]' })
  const deleted: string[] = []
  clearOldDiagnostics(store, (name) => deleted.push(name))
  expect(deleted).toEqual([])
  expect(store.map.has(ERRORS_KEY)).toBe(true)
})
