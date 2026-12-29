import { useState, type CSSProperties, type ReactNode } from 'react'
import type { AvatarLook, Paint } from '../db/types'
import { ChoiceRow, EarButton } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import { playerNames, seats } from '../game/players'
import type { Paints, Player, Run } from '../game/run'
import { useStore } from '../game/store'
import { PAINT, PAINTS } from '../theme/paint'
import { RACERS, turned } from '../theme/worlds'
import { Face } from '../ui/Face'
import { CheckIcon, HomeIcon, PaintIcon, SwapIcon } from '../ui/icons'
import { createRace } from './raceScript'

const colorsOf = (paint: Paint) => ({ '--side': PAINT[paint].mid, '--side-dark': PAINT[paint].dark }) as CSSProperties

export function raceGame(run: Run): Game {
  const { view, taps, play, swap, setColors, squares } = createRace(run)
  const character = RACERS[run.deps.racer]
  const names = playerNames(run)
  const { Racer, Climber = Racer, moves, world } = character

  return {
    run,
    play,
    View: function Race() {
      const state = useStore(view)
      const { paints, paused } = useStore(run.view)
      const { sides, round, moving, winner, childSide, colored } = state
      const [first, second] = seats(childSide)

      const column = (who: Player) => {
        const side = sides?.[who]
        return (
          <section
            key={who}
            className={`race-side ${side?.locked ? 'locked' : ''} ${moving && !side?.picked ? 'late' : ''}`}
            style={colorsOf(paints[who])}
          >
            <h2>
              {who === 'child' && <Face look={run.child.avatar} />}
              {names[who]}
            </h2>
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
        <div key={who} className={`lane ${winner === who ? 'won' : ''}`} style={colorsOf(paints[who])}>
          <div className="finish" />
          {Array.from({ length: squares + 1 }, (_, step) => (
            <i key={step} className={`step ${step <= state[who] ? 'done' : ''}`} style={{ '--at': step / squares } as CSSProperties} />
          ))}
          <div className={`racer ${moving === who ? 'moving' : ''}`} style={{ '--at': state[who] / squares } as CSSProperties}>
            <Climber paint={paints[who]} />
          </div>
        </div>
      )

      return (
        <div className={`race world-${world}`}>
          {column(first)}
          <div className={`race-middle moves-${moves} ${turned(character) ? 'turned' : ''}`}>
            {lane(first)}
            <div className="race-buttons">
              {sides && <EarButton run={run} wordId={state.targetId} />}
              <button type="button" className="swap-button" onClick={swap}>
                <SwapIcon /> להחליף צדדים
              </button>
              <button type="button" className="swap-button" onClick={() => run.pause('colors')}>
                <PaintIcon /> להחליף צבע
              </button>
            </div>
            {lane(second)}
          </div>
          {column(second)}
          {paused === 'colors' && (
            <Colors
              order={[first, second]}
              names={names}
              avatar={run.child.avatar}
              chosen={colored ? paints : { child: run.settings.paint }}
              onDone={setColors}
              onLeave={colored ? undefined : () => run.quit()}
            >
              {(paint) => <Climber paint={paint} />}
            </Colors>
          )}
        </div>
      )
    },
  }
}

/** Each side chooses its own color, over the whole screen. Nobody can take the color of the other one. */
function Colors({
  order,
  names,
  avatar,
  chosen,
  onDone,
  onLeave,
  children,
}: {
  order: Player[]
  names: Record<Player, string>
  avatar?: AvatarLook
  chosen: Partial<Paints>
  onDone: (paints: Paints) => void
  /** Before the race has started there is no pause menu to leave from. */
  onLeave?: () => void
  children: (paint: Paint) => ReactNode
}) {
  const [picks, setPicks] = useState(chosen)
  const { child, parent } = picks
  const side = (who: Player) => {
    const [mine, theirs] = who === 'child' ? [child, parent] : [parent, child]
    return (
      <section key={who} className="race-side" style={mine ? colorsOf(mine) : undefined}>
        <h2>
          {who === 'child' && <Face look={avatar} />}
          {names[who]}
        </h2>
        <div className="paint-choices">
          {PAINTS.map((paint) => (
            <button
              key={paint}
              type="button"
              className={paint === mine ? 'on' : ''}
              aria-label={PAINT[paint].name}
              aria-pressed={paint === mine}
              disabled={paint === theirs}
              onClick={() => setPicks({ ...picks, [who]: paint })}
            >
              {children(paint)}
              {paint === mine && (
                <span className="tile-check">
                  <CheckIcon />
                </span>
              )}
            </button>
          ))}
        </div>
      </section>
    )
  }
  return (
    <div className="race-colors">
      {side(order[0])}
      <div className="race-colors-middle">
        <h1>בוחרים צבע</h1>
        <button type="button" className="end-button primary" disabled={!child || !parent} onClick={() => child && parent && onDone({ child, parent })}>
          {onLeave ? 'מתחילים!' : 'ממשיכים!'}
        </button>
        {onLeave && (
          <button type="button" className="button" onClick={onLeave}>
            <HomeIcon /> למסך הראשי
          </button>
        )}
      </div>
      {side(order[1])}
    </div>
  )
}
