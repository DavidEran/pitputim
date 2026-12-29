import type { CSSProperties } from 'react'
import { ChoiceRow, EarButton } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Player, Run } from '../game/run'
import { useStore } from '../game/store'
import type { Paint } from '../theme/paint'
import { WORLDS, WorldRacer } from '../theme/worlds'
import { SwapIcon } from '../ui/icons'
import { createRace } from './raceScript'

const PAINT: Record<Player, Paint> = { child: 'green', parent: 'orange' }

export function raceGame(run: Run): Game {
  const { view, taps, play, swap, squares } = createRace(run)
  const { world } = run.deps
  const names: Record<Player, string> = { child: run.child.name || 'אני', parent: 'הורה' }

  return {
    run,
    play,
    View: function Race() {
      const state = useStore(view)
      const { sides, round, moving, winner, childSide } = state
      const order: Player[] = childSide === 'right' ? ['child', 'parent'] : ['parent', 'child']

      const column = (who: Player) => {
        const side = sides?.[who]
        return (
          <section key={who} className={`race-side side-${who} ${side?.locked ? 'locked' : ''} ${moving && !side?.picked ? 'late' : ''}`}>
            <h2>{names[who]}</h2>
            {side && (
              <ChoiceRow
                key={round}
                run={run}
                choices={side}
                onPick={(wordId) => taps.send({ who, wordId })}
                className="column"
              />
            )}
          </section>
        )
      }

      return (
        <div className={`race world-${world}`}>
          {column(order[0])}
          <div className="race-middle">
            {(['child', 'parent'] as const).map((who) => (
              <div key={who} className={`lane lane-${who} ${winner === who ? 'won' : ''}`}>
                <div className="finish" />
                <div
                  className={`racer moves-${WORLDS[world].moves} ${moving === who ? 'moving' : ''}`}
                  style={{ '--at': state[who] / squares } as CSSProperties}
                >
                  <WorldRacer world={world} paint={PAINT[who]} />
                </div>
              </div>
            ))}
            <div className="race-buttons">
              {sides && <EarButton run={run} wordId={state.targetId} />}
              <button type="button" className="swap-button" onClick={swap}>
                <SwapIcon /> להחליף צדדים
              </button>
            </div>
          </div>
          {column(order[1])}
        </div>
      )
    },
  }
}
