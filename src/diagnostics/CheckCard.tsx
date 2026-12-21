import type { ReactNode } from 'react'
import { ErrorBoundary } from '../ui/ErrorBoundary'
import type { CheckMeta } from './checks'
import { VERDICT_TEXT } from './report'
import { useCheck } from './useDiagnostics'

/** One check: its steps, its controls, what it measured, and the tester's verdict. */
export function CheckCard({ meta, children }: { meta: CheckMeta; children?: ReactNode }) {
  const { result, setVerdict, setNote } = useCheck(meta.id)
  const facts = Object.entries(result.facts)

  return (
    <section className={`check-card verdict-${result.verdict}`}>
      <header className="check-head">
        <h2>
          <span className="check-id">{meta.id}</span> {meta.title}
        </h2>
        <span className="verdict-badge">{VERDICT_TEXT[result.verdict]}</span>
      </header>
      <ol className="check-steps">
        {meta.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {children && (
        <div className="check-panel">
          <ErrorBoundary where={`check-${meta.id}`} compact>
            {children}
          </ErrorBoundary>
        </div>
      )}
      {facts.length > 0 && (
        <dl className="facts" dir="ltr">
          {facts.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="verdict-row">
        <button
          type="button"
          className={`button verdict-pass ${result.verdict === 'pass' ? 'selected' : ''}`}
          onClick={() => setVerdict(result.verdict === 'pass' ? 'untested' : 'pass')}
        >
          ✓ עבד
        </button>
        <button
          type="button"
          className={`button verdict-fail ${result.verdict === 'fail' ? 'selected' : ''}`}
          onClick={() => setVerdict(result.verdict === 'fail' ? 'untested' : 'fail')}
        >
          ✗ לא עבד
        </button>
        <input
          className="note-input"
          placeholder="הערה"
          value={result.note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      <p className="if-fails">אם לא עובד: {meta.ifFails}</p>
    </section>
  )
}
