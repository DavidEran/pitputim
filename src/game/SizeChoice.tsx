import type { CSSProperties } from 'react'

export interface Size<T> {
  value: T
  /** The number on the button, when it is another one. */
  label?: number
  /** How many squares the button shows, and how many in a row. */
  squares: number
  columns: number
  /** Why it can't be chosen now. */
  locked?: string
}

/** Before a game: how big it will be. The last choice is marked. */
export function SizeChoice<T extends number>({
  title,
  sizes,
  last,
  onChoose,
}: {
  title: string
  sizes: Size<T>[]
  last: T
  onChoose: (value: T) => void
}) {
  return (
    <div className="stage">
      <h1 className="size-title">{title}</h1>
      <div className="size-choices">
        {sizes.map(({ value, label = value, squares, columns, locked }) => (
          <button
            key={value}
            type="button"
            className={`size-choice ${value === last && !locked ? 'last' : ''}`}
            disabled={locked !== undefined}
            onClick={() => onChoose(value)}
          >
            <span className="size-grid" style={{ '--n': columns } as CSSProperties} aria-hidden="true">
              {Array.from({ length: squares }, (_, i) => (
                <i key={i} />
              ))}
            </span>
            <b>{label}</b>
            {locked && <small>{locked}</small>}
          </button>
        ))}
      </div>
    </div>
  )
}
