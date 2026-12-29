import { CardImage } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { BackIcon } from '../ui/icons'
import { createTeach } from './teachScript'

export function teachGame(run: Run): Game {
  const { view, taps, play } = createTeach(run)
  return {
    run,
    play,
    View: function Teach() {
      const { card, step, ready } = useStore(view)
      if (!card) return null
      return (
        <div className="stage" onPointerDown={() => taps.send()}>
          <div className="card big-card" key={step}>
            <span className="card-face">
              <CardImage run={run} card={card} />
            </span>
          </div>
          <button type="button" className={`next-button ${ready ? 'ready' : ''}`} aria-label="לכרטיסייה הבאה">
            <BackIcon />
          </button>
        </div>
      )
    },
  }
}
