import type { KeyValueStore } from '../platform/kv'
import { CHECK_IDS, type CheckId } from './checks'

export type Verdict = 'pass' | 'fail' | 'untested'

export interface CheckResult {
  verdict: Verdict
  /** What the check measured, in the order it was recorded. */
  facts: Record<string, string>
  note: string
  updatedAt?: number
}

export interface Launch {
  ts: number
  standalone: boolean
}

/**
 * Diagnostics results. Kept in localStorage, not IndexedDB, so they survive
 * closing the app and restarting the iPad even if check d finds IndexedDB lost.
 */
export interface DiagState {
  version: 1
  checks: Record<CheckId, CheckResult>
  launches: Launch[]
  deviceNote: string
}

export const STORE_KEY = 'pitputim.diagnostics'
const MAX_LAUNCHES = 50

function emptyResult(): CheckResult {
  return { verdict: 'untested', facts: {}, note: '' }
}

export function emptyState(): DiagState {
  const checks = Object.fromEntries(CHECK_IDS.map((id) => [id, emptyResult()]))
  return { version: 1, checks: checks as Record<CheckId, CheckResult>, launches: [], deviceNote: '' }
}

/** Saved results. Unreadable data or another version reads as empty; missing checks are filled in. */
export function loadState(store: KeyValueStore): DiagState {
  try {
    const raw = store.getItem(STORE_KEY)
    if (!raw) return emptyState()
    const saved = JSON.parse(raw) as Partial<DiagState> | null
    if (!saved || saved.version !== 1) return emptyState()
    const state = emptyState()
    for (const id of CHECK_IDS) {
      const result = saved.checks?.[id]
      if (result && typeof result === 'object') {
        state.checks[id] = { ...emptyResult(), ...result, facts: { ...result.facts } }
      }
    }
    state.launches = Array.isArray(saved.launches) ? saved.launches : []
    state.deviceNote = typeof saved.deviceNote === 'string' ? saved.deviceNote : ''
    return state
  } catch {
    return emptyState()
  }
}

export function saveState(store: KeyValueStore, state: DiagState): void {
  try {
    store.setItem(STORE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked: the results stay on screen for this session.
  }
}

function updateCheck(
  state: DiagState,
  id: CheckId,
  patch: Partial<CheckResult>,
  now: number,
): DiagState {
  return {
    ...state,
    checks: { ...state.checks, [id]: { ...state.checks[id], ...patch, updatedAt: now } },
  }
}

export function setFacts(
  state: DiagState,
  id: CheckId,
  facts: Record<string, string>,
  now: number,
): DiagState {
  return updateCheck(state, id, { facts: { ...state.checks[id].facts, ...facts } }, now)
}

export function setVerdict(state: DiagState, id: CheckId, verdict: Verdict, now: number): DiagState {
  return updateCheck(state, id, { verdict }, now)
}

export function setNote(state: DiagState, id: CheckId, note: string, now: number): DiagState {
  return updateCheck(state, id, { note }, now)
}

export function setDeviceNote(state: DiagState, note: string): DiagState {
  return { ...state, deviceNote: note }
}

export function recordLaunch(state: DiagState, standalone: boolean, now: number): DiagState {
  return { ...state, launches: [...state.launches, { ts: now, standalone }].slice(-MAX_LAUNCHES) }
}

/** Starts the checks over. The launch log and the device note stay. */
export function clearResults(state: DiagState): DiagState {
  return { ...emptyState(), launches: state.launches, deviceNote: state.deviceNote }
}

/** How many logged launches were from the home-screen app and how many from the browser. */
export function summarizeLaunches(launches: Launch[]): { standalone: number; browser: number } {
  const standalone = launches.filter((launch) => launch.standalone).length
  return { standalone, browser: launches.length - standalone }
}
