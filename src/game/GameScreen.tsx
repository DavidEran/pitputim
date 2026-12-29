import { useEffect, type ComponentType } from 'react'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { Truck } from '../theme/Truck'
import { AlbumArt } from '../ui/Album'
import { HelpIcon, HomeIcon, PauseIcon, PlayIcon } from '../ui/icons'
import { CardImage } from './Choices'
import { Confetti } from './Confetti'
import type { Run, RunView } from './run'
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

const END_MS = 5200

/** What every game has around it: the pause button, the naming moment and the end (spec §5.2). */
export function GameScreen({ game, onExit }: { game: Game; onExit: () => void }) {
  const { run, View } = game
  const { paused, hint, naming, ended } = useStore(run.view)

  useEffect(() => {
    const leave = () => {
      if (document.visibilityState === 'hidden') run.pause('away')
    }
    document.addEventListener('visibilitychange', leave)
    return () => document.removeEventListener('visibilitychange', leave)
  }, [run])

  useEffect(() => {
    if (!ended) return
    const timer = setTimeout(onExit, ended.sticker ? END_MS : 0)
    return () => clearTimeout(timer)
  }, [ended, onExit])

  if (ended) return ended.sticker ? <EndScreen sticker={ended.sticker} onExit={onExit} /> : null
  return (
    <main className={`game game-${run.game} ${paused ? 'is-paused' : ''}`}>
      <button type="button" className="corner-button" aria-label="עצירה" onClick={() => run.pause('menu')}>
        <PauseIcon />
      </button>
      <p className="hint-corner" aria-hidden={!hint}>
        {hint}
      </p>
      <View />
      {naming && <NamingMoment run={run} naming={naming} />}
      {paused && (
        <PauseMenu
          onResume={() => run.resume()}
          onHome={() => run.quit()}
          onHelp={
            game.help && paused === 'menu'
              ? () => {
                  run.resume()
                  game.help!()
                }
              : undefined
          }
        />
      )}
    </main>
  )
}

function NamingMoment({ run, naming }: { run: Run; naming: NonNullable<RunView['naming']> }) {
  return (
    <div className={`naming naming-${naming.phase}`} onPointerDown={() => run.namingTap.send()}>
      <div className="naming-card">
        <CardImage run={run} card={naming.card} />
      </div>
      <Truck className={naming.phase === 'dump' ? 'dumping' : ''} />
    </div>
  )
}

function PauseMenu({ onResume, onHome, onHelp }: { onResume: () => void; onHome: () => void; onHelp?: () => void }) {
  return (
    <div className="pause-menu">
      <button type="button" className="pause-resume" onClick={onResume} aria-label="להמשיך">
        <PlayIcon />
        <span>להמשיך</span>
      </button>
      <div className="pause-row">
        {onHelp && (
          <button type="button" className="pause-small" onClick={onHelp}>
            <HelpIcon /> עזרה בחלק אחד
          </button>
        )}
        <button type="button" className="pause-small" onClick={onHome}>
          <HomeIcon /> למסך הראשי
        </button>
      </div>
    </div>
  )
}

/** Confetti, and a new sticker that flies into the album. */
function EndScreen({ sticker, onExit }: { sticker: string; onExit: () => void }) {
  return (
    <main className="end-screen" onClick={onExit}>
      <div className="end-rays" aria-hidden="true" />
      <div className="end-sticker">
        <Sticker emoji={sticker} />
      </div>
      <div className="end-album">
        <AlbumArt />
      </div>
      <Confetti />
    </main>
  )
}

export function Sticker({ emoji }: { emoji: string }) {
  return <span className="sticker">{emoji}</span>
}
