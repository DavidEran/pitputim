import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from 'react'
import type { WordInfo } from '../engine/snapshot'
import { BackIcon, CheckIcon } from '../ui/icons'
import { Picture } from '../ui/Picture'
import { labelOf } from './data'
import type { Nav } from './nav'

/** The frame of a page: a title with a way back, the content, and buttons that stay in view. */
export function PageFrame({
  nav,
  title,
  about,
  actions,
  footer,
  children,
}: {
  nav: Pick<Nav, 'back'>
  title: ReactNode
  /** One sentence: what is here, and what to do. */
  about?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <main className="page">
      <header className="page-head">
        <button type="button" className="round-button" aria-label="חזרה" onClick={nav.back}>
          <BackIcon />
        </button>
        <h1>{title}</h1>
        {actions && <div className="page-actions">{actions}</div>}
      </header>
      <div className="page-body">
        {about && <p className="lead">{about}</p>}
        {children}
      </div>
      {footer && <footer className="page-foot">{footer}</footer>}
    </main>
  )
}

/** The picture of a word: its newest one. */
export const WordPicture = ({ info }: { info: WordInfo }) => <Picture image={info.images.at(-1)} />

/** A small card with a picture and a label, that opens or selects. */
export function WordTile({
  info,
  selected,
  disabled,
  faded,
  badge,
  onClick,
}: {
  info: WordInfo
  /** Makes it a toggle. */
  selected?: boolean
  disabled?: boolean
  /** Out of play. */
  faded?: boolean
  badge?: ReactNode
  onClick: () => void
}) {
  return (
    <button type="button" className={`tile ${selected ? 'selected' : ''} ${faded ? 'faded' : ''}`} aria-pressed={selected} disabled={disabled} onClick={onClick}>
      <span className="tile-picture">
        <WordPicture info={info} />
        {selected && (
          <span className="tile-check">
            <CheckIcon />
          </span>
        )}
      </span>
      <span className={`tile-label ${info.word.label ? '' : 'missing'}`}>{labelOf(info)}</span>
      {badge && <span className="tile-badge">{badge}</span>}
    </button>
  )
}

/** One choice out of a few, as buttons in a row. */
export function Choice<T extends string | number | boolean>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T | undefined
  options: { value: T; text: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="choice" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={o.value === value ? 'on' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.text}
        </button>
      ))}
    </div>
  )
}

/** On or off, with a word that says which. */
export function Switch({ label, on, texts, onChange }: { label: string; on: boolean; texts: [on: string, off: string]; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <span className="switch-track" aria-hidden="true" />
      {on ? texts[0] : texts[1]}
    </button>
  )
}

/** The longest name, and the longest sentence. */
const NAME_LENGTH = 40
export const SENTENCE_LENGTH = 60

/** Leaves the field that is being written in, so it saves. A tap on a button doesn't always do that on the iPad. */
export const leaveField = (): void => {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

/** A text field that saves when it is left. An empty value goes back to what it was, unless it may be empty. */
export function TextField({
  label,
  value,
  onSave,
  onDraft,
  optional = false,
  placeholder,
  className = '',
  max = NAME_LENGTH,
  lines,
}: {
  label: string
  value: string
  onSave: (value: string) => void
  /** What is written right now, before it is saved. */
  onDraft?: (value: string) => void
  optional?: boolean
  placeholder?: string
  className?: string
  max?: number
  /** For a sentence: so many lines, and it is still one text. */
  lines?: number
}) {
  const [draft, setDraft] = useState(value)
  const shown = useRef(value)
  useEffect(() => {
    if (shown.current !== value) setDraft(value)
    shown.current = value
  }, [value])
  const field = {
    className: `text-field ${className}`,
    'aria-label': label,
    placeholder,
    value: draft,
    maxLength: max,
    enterKeyHint: 'done' as const,
    autoComplete: 'off',
    autoCorrect: 'off',
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const text = e.target.value.replace(/\n/g, ' ')
      setDraft(text)
      onDraft?.(text)
    },
    onKeyDown: (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (e.key === 'Enter') e.currentTarget.blur()
    },
    onBlur: () => {
      const next = draft.trim()
      if (next === value) setDraft(value)
      else if (next || optional) onSave(next)
      else setDraft(value)
    },
  }
  return lines ? <textarea rows={lines} {...field} /> : <input type="text" {...field} />
}

/** A button that asks once more before it does something that can't be undone. */
export function ConfirmButton({
  children,
  label,
  question,
  confirm,
  onConfirm,
}: {
  children: ReactNode
  /** For a small button with only an icon. */
  label?: string
  question: string
  confirm: string
  onConfirm: () => void
}) {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <button type="button" className={label ? 'quiet-button' : 'button danger'} aria-label={label} onClick={() => setAsking(true)}>
        {children}
      </button>
    )
  }
  return (
    <div className="confirm" role="alertdialog" aria-label={question}>
      <span>{question}</span>
      <button type="button" className="button danger solid" onClick={onConfirm}>
        {confirm}
      </button>
      <button type="button" className="button" onClick={() => setAsking(false)}>
        ביטול
      </button>
    </div>
  )
}
