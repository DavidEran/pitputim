import { Component, type ReactNode } from 'react'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'

interface Props {
  children: ReactNode
}

/** Shows an error that stopped the app, and records it for the error report. */
export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error) {
    recordError(browserStore(), 'app', describeError(error))
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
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
