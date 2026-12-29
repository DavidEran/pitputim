import type { ReactNode } from 'react'
import { CrossIcon } from './icons'

/** A speech bubble over the screen. A tap next to it closes it. */
export function Bubble({
  title,
  from = 'left',
  onClose,
  children,
}: {
  title: string
  /** The corner it comes out of. */
  from?: 'left' | 'right' | 'middle'
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div className="bubble-back" onClick={onClose}>
      <div className={`bubble from-${from}`} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="bubble-close" aria-label="סגירה" onClick={onClose}>
          <CrossIcon />
        </button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  )
}
