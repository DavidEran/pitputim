import { useState, type ReactNode } from 'react'
import type { GameId } from '../db/types'
import { adviceOn, GAMES, shortageOf, type Shortage } from '../engine/menu'
import type { Kit } from '../game/kit'
import { paintsOf } from '../game/players'
import type { ParentStart } from '../parent/ParentArea'
import { waiting } from '../theme/album'
import { RacerArt, RACERS } from '../theme/worlds'
import { adviceText, shortageText } from '../ui/advice'
import { AlbumArt } from '../ui/Album'
import { Bubble } from '../ui/Bubble'
import { ChildPicture, ChildRacer } from '../ui/ChildRacer'
import { GAME_NAMES, GameArt } from '../ui/GameArt'
import { HoldButton } from '../ui/HoldButton'
import { PaintIcon, ParentIcon, PlusIcon, TipIcon } from '../ui/icons'
import { Tips } from '../ui/Tips'

type Open = { bubble: 'tips' } | { bubble: 'children' } | { bubble: 'short'; game: GameId; short: Shortage } | { bubble: 'advice'; game: GameId; advice: Shortage }

/** How long to press when the parent area is locked. */
const LOCK_HOLD_MS = 2000

/** The child's main screen (spec §5.1): one big picture button per game, and the sticker album at the top. */
export function MainScreen({
  kit,
  onPlay,
  onPlayAnyway,
  onAlbum,
  onAvatar,
  onOpenParent,
  onChild,
}: {
  kit: Kit
  onPlay: (game: GameId) => void
  /** The parent read the advice to wait, and decided to play. */
  onPlayAnyway: (game: GameId) => void
  onAlbum: () => void
  /** The child's own figure. */
  onAvatar: () => void
  onOpenParent: (start?: ParentStart) => void
  onChild: (id: string) => void
}) {
  const { child, children, snapshot, stickers, recommended, racer, locked } = kit
  const [open, setOpen] = useState<Open | null>(null)
  const close = () => setOpen(null)
  const empty = snapshot.inPlay.length === 0
  /** New stickers that wait in the album. */
  const fresh = waiting(stickers).length
  const several = children.length > 1
  /** A way into the parent area. If the parents lock it, it takes a long press. */
  const toParents = (className: string, start: ParentStart | undefined, children: ReactNode) =>
    locked ? (
      <HoldButton ms={LOCK_HOLD_MS} className={className} onHold={() => onOpenParent(start)}>
        {children}
      </HoldButton>
    ) : (
      <button type="button" className={className} onClick={() => onOpenParent(start)}>
        {children}
      </button>
    )
  return (
    <main className="main-screen">
      <Scenery kit={kit} />
      <div className="top-bar">
        {/* One child goes straight to the figure. With more of them the first question is who plays. */}
        <button type="button" className="child-button" onClick={() => (several ? setOpen({ bubble: 'children' }) : onAvatar())}>
          <ChildPicture child={child} />
          <span>{child.name || (several ? 'מי משחק?' : 'הדמות שלי')}</span>
          {!several && <PaintIcon />}
        </button>
        {(!empty || stickers.length > 0) && (
          <button type="button" className="top-button album-button" onClick={onAlbum}>
            <AlbumArt />
            <span>המדבקות שלי</span>
            {fresh > 0 && <b aria-label={`${fresh} מחכות`}>{fresh}</b>}
          </button>
        )}
        <button type="button" className="top-button" onClick={() => setOpen({ bubble: 'tips' })}>
          <TipIcon />
          <span>איך משחקים יחד?</span>
        </button>
        {toParents(
          `top-button ${empty ? 'pulse' : ''}`,
          undefined,
          <>
            <ParentIcon />
            <span>הורים</span>
          </>,
        )}
      </div>
      {empty ? (
        <div className="empty-state">
          <ChildRacer child={child} />
          {/* There is something to do right away. */}
          {!shortageOf(snapshot, 'story') && (
            <button type="button" className="game-button tint-story first-story" onClick={() => onPlay('story')}>
              <GameArt game="story" racer={racer} />
              <span className="game-name">בינתיים: סיפור</span>
            </button>
          )}
          {kit.data.sets.some((s) => !s.story) ? (
            <>
              <p>אין עכשיו כרטיסיות במשחק</p>
              {toParents('button primary wide', 'sets', 'לבחור סטים למשחק')}
            </>
          ) : (
            <>
              <p>עוד אין כרטיסיות במשחק</p>
              {toParents(
                'button primary wide',
                'add-cards',
                <>
                  <PlusIcon /> להוסיף כרטיסיות
                </>,
              )}
            </>
          )}
        </div>
      ) : (
        <nav className="game-grid">
          {GAMES.map((game) => {
            const short = shortageOf(snapshot, game)
            const advice = child.settings.playAnyway.includes(game) ? undefined : adviceOn(snapshot, game)
            const tap = () => {
              if (short) setOpen({ bubble: 'short', game, short })
              else if (advice) setOpen({ bubble: 'advice', game, advice })
              else onPlay(game)
            }
            return (
              <button
                key={game}
                type="button"
                className={`game-button tint-${game} ${short ? 'short' : game === recommended ? 'recommended' : ''}`}
                onClick={tap}
              >
                <GameArt game={game} racer={racer} />
                <span className="game-name">{GAME_NAMES[game]}</span>
                {(short || advice) && <span className="game-note">{short ? <PlusIcon /> : <TipIcon />}</span>}
              </button>
            )
          })}
        </nav>
      )}
      {open?.bubble === 'tips' && <Tips onClose={close} />}
      {open?.bubble === 'short' && (
        <Bubble title={open.short.need === 'stories' ? 'אין סיפורים במשחק' : `"${GAME_NAMES[open.game]}": חסרות כרטיסיות`} from="middle" onClose={close}>
          <p>{shortageText(open.short)}</p>
          <div className="bubble-buttons">
            {open.short.need === 'stories' ? toParents('button primary', 'stories', 'לסיפורים') : toParents('button primary', 'add-cards', 'להוסיף כרטיסיות')}
          </div>
        </Bubble>
      )}
      {open?.bubble === 'advice' && (
        <AdviceBubble {...open} onClose={close} toParents={toParents} onPlay={() => onPlayAnyway(open.game)} />
      )}
      {open?.bubble === 'children' && (
        <Bubble title="מי משחק?" from="right" onClose={close}>
          <div className="child-list">
            {children.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`child-choice ${c.id === child.id ? 'on' : ''}`}
                aria-pressed={c.id === child.id}
                onClick={() => {
                  close()
                  if (c.id !== child.id) onChild(c.id)
                }}
              >
                <ChildPicture child={c} />
                <b>{c.name || 'בלי שם'}</b>
              </button>
            ))}
            <button type="button" className="child-choice" onClick={onAvatar}>
              <PaintIcon />
              <b>הדמות שלי</b>
            </button>
            {toParents(
              'child-choice add',
              'children',
              <>
                <PlusIcon />
                <b>להוסיף או לערוך</b>
              </>,
            )}
          </div>
        </Bubble>
      )}
    </main>
  )
}

