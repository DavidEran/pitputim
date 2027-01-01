import type { StartAnswers } from '../db/types'
import type { StartStep } from './nav'
import { LONGEST } from './startText'

const WAY: StartStep[] = ['talk', 'signs', 'scenes', 'words', 'check', 'plan']

/** How far along the questions are. */
export const Dots = ({ step }: { step: StartStep }) => {
  const at = WAY.indexOf(step)
  return (
    <span className="start-dots" role="img" aria-label={`שלב ${at + 1} מתוך ${WAY.length}`}>
      {WAY.map((s, i) => (
        <i key={s} className={i <= at ? 'on' : ''} />
      ))}
    </span>
  )
}

/** How long the longest sentence of the week was. */
export const LongestChoice = ({ value, onChange }: { value: StartAnswers['longest']; onChange: (value: NonNullable<StartAnswers['longest']>) => void }) => (
  <div className="start-longest" role="radiogroup" aria-label="המשפט הכי ארוך">
    {LONGEST.map((o) => (
      <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
        <b>{o.text}</b>
        <small>{o.example}</small>
      </button>
    ))}
  </div>
)
