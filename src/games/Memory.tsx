import type { CSSProperties } from 'react'
import { apart } from '../engine/label'
import { CardImage, Verdict } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import { playerNames, seats } from '../game/players'
import type { Player, Run } from '../game/run'
import { SizeChoice, type Size } from '../game/SizeChoice'
import { useStore } from '../game/store'
import { RacerArt } from '../theme/worlds'
import { Face } from '../ui/Face'
import { createMemory, pairsOf, type Pairs } from './memoryScript'

/** Cards in a row. */
const columnsFor = (pairs: number) => (pairs > 3 ? 4 : pairs)

export function memoryGame(run: Run): Game {
  const { view, chosen, taps, play } = createMemory(run)
  const { racer } = run.deps
  const names = playerNames(run)
  const words = apart(run.snapshot.inPlay).length
  const pairs: Pairs[] = words < 3 ? [2, 3, 6] : [3, 6, 8]
  const sizes = pairs.map(
    (value): Size<Pairs> => ({
      value,
      squares: value * 2,
      columns: columnsFor(value),
      locked: words < value ? `צריך ${value} מילים` : undefined,
    }),
  )

  return {
    run,
    play,
    View: function Memory() {
      const state = useStore(view)
      const { deck, open, taken, turn, match } = state
      const { paints } = useStore(run.view)
      if (!deck.length) {
        return <SizeChoice title="כמה זוגות?" sizes={sizes} last={run.settings.memoryPairs} onChoose={chosen.send} />
      }
      const columns = columnsFor(deck.length / 2)
      const player = (who: Player) => {
        const pairs = pairsOf(state, who)
        return (
          <section key={who} className={`memory-side side-${who} ${turn === who ? 'turn' : ''}`}>
            <RacerArt racer={racer} paint={paints[who]} driver={who === 'child' ? run.child.avatar : undefined} />
            <h2>
              {who === 'child' && <Face look={run.child.avatar} />}
              {names[who]}
            </h2>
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
      const [first, second] = seats(run.settings.raceSide)
      return (
        <div className="memory">
          {player(first)}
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
                      <RacerArt racer={racer} paint="purple" />
                    </span>
                    <span className="memory-front">
                      <CardImage run={run} card={card} />
                    </span>
                  </span>
                  <Verdict right={up && match ? true : undefined} />
                </button>
              )
            })}
          </div>
          {player(second)}
        </div>
      )
    },
  }
}
