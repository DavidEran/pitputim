import type { CSSProperties } from 'react'
import { ChoiceRow, EarButton } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import { PLAYER_PAINT, playerNames, seats } from '../game/players'
import type { Player, Run } from '../game/run'
import { useStore } from '../game/store'
import { WORLDS } from '../theme/worlds'
import { SwapIcon } from '../ui/icons'
import { createRace } from './raceScript'

export function raceGame(run: Run): Game {
  const { view, taps, play, swap, squares } = createRace(run)
  const { world } = run.deps
  const names = playerNames(run)
  const { Racer, Climber = Racer, moves } = WORLDS[world]

  return {
    run,
    play,
    View: function Race() {
      const state = useStore(view)
      const { sides, round, moving, winner, childSide } = state
      const [first, second] = seats(childSide)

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

      /** From the bottom up, one step for every word. */
      const lane = (who: Player) => (
        <div key={who} className={`lane lane-${who} ${winner === who ? 'won' : ''}`}>
          <div className="finish" />
          {Array.from({ length: squares + 1 }, (_, step) => (
            <i key={step} className={`step ${step <= state[who] ? 'done' : ''}`} style={{ '--at': step / squares } as CSSProperties} />
          ))}
          <div className={`racer ${moving === who ? 'moving' : ''}`} style={{ '--at': state[who] / squares } as CSSProperties}>
            <Climber paint={PLAYER_PAINT[who]} />
          </div>
        </div>
      )

      return (
        <div className={`race world-${world}`}>
          {column(first)}
          <div className={`race-middle moves-${moves}`}>
            {lane(first)}
            <div className="race-buttons">
              {sides && <EarButton run={run} wordId={state.targetId} />}
              <button type="button" className="swap-button" onClick={swap}>
                <SwapIcon /> להחליף צדדים
              </button>
            </div>
            {lane(second)}
          </div>
          {column(second)}
        </div>
      )
    },
  }
}
