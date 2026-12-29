import type { CSSProperties } from 'react'
import { CardFace, EarButton, stateOf } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { createBubbles } from './bubblesScript'

/** The first bubbles are already on their way up: for how long, as a share of the time. */
const UNDERWAY = [0.3, 0.09, 0.42, 0.19]
/** Seconds from the bottom to the top. Another pace in every column. */
const RISE = [16, 18.5, 17, 19.5]

export function bubblesGame(run: Run): Game {
  const { view, taps, play } = createBubbles(run)
  return {
    run,
    play,
    View: function Bubbles() {
      const { bubbles, choices } = useStore(view)
      if (!choices) return null
      return (
        <div className="bubbles">
          <div className="specks" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} style={{ '--i': i } as CSSProperties} />
            ))}
          </div>
          <div className="columns" style={{ '--n': bubbles.length } as CSSProperties}>
            {bubbles.map(({ id, card, leaving }, i) => {
              const state = stateOf(choices, card)
              const start = id < bubbles.length ? UNDERWAY[i] : 0
              return (
                <div className="column" key={i}>
                  <div
                    key={id}
                    className={`float ${state === 'picked' ? 'still' : ''}`}
                    style={{ animationDuration: `${RISE[i]}s`, animationDelay: `${-start * RISE[i]}s` }}
                  >
                    <button
                      type="button"
                      className={`card soap ${state} ${leaving ? 'leaving' : ''}`}
                      aria-label={`בועה ${i + 1}`}
                      data-word={card.wordId}
                      disabled={state === 'dimmed' || choices.picked}
                      onPointerDown={() => taps.send(card.wordId)}
                    >
                      <CardFace run={run} card={card} choices={choices} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <EarButton run={run} wordId={choices.targetId} />
        </div>
      )
    },
  }
}
