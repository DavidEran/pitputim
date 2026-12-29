import { CardImage, ChoiceRow, Verdict } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { COVERS, createPeek } from './peekScript'

export function peekGame(run: Run): Game {
  const { view, uncover, guess, play } = createPeek(run)
  return {
    run,
    play,
    View: function Peek() {
      const { round, card, open, choices } = useStore(view)
      if (!card || !choices) return null
      const { picked } = choices
      return (
        <div className="peek" key={round}>
          <div className={`card peek-card ${picked ? 'picked' : ''} ${open.length ? '' : 'untouched'}`}>
            <span className="card-face">
              <CardImage run={run} card={card} />
            </span>
            <span className="covers">
              {Array.from({ length: COVERS }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`peek-cover ${picked || open.includes(i) ? 'off' : ''}`}
                  aria-label={`כיסוי ${i + 1}`}
                  onPointerDown={() => uncover(i)}
                >
                  ?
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
