import type { CSSProperties } from 'react'
import { ChoiceRow, EarButton } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { Truck, type Paint } from '../theme/Truck'
import { createRace } from './raceScript'

const PAINT: Record<'child' | 'parent', Paint> = { child: 'green', parent: 'orange' }

export function raceGame(run: Run): Game {
  const { view, taps, play, squares } = createRace(run)

  const side = (who: 'child' | 'parent') =>
    function Side() {
      const { turn, turnNumber, choices } = useStore(view)
      const mine = turn === who
      return (
        <section className={`race-side side-${who} ${mine ? 'on' : ''}`}>
          {mine && choices ? (
            <ChoiceRow key={turnNumber} run={run} choices={choices} onPick={taps.send} className="column" />
          ) : (
            <Truck paint={PAINT[who]} />
          )}
        </section>
      )
    }
  const ChildSide = side('child')
  const ParentSide = side('parent')

  return {
    run,
    play,
    View: function Race() {
      const state = useStore(view)
      return (
        <div className="race">
          <ChildSide />
          <div className="race-middle">
            {(['parent', 'child'] as const).map((who) => (
              <div key={who} className={`lane lane-${who} ${state.turn === who ? 'on' : ''}`}>
                <div className="finish" />
                <div
                  className={`racer ${state.moving === who ? 'moving' : ''}`}
                  style={{ '--at': state[who] / squares } as CSSProperties}
                >
                  <Truck paint={PAINT[who]} />
                </div>
              </div>
            ))}
            {state.choices ? <EarButton run={run} wordId={state.choices.targetId} /> : <div className="ear-space" />}
          </div>
          <ParentSide />
        </div>
      )
    },
  }
}
