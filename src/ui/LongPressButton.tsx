import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { createLongPress } from './longPress'

/** A drag farther than this (in CSS pixels) cancels the press. */
const MOVE_TOLERANCE = 12

/** A button that acts only after being held for `ms`. A ring fills while it's held. */
export function LongPressButton({
  ms,
  onLongPress,
  label,
  className,
  children,
}: {
  ms: number
  onLongPress: () => void
  label: string
  className?: string
  children: ReactNode
}) {
  const [pressing, setPressing] = useState(false)
  const callback = useRef(onLongPress)
  const start = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    callback.current = onLongPress
  }, [onLongPress])

  const press = useMemo(
    () =>
      createLongPress(ms, () => {
        setPressing(false)
        start.current = null
        callback.current()
      }),
    [ms],
  )

  useEffect(() => () => press.cancel(), [press])

  function onDown(e: PointerEvent) {
    start.current = { x: e.clientX, y: e.clientY }
    setPressing(true)
    press.down()
  }

  function onUp() {
    start.current = null
    setPressing(false)
    press.up()
  }

  function onCancel() {
    start.current = null
    setPressing(false)
    press.cancel()
  }

  function onMove(e: PointerEvent) {
    if (!start.current) return
    if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > MOVE_TOLERANCE) {
      onCancel()
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      className={`long-press ${pressing ? 'pressing' : ''} ${className ?? ''}`}
      style={{ '--hold-ms': `${ms}ms` } as CSSProperties}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerMove={onMove}
      onPointerLeave={onCancel}
      onPointerCancel={onCancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
      <svg className="hold-ring" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="16" pathLength={100} />
      </svg>
    </button>
  )
}
