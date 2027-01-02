import type { CSSProperties } from 'react'
import { CardImage, ChoiceRow, EarButton } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { thing, wordItself } from '../ui/ask'
import { Listener } from '../ui/Listener'
import { createMissing } from './missingScript'

export function missingGame(run: Run): Game {
  const { view, taps, skips, play } = createMissing(run)
  return {
    run,
    play,
    View: function Missing() {
      const { round, board, dealt, countdown, coveredId, asking, choices } = useStore(view)
      const waiting = asking === 'quiet' || asking === 'hint'
      const covered = coveredId ? run.word(coveredId).word : undefined
      return (
        <div className="stage missing">
          {asking && <h1 className="missing-ask">מה חסר?</h1>}
          <div className="missing-board" key={`board${round}`} style={{ '--n': board.length } as CSSProperties}>
            {board.map((card, i) => (
              <div key={card.wordId} className={`card ${i < dealt ? 'dealt' : 'waiting'}`}>
                <span className="card-face">
                  <CardImage run={run} card={card} />
                </span>
                <button
                  type="button"
                  className={`cover ${card.wordId === coveredId ? 'on' : ''}`}
                  aria-label="לתשובות"
                  disabled={!waiting || card.wordId !== coveredId}
                  onPointerDown={() => skips.send()}
                >
                  ?
                </button>
              </div>
            ))}
          </div>
          {/* The answers have a place of their own from the start: nothing moves under a finger. */}
          <div className="missing-below">
            {choices ? (
              <>
                <ChoiceRow key={`choices${round}`} run={run} choices={choices} onPick={taps.send} />
                {/* Before a mistake it would give the answer away. */}
                {choices.dimmed.length > 0 && <EarButton run={run} wordId={choices.targetId} />}
              </>
            ) : asking ? (
              <>
                <p className="parent-line" key={asking}>
                  {asking === 'quiet' ? (
                    <>מחכים רגע. כבר יש תשובה בקול? מקישים על סימן השאלה.</>
                  ) : (
                    <>
                      <b>רמז:</b> אומרים רק את תחילת {covered && thing(covered)}
                      {covered?.label && <b> "{wordItself(covered)}"</b>}
                    </>
                  )}
                </p>
                <Listener />
              </>
            ) : (
              <p className="parent-line">מסתכלים וזוכרים…</p>
            )}
          </div>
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
