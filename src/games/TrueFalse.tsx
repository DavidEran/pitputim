import { CardImage, EarButton, Verdict } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { ThumbDownIcon, ThumbUpIcon } from '../ui/icons'
import { createTrueFalse } from './trueFalseScript'

export function trueFalseGame(run: Run): Game {
  const { view, taps, play } = createTrueFalse(run)
  return {
    run,
    play,
    View: function TrueFalse() {
      const { card, spokenId, trial, expected, asked, missed, answered } = useStore(view)
      if (!card) return null
      const button = (answer: boolean) => {
        const right = answer === expected
        const wrong = missed && !right
        const state = !asked ? 'waiting' : wrong ? 'dimmed' : !answered ? '' : right ? 'picked' : 'faded'
        return (
          <button
            type="button"
            className={`answer ${answer ? 'yes' : 'no'} ${state}`}
            aria-label={answer ? 'נכון' : 'לא נכון'}
            disabled={!asked || answered || wrong}
            onPointerDown={() => taps.send(answer)}
          >
            <span className="answer-face">{answer ? <ThumbUpIcon /> : <ThumbDownIcon />}</span>
            <Verdict right={wrong ? false : answered && right ? true : undefined} />
          </button>
        )
      }
      return (
        <div className="stage">
          <div className="truefalse-row">
            {button(true)}
            <div className={`card truefalse-card ${answered ? 'picked' : missed ? 'missed' : ''}`} key={trial}>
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
