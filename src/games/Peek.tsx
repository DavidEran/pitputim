import type { CSSProperties } from 'react'
import { CardImage, ChoiceRow, Verdict } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { COVERS, createPeek, quickFind } from './peekScript'

export function peekGame(run: Run): Game {
  const { view, uncover, guess, play } = createPeek(run)
  return {
    run,
    play,
    View: function Peek() {
      const state = useStore(view)
      const { round, card, open, choices } = state
      if (!card || !choices) return null
      const { picked } = choices
      const quick = quickFind(state)
      /** The jump starts at the cover that was taken off first, and spreads from there. */
      const away = (i: number) => Math.hypot((i % 3) - (open[0] % 3), Math.floor(i / 3) - Math.floor(open[0] / 3))
      return (
        <div className="peek" key={round}>
          <div className={`card peek-card ${picked ? 'picked' : ''} ${open.length ? '' : 'untouched'}`}>
            <span className="card-face">
              <CardImage run={run} card={card} />
            </span>
            <span className={`covers ${quick ? `cheer cheer-${quick}` : ''}`}>
              {Array.from({ length: COVERS }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`peek-cover ${open.includes(i) || (picked && !quick) ? 'off' : ''}`}
                  style={quick ? ({ '--away': away(i) } as CSSProperties) : undefined}
                  aria-label={`כיסוי ${i + 1}`}
                  onPointerDown={() => uncover(i)}
                >
                  {quick ? '★' : '?'}
                </button>
              ))}
            </span>
            <Verdict right={picked ? true : undefined} />
          </div>
          <div className="peek-side">
            {open.length > 0 && <ChoiceRow run={run} choices={choices} onPick={guess} className="column" />}
          </div>
        </div>
      )
    },
  }
}
