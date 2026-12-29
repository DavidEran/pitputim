import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/** How long the hint stays after a press that was too short. */
const HINT_MS = 1800

/** A button that works only when it is held, so that a child doesn't press it in passing. A ring fills up meanwhile. */
export function HoldButton({
  ms,
  onHold,
  className = '',
  children,
}: {
  ms: number
  onHold: () => void
  className?: string
  children: ReactNode
}) {
  const [state, setState] = useState<'' | 'held' | 'hint'>('')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const next = (change: () => void, after: number) => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(change, after)
  }
  const release = () => {
    if (state !== 'held') return
    setState('hint')
    next(() => setState(''), HINT_MS)
  }
  return (
    <button
      type="button"
      className={`hold ${state} ${className}`}
      style={{ '--hold': `${ms}ms` } as CSSProperties}
      onPointerDown={(e) => {
        if (!e.isPrimary) return
        setState('held')
        next(() => {
          setState('')
          onHold()
        }, ms)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onContextMenu={(e) => e.preventDefault()}
      // From a keyboard or a screen reader. A finger has to hold.
      onClick={(e) => e.detail === 0 && onHold()}
    >
      {children}
      {state === 'hint' && <span className="hold-hint">לוחצים ומחזיקים</span>}
    </button>
  )
}
