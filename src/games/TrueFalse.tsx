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
      const { card, spokenId, trial, expected, asked, missed, answered, naming } = useStore(view)
      if (!card) return null
      const button = (answer: boolean) => {
        const right = answer === expected
        const wrong = missed && !right
        // The answer is marked on the button itself: a second X over an X would say two things at once.
        const state = !asked ? 'waiting' : wrong ? 'dimmed' : !answered ? '' : right ? 'picked' : 'faded'
        return (
          <button
            type="button"
            className={`answer ${answer ? 'yes' : 'no'} ${state}`}
            aria-label={answer ? 'נכון' : 'לא נכון'}
            disabled={!asked || answered || wrong}
            onPointerDown={() => taps.send(answer)}
          >
            <span className="answer-face">{answer ? <CheckIcon /> : <CrossIcon />}</span>
          </button>
        )
      }
      return (
        <div className="stage">
          <div className={`truefalse-row ${naming ? 'naming' : ''}`}>
            {button(true)}
            <div className="card truefalse-card" key={trial}>
              <span className="card-face">
                <CardImage run={run} card={card} />
              </span>
            </div>
            {button(false)}
          </div>
          {naming ? (
            <p className="truefalse-name">{run.word(card.wordId).word.label}</p>
          ) : answered ? (
            <div className="ear-space" />
          ) : (
            <EarButton run={run} wordId={spokenId} />
          )}
        </div>
      )
    },
  }
}
