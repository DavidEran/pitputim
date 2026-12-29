import type { CSSProperties } from 'react'
import { PAINT } from '../theme/paint'
import { RacerArt } from '../theme/worlds'
import type { Run } from './run'
import { useStore } from './store'

/** The road at the top (spec §5.2): the child's racer moves a step after every question, so everybody sees how much is left. */
export function Road({ run }: { run: Run }) {
  const { road, paints } = useStore(run.view)
  if (!road.length) return null
  const { length, done } = road
  return (
    <div
      className="way"
      role="img"
      aria-label={`${done} מתוך ${length}`}
      style={{ '--at': done / length, '--paint': PAINT[paints.child].mid } as CSSProperties}
    >
      {Array.from({ length }, (_, i) => (
        <i key={i} className={i < done ? 'done' : ''} style={{ '--at': i / length } as CSSProperties} />
      ))}
      <span className="way-flag" />
      <span className="way-racer">
        <RacerArt racer={run.deps.racer} paint={paints.child} driver={run.child.avatar} />
      </span>
    </div>
  )
}
