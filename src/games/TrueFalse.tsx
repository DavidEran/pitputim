import { CardImage, EarButton } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { CheckIcon, CrossIcon } from '../ui/icons'
import { createTrueFalse } from './trueFalseScript'

export function trueFalseGame(run: Run): Game {
  const { view, taps, play } = createTrueFalse(run)
  return {
    run,
    play,
    View: function TrueFalse() {
      const { card, spokenId, trial, expected, missed, answered, correction } = useStore(view)
      if (!card) return null
      const button = (answer: boolean) => {
        const right = answer === expected
        const state = correction ? 'away' : answered ? (right ? 'picked' : 'faded') : missed && !right ? 'dimmed' : ''
        return (
          <button
            type="button"
            className={`answer ${answer ? 'yes' : 'no'} ${state}`}
            aria-label={answer ? 'נכון' : 'לא נכון'}
            disabled={answered || (missed && !right)}
            onPointerDown={() => taps.send(answer)}
          >
            {answer ? <CheckIcon /> : <CrossIcon />}
          </button>
        )
      }
      return (
        <div className="stage">
          <div className="truefalse-row">
            {button(true)}
            <div className={`card truefalse-card ${correction ? 'correction' : missed ? 'missed' : ''}`} key={`${trial}-${correction}`}>
              <span className="card-face">
                <CardImage run={run} card={card} />
              </span>
            </div>
            {button(false)}
          </div>
          {answered ? <div className="ear-space" /> : <EarButton run={run} wordId={spokenId} />}
        </div>
      )
    },
  }
}
