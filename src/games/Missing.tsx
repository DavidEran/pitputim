import type { CSSProperties } from 'react'
import { CardImage, ChoiceRow } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { createMissing } from './missingScript'

export function missingGame(run: Run): Game {
  const { view, taps, play } = createMissing(run)
  return {
    run,
    play,
    View: function Missing() {
      const { round, board, dealt, countdown, coveredId, asking, choices } = useStore(view)
      return (
        <div className={`stage missing ${choices ? 'choosing' : ''}`}>
          {asking && <h1 className="missing-ask">מה חסר?</h1>}
          <div className="missing-board" key={`board${round}`} style={{ '--n': board.length } as CSSProperties}>
            {board.map((card, i) => (
              <div key={card.wordId} className={`card ${i < dealt ? 'dealt' : 'waiting'}`}>
                <span className="card-face">
                  <CardImage run={run} card={card} />
                </span>
                <span className={`cover ${card.wordId === coveredId ? 'on' : ''}`} aria-hidden="true">
                  ?
                </span>
              </div>
            ))}
          </div>
          {choices && <ChoiceRow key={`choices${round}`} run={run} choices={choices} onPick={taps.send} />}
          <div className={`curtain ${countdown === null ? '' : 'closed'}`} aria-hidden="true">
            <div className="curtain-half" />
            <div className="curtain-half" />
            {countdown !== null && (
              <div className="curtain-count" key={countdown}>
                <span>🙈</span>
                <p>עוצמים עיניים</p>
                <b>{countdown}</b>
              </div>
            )}
          </div>
        </div>
      )
    },
  }
}
