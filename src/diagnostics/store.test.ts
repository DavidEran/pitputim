import { expect, test } from 'vitest'
import { memoryStore } from '../platform/kv'
import {
  STORE_KEY,
  clearResults,
  emptyState,
  loadState,
  recordLaunch,
  saveState,
  setDeviceNote,
  setFacts,
  setNote,
  setVerdict,
  summarizeLaunches,
} from './store'

test('empty store gives nine untested checks', () => {
  const s = loadState(memoryStore())
  expect(Object.keys(s.checks)).toEqual(['b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'])
  expect(Object.values(s.checks).every((r) => r.verdict === 'untested')).toBe(true)
  expect(s.launches).toEqual([])
  expect(s.deviceNote).toBe('')
})

test('corrupt JSON gives the empty state', () => {
  const store = memoryStore()
  store.setItem(STORE_KEY, '{nope')
  expect(loadState(store)).toEqual(emptyState())
})

test('a different version gives the empty state', () => {
  const store = memoryStore()
  store.setItem(STORE_KEY, JSON.stringify({ ...setVerdict(emptyState(), 'b', 'pass', 1), version: 2 }))
  expect(loadState(store)).toEqual(emptyState())
})

test('missing ids are filled in and existing ones kept', () => {
  const store = memoryStore()
  const saved = setVerdict(emptyState(), 'b', 'pass', 5)
  const checks: Partial<typeof saved.checks> = { ...saved.checks }
  delete checks.j
  store.setItem(STORE_KEY, JSON.stringify({ ...saved, checks }))
  const loaded = loadState(store)
  expect(loaded.checks.b.verdict).toBe('pass')
  expect(loaded.checks.j.verdict).toBe('untested')
})

test('results saved before check a was dropped still load, without it', () => {
  const store = memoryStore()
  const saved = setVerdict(emptyState(), 'c', 'pass', 5)
  const old = { ...saved, checks: { a: { verdict: 'pass', facts: { voices: '71' }, note: '' }, ...saved.checks } }
  store.setItem(STORE_KEY, JSON.stringify(old))
  expect(loadState(store)).toEqual(saved)
})

test('save then load round-trips', () => {
  const store = memoryStore()
  let s = setFacts(emptyState(), 'd', { written: '20:01' }, 10)
  s = setNote(s, 'd', 'ok after restart', 11)
  s = setDeviceNote(recordLaunch(s, true, 12), 'iPad (test)')
  saveState(store, s)
  expect(loadState(store)).toEqual(s)
})

test('setFacts merges', () => {
  let s = setFacts(emptyState(), 'b', { recordMs: '3' }, 1)
  s = setFacts(s, 'b', { sizeKB: '1' }, 2)
  expect(s.checks.b.facts).toEqual({ recordMs: '3', sizeKB: '1' })
  expect(Object.keys(s.checks.b.facts)).toEqual(['recordMs', 'sizeKB'])
  expect(s.checks.b.updatedAt).toBe(2)
})

test('recordLaunch keeps the newest 50', () => {
  let s = emptyState()
  for (let ts = 1; ts <= 55; ts++) s = recordLaunch(s, ts % 2 === 0, ts)
  expect(s.launches).toHaveLength(50)
  expect(s.launches[0].ts).toBe(6)
})

test('clearResults keeps launches and deviceNote', () => {
  let s = setVerdict(emptyState(), 'b', 'fail', 1)
  s = setDeviceNote(recordLaunch(s, true, 2), 'iPad (test)')
  const cleared = clearResults(s)
  expect(cleared.checks.b.verdict).toBe('untested')
  expect(cleared.launches).toEqual([{ ts: 2, standalone: true }])
  expect(cleared.deviceNote).toBe('iPad (test)')
})

test('summarizeLaunches counts home-screen and browser launches', () => {
  expect(
    summarizeLaunches([
      { ts: 1, standalone: true },
      { ts: 2, standalone: false },
      { ts: 3, standalone: true },
    ]),
  ).toEqual({ standalone: 2, browser: 1 })
  expect(summarizeLaunches([])).toEqual({ standalone: 0, browser: 0 })
})
