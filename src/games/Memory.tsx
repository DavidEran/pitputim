import type { CSSProperties } from 'react'
import { apart } from '../engine/label'
import { CardImage } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import { PLAYER_PAINT, playerNames } from '../game/players'
import type { Player, Run } from '../game/run'
import { SizeChoice, type Size } from '../game/SizeChoice'
import { useStore } from '../game/store'
import { WorldRacer } from '../theme/worlds'
import { createMemory, pairsOf, type Pairs } from './memoryScript'

const PAIRS: Pairs[] = [3, 6, 8]
/** Cards in a row. */
const COLUMNS: Record<Pairs, number> = { 3: 3, 6: 4, 8: 4 }

export function memoryGame(run: Run): Game {
  const { view, chosen, taps, play } = createMemory(run)
  const { world } = run.deps
  const names = playerNames(run)
  const words = apart(run.snapshot.inPlay).length
  const sizes = PAIRS.map(
    (value): Size<Pairs> => ({
      value,
      squares: value * 2,
      columns: COLUMNS[value],
      locked: words < value ? `צריך ${value} מילים` : undefined,
    }),
  )

  return {
    run,
    play,
    View: function Memory() {
      const state = useStore(view)
      const { deck, open, taken, turn, match } = state
      if (!deck.length) {
        return <SizeChoice title="כמה זוגות?" sizes={sizes} last={run.settings.memoryPairs} onChoose={chosen.send} />
      }
      const columns = COLUMNS[(deck.length / 2) as Pairs]
      const player = (who: Player) => {
        const pairs = pairsOf(state, who)
        return (
          <section key={who} className={`memory-side side-${who} ${turn === who ? 'turn' : ''}`}>
            <WorldRacer world={world} paint={PLAYER_PAINT[who]} />
            <h2>{names[who]}</h2>
            <p className="memory-turn">{turn === who ? 'עכשיו התור!' : ''}</p>
            <div className="memory-pairs">
              {pairs.map((card) => (
                <span key={card.wordId} className="memory-pair">
                  <CardImage run={run} card={card} />
                </span>
              ))}
            </div>
          </section>
        )
      }
      const order: Player[] = run.settings.raceSide === 'right' ? ['child', 'parent'] : ['parent', 'child']
      return (
        <div className="memory">
          {player(order[0])}
          <div className="memory-table" style={{ '--cols': columns, '--rows': deck.length / columns } as CSSProperties}>
            {deck.map((card, i) => {
              const up = open.includes(i)
              const owner = taken[i]
              return (
                <button
                  key={i}
                  type="button"
                  className={`memory-card ${up || owner ? 'up' : ''} ${up && match ? 'match' : ''} ${owner ? `gone to-${owner}` : ''}`}
                  style={{ '--i': i } as CSSProperties}
                  aria-label={`כרטיסייה ${i + 1}`}
                  data-word={card.wordId}
                  disabled={up || owner !== undefined}
                  onPointerDown={() => taps.send(i)}
                >
                  <span className="memory-inner">
                    <span className="memory-back">
                      <WorldRacer world={world} paint="purple" />
                    </span>
                    <span className="memory-front">
                      <CardImage run={run} card={card} />
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
          {player(order[1])}
        </div>
      )
    },
  }
}
