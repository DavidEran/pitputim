import { Component, type ReactNode } from 'react'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'

interface Props {
  children: ReactNode
  /** Recorded with the error, e.g. 'app' or 'check-a'. */
  where: string
  /** One line in place of the content, instead of a full error screen. */
  compact?: boolean
}

/** Shows a render error on screen and records it for the diagnostics report. */
export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error) {
    recordError(browserStore(), this.props.where, describeError(error))
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    if (this.props.compact) {
      return (
        <p className="error-inline" dir="ltr">
          {describeError(error)}
        </p>
      )
    }
    return (
      <main className="error-screen">
        <h1>משהו השתבש</h1>
        <p dir="ltr">{describeError(error)}</p>
        <button type="button" className="button" onClick={() => location.reload()}>
          טעינה מחדש
        </button>
      </main>
    )
  }
}