/** What the app advises before this game, and why. The parent decides, and is asked only once. */
function AdviceBubble({
  game,
  advice,
  onPlay,
  onClose,
  toParents,
}: {
  game: GameId
  advice: Shortage
  onPlay: () => void
  onClose: () => void
  toParents: (className: string, start: ParentStart, children: ReactNode) => ReactNode
}) {
  const known = advice.need === 'known' || advice.need === 'sure'
  return (
    <Bubble title={`המלצה לפני "${GAME_NAMES[game]}"`} from="middle" onClose={onClose}>
      <p>{adviceText(advice)}</p>
      <p>
        <b>ההחלטה שלכם.</b> אם בוחרים לשחק עכשיו, המשחק ייפתח ישר גם בפעמים הבאות.
      </p>
      <div className="bubble-buttons">
        {toParents('button', known ? 'known' : 'add-cards', known ? 'לסמן מילים מוכרות' : 'להוסיף כרטיסיות')}
        <button type="button" className="button primary" onClick={onPlay}>
          לשחק עכשיו
        </button>
      </div>
    </Bubble>
  )
}

/** Sky, hills and the racer of the child's world. */
function Scenery({ kit: { racer, child } }: { kit: Kit }) {
  return (
    <div className={`scenery world-${RACERS[racer].world}`} aria-hidden="true">
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="hills">
        <path d="M0 130Q200 30 430 110T860 90T1200 120V300H0Z" fill="#c5e6b0" />
        <path d="M0 190Q260 100 560 170T1200 150V300H0Z" fill="#a4d58d" />
      </svg>
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="road" />
      <div className={`scenery-racer moves-${RACERS[racer].moves}`}>
        <RacerArt racer={racer} paint={paintsOf(child.settings).child} driver={child.avatar} />
      </div>
    </div>
  )
}
