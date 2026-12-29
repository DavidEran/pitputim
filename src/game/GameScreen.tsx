import { useEffect, type ComponentType } from 'react'
import { adviceOn } from '../engine/menu'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { adviceText } from '../ui/advice'
import { Bubble } from '../ui/Bubble'
import { GAME_NAMES } from '../ui/GameArt'
import { HelpIcon, HomeIcon, PauseIcon, PlayIcon } from '../ui/icons'
import { EndScreen } from './EndScreen'
import { helpFor } from './help'
import type { Run } from './run'
import { useStore } from './store'

/** One mini-game: its script, its screen, and for the puzzle a parent's help. */
export interface Game {
  run: Run
  play(): Promise<void>
  View: ComponentType
  help?: () => void
}

/** Starts the script. If it breaks, the run ends and the error goes into the report. */
export function startScript(game: Game): Game {
  game.play().catch((e: unknown) => {
    recordError(browserStore(), game.run.game, describeError(e))
    game.run.quit()
  })
  return game
}

/** What every game has around it: the pause and help buttons, and the end (spec §5.2). */
export function GameScreen({ game, onAgain, onExit }: { game: Game; onAgain: () => void; onExit: () => void }) {
  const { run, View } = game
  const { paused, sayNow, ended } = useStore(run.view)

  useEffect(() => {
    const leave = () => {
      if (document.visibilityState === 'hidden') run.pause('away')
    }
    document.addEventListener('visibilitychange', leave)
    return () => document.removeEventListener('visibilitychange', leave)
  }, [run])

  const nothing = ended !== null && !ended.played
  useEffect(() => {
    if (nothing) onExit()
  }, [nothing, onExit])

  if (nothing) return null
  if (ended) return <EndScreen run={run} onAgain={onAgain} onHome={onExit} />
  return (
    <main className={`game game-${run.game} ${paused ? 'is-paused' : ''}`}>
      <div className="corner">
        <button type="button" className="corner-button" aria-label="עצירה" onClick={() => run.pause('menu')}>
          <PauseIcon />
        </button>
        <button type="button" className="corner-button" aria-label="איך משחקים?" onClick={() => run.pause('help')}>
          <HelpIcon />
        </button>
        {sayNow && (
          <p className="say-now">
            אִמרו: <b>{sayNow}</b>
          </p>
        )}
      </div>
      <View />
      {paused === 'help' ? (
        <HelpBubble game={game} />
      ) : (
        paused && <PauseMenu onResume={() => run.resume()} onHome={() => run.quit()} />
      )}
    </main>
  )
}

function HelpBubble({ game: { run, help } }: { game: Game }) {
  const { how, say } = helpFor(run.game, run.settings)
  const advice = adviceOn(run.snapshot, run.game)
  return (
    <Bubble title={GAME_NAMES[run.game]} onClose={() => run.resume()}>
      <h3>איך משחקים?</h3>
      <p>{how}</p>
      <h3>מה אומרים בינתיים?</h3>
      <p>{say}</p>
      {advice && (
        <>
          <h3>המלצה</h3>
          <p>{adviceText(advice)}</p>
        </>
      )}
      <div className="bubble-buttons">
        {help && (
          <button
            type="button"
            className="button"
            onClick={() => {
              run.resume()
              help()
            }}
          >
            עזרה בחלק אחד
          </button>
        )}
        <button type="button" className="button primary" onClick={() => run.resume()}>
          הבנתי, ממשיכים
        </button>
      </div>
    </Bubble>
  )
}

function PauseMenu({ onResume, onHome }: { onResume: () => void; onHome: () => void }) {
  return (
    <div className="pause-menu">
      <button type="button" className="pause-resume" onClick={onResume} aria-label="להמשיך">
        <PlayIcon />
        <span>להמשיך</span>
      </button>
      <button type="button" className="pause-small" onClick={onHome}>
        <HomeIcon /> לסיים את המשחק
      </button>
    </div>
  )
}
