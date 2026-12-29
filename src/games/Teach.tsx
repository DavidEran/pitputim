import type { Category } from '../db/types'
import { CardImage } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import { THINK_MS, type Run } from '../game/run'
import { useStore } from '../game/store'
import { BackIcon, SoundIcon } from '../ui/icons'
import { createTeach } from './teachScript'

const QUESTION: Record<Category, string> = {
  noun: 'מה זה?',
  verb: 'מה עושים פה?',
  adjective: 'איך זה?',
  other: 'מה זה?',
}

export function teachGame(run: Run): Game {
  const { view, taps, play } = createTeach(run)
  return {
    run,
    play,
    View: function Teach() {
      const { card, step, phase } = useStore(view)
      if (!card) return null
      const { category } = run.word(card.wordId).word
      const quiet = phase === 'quiet'
      return (
        <div className="stage teach" onPointerDown={() => taps.send()}>
          <div className="card big-card" key={step}>
            <span className="card-face">
              <CardImage run={run} card={card} />
            </span>
          </div>
          <p className="parent-line">
            {quiet ? (
              <>
                <b>{QUESTION[category]}</b> מחכים רגע. הקשה משמיעה את המילה.
              </>
            ) : (
              category === 'verb' && 'עושים את התנועה ביחד, ואומרים את המילה.'
            )}
          </p>
          {quiet ? (
            <button type="button" className="next-button quiet" key={`quiet${step}`} aria-label="להשמיע את המילה">
              <svg className="quiet-ring" viewBox="0 0 100 100" aria-hidden="true" style={{ animationDuration: `${THINK_MS}ms` }}>
                <circle cx="50" cy="50" r="46" pathLength="1" />
              </svg>
              <SoundIcon />
            </button>
          ) : (
            <button type="button" className={`next-button ${phase === 'ready' ? 'ready' : ''}`} aria-label="לכרטיסייה הבאה">
              <BackIcon />
            </button>
          )}
        </div>
      )
    },
  }
}
