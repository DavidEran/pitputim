import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { browserStore } from '../platform/kv'
import type { CheckId } from './checks'
import {
  clearResults,
  loadState,
  saveState,
  setDeviceNote,
  setFacts,
  setNote,
  setVerdict,
  type CheckResult,
  type DiagState,
  type Verdict,
} from './store'

interface DiagnosticsContext {
  state: DiagState
  change: (fn: (state: DiagState) => DiagState) => void
}

const Context = createContext<DiagnosticsContext | null>(null)

/** Loads the saved results and saves every change, so they survive closing the app. */
export function DiagnosticsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => loadState(browserStore()))

  useEffect(() => {
    saveState(browserStore(), state)
  }, [state])

  const change = useCallback((fn: (state: DiagState) => DiagState) => setState(fn), [])
  const value = useMemo(() => ({ state, change }), [state, change])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

function useDiagnosticsContext(): DiagnosticsContext {
  const ctx = useContext(Context)
  if (!ctx) throw new Error('Diagnostics hooks need a DiagnosticsProvider')
  return ctx
}

/** The whole state, for the screen and the report. */
export function useDiagnostics() {
  const { state, change } = useDiagnosticsContext()
  const actions = useMemo(
    () => ({
      setDeviceNote: (note: string) => change((s) => setDeviceNote(s, note)),
      clearResults: () => change(clearResults),
    }),
    [change],
  )
  return { state, ...actions }
}

/** One check's result and stable setters, for its card and panel. */
export function useCheck(id: CheckId): {
  result: CheckResult
  setFacts: (facts: Record<string, string>) => void
  setVerdict: (verdict: Verdict) => void
  setNote: (note: string) => void
} {
  const { state, change } = useDiagnosticsContext()
  const actions = useMemo(
    () => ({
      setFacts: (facts: Record<string, string>) => change((s) => setFacts(s, id, facts, Date.now())),
      setVerdict: (verdict: Verdict) => change((s) => setVerdict(s, id, verdict, Date.now())),
      setNote: (note: string) => change((s) => setNote(s, id, note, Date.now())),
    }),
    [change, id],
  )
  return { result: state.checks[id], ...actions }
}
