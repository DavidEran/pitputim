import { useEffect, useState, type ComponentType } from 'react'
import { adviceOn } from '../engine/menu'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { adviceText } from '../ui/advice'
import { Bubble } from '../ui/Bubble'
import { GAME_NAMES } from '../ui/GameArt'
import { HelpIcon, HomeIcon, PauseIcon, PlayIcon, RotateIcon } from '../ui/icons'
import { EndScreen } from './EndScreen'
import { helpFor } from './help'
import { Road } from './Road'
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
export function GameScreen({ game, onAgain, onExit, onAlbum }: { game: Game; onAgain: () => void; onExit: () => void; onAlbum: () => void }) {
  const { run, View } = game
  const { paused, sayNow, ended } = useStore(run.view)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const leave = () => {
      if (document.visibilityState === 'hidden') run.pause('away')
    }
    document.addEventListener('visibilitychange', leave)
    return () => document.removeEventListener('visibilitychange', leave)
  }, [run])

  const nothing = ended !== null && !ended.played
  useEffect(() => {
    if (nothing && !leaving) onExit()
  }, [nothing, leaving, onExit])

  /** Stops in the middle, without the end screen. What was answered is kept, and a sticker that was earned on the way is shown first. */
  function leave(next: () => void) {
    run.quit()
    if (run.view.get().ended?.stickers.length) return
    setLeaving(true)
    next()
  }

  if (nothing || leaving) return null
  if (ended) return <EndScreen run={run} onAgain={onAgain} onHome={onExit} onAlbum={onAlbum} />
  return (
    <main className={`game game-${run.game} ${paused ? 'is-paused' : ''}`}>
      <div className="corner">
        <button type="button" className="corner-button" aria-label="עצירה" onClick={() => run.pause('menu')}>
          <PauseIcon />
        </button>
        <button type="button" className="corner-button" aria-label="איך משחקים?" onClick={() => run.pause('help')}>
          <HelpIcon />
        </button>
      </div>
      {sayNow && (
        <p className="say-now">
          אִמרו: <b>{sayNow}</b>
        </p>
      )}
      <Road run={run} />
      <View />
      {paused === 'help' ? (
        <HelpBubble game={game} />
      ) : (
        // The race shows its colors by itself.
        paused && paused !== 'colors' && (
          <PauseMenu onResume={() => run.resume()} onRestart={() => leave(onAgain)} onHome={() => leave(onExit)} />
        )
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

function PauseMenu({ onResume, onRestart, onHome }: { onResume: () => void; onRestart: () => void; onHome: () => void }) {
  return (
    <div className="pause-menu">
      <button type="button" className="pause-resume" onClick={onResume} aria-label="להמשיך">
        <PlayIcon />
        <span>להמשיך</span>
      </button>
      <div className="pause-more">
        <button type="button" onClick={onRestart}>
          <RotateIcon /> מההתחלה
        </button>
        <button type="button" onClick={onHome}>
          <HomeIcon /> לסיים ולחזור למסך הראשי
        </button>
      </div>
    </div>
  )
}
