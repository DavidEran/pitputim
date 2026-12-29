import { useState } from 'react'
import type { GameId, WorldId } from '../db/types'
import { GAMES, lockOf, type GameLock } from '../engine/menu'
import { FEWEST } from '../engine/sort'
import type { Kit } from '../game/kit'
import type { ParentStart } from '../parent/ParentArea'
import { WORLDS, WorldRacer } from '../theme/worlds'
import { AlbumArt } from '../ui/Album'
import { Bubble } from '../ui/Bubble'
import { GAME_NAMES, GameArt } from '../ui/GameArt'
import { LockIcon, ParentIcon, PlusIcon, TipIcon } from '../ui/icons'
import { Tips } from '../ui/Tips'

type Open = { bubble: 'tips' } | { bubble: 'children' } | { bubble: 'lock'; game: GameId; lock: GameLock }

/** The child's main screen (spec §5.1): one big picture button per game, and the sticker album. */
export function MainScreen({
  kit,
  onPlay,
  onAlbum,
  onOpenParent,
  onChild,
}: {
  kit: Kit
  onPlay: (game: GameId) => void
  onAlbum: () => void
  onOpenParent: (start?: ParentStart) => void
  onChild: (id: string) => void
}) {
  const { child, children, snapshot, recommended, world } = kit
  const [open, setOpen] = useState<Open | null>(null)
  const close = () => setOpen(null)
  const empty = snapshot.inPlay.length === 0
  return (
    <main className="main-screen">
      <Scenery world={world} />
      <div className="top-bar">
        <button type="button" className="child-button" onClick={() => setOpen({ bubble: 'children' })}>
          <WorldRacer world={child.worlds[0]} paint="green" />
          <span>{child.name || 'מי משחק?'}</span>
        </button>
        <button type="button" className="top-button" onClick={() => setOpen({ bubble: 'tips' })}>
          <TipIcon />
          <span>איך משחקים יחד?</span>
        </button>
        <button type="button" className={`top-button ${empty ? 'pulse' : ''}`} onClick={() => onOpenParent()}>
          <ParentIcon />
          <span>הורים</span>
        </button>
      </div>
      {empty ? (
        <div className="empty-state">
          <WorldRacer world={world} paint="green" />
          {kit.data.sets.length ? (
            <>
              <p>אין עכשיו כרטיסיות במשחק</p>
              <button type="button" className="button primary wide" onClick={() => onOpenParent('sets')}>
                לבחור סטים למשחק
              </button>
            </>
          ) : (
            <>
              <p>עוד אין כרטיסיות במשחק</p>
              <button type="button" className="button primary wide" onClick={() => onOpenParent('add-cards')}>
                <PlusIcon /> להוסיף כרטיסיות
              </button>
            </>
          )}
        </div>
      ) : (
        <nav className="game-grid" data-count={GAMES.length + 1}>
          {GAMES.map((game) => {
            const lock = lockOf(snapshot, game)
            return (
              <button
                key={game}
                type="button"
                className={`game-button tint-${game} ${lock ? 'locked' : game === recommended ? 'recommended' : ''}`}
                onClick={() => (lock ? setOpen({ bubble: 'lock', game, lock }) : onPlay(game))}
              >
                <GameArt game={game} world={world} />
                <span className="game-name">{GAME_NAMES[game]}</span>
                {lock && (
                  <span className="game-lock">
                    <LockIcon />
                  </span>
                )}
              </button>
            )
          })}
          <button type="button" className="game-button tint-album" onClick={onAlbum}>
            <AlbumArt />
            <span className="game-name">המדבקות שלי</span>
          </button>
        </nav>
      )}
      {open?.bubble === 'tips' && <Tips onClose={close} />}
      {open?.bubble === 'lock' && <LockBubble {...open} onClose={close} onOpenParent={onOpenParent} />}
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
                <WorldRacer world={c.worlds[0]} paint="green" />
                <b>{c.name || 'בלי שם'}</b>
              </button>
            ))}
            <button type="button" className="child-choice add" onClick={() => onOpenParent('children')}>
              <PlusIcon />
              <b>להוסיף או לערוך</b>
            </button>
          </div>
        </Bubble>
      )}
    </main>
  )
}

function whyLocked(lock: GameLock): string {
  switch (lock.need) {
    case 'words':
      return `במשחק הזה צריך ${lock.count} מילים שונות, ויש עכשיו ${lock.have}.`
    case 'known':
      return `במשחק הזה צריך ${lock.count} מילים מוכרות שונות, ויש עכשיו ${lock.have}. מילה נחשבת מוכרת כשמסמנים אותה, או אחרי שזוהתה נכון פעמיים ברצף במשחקים.`
    case 'sure':
      return `במשחק הזה נשמעים גם שמות לא נכונים, ולכן צריך ${lock.count} מילים שכבר מוכרות היטב. יש עכשיו ${lock.have}. מילה נחשבת מוכרת היטב כשמסמנים אותה, או אחרי שזוהתה נכון 3 פעמים ברצף, ביותר מיום אחד.`
    case 'baskets':
      return `במשחק הזה ממיינים לשני סלים, וצריך לפחות ${FEWEST} מילים לכל סל, למשל ${FEWEST} חיות ו-${FEWEST} בגדים. לתמונות שצילמתם בוחרים במסך של המילה לאן היא שייכת.`
  }
}

/** Why a game is closed, and the way to open it. */
function LockBubble({
  game,
  lock,
  onClose,
  onOpenParent,
}: {
  game: GameId
  lock: GameLock
  onClose: () => void
  onOpenParent: (start: ParentStart) => void
}) {
  const known = lock.need === 'known' || lock.need === 'sure'
  return (
    <Bubble title={`"${GAME_NAMES[game]}" עוד נעול`} from="middle" onClose={onClose}>
      <p>{whyLocked(lock)}</p>
      <div className="bubble-buttons">
        <button type="button" className="button primary" onClick={() => onOpenParent(known ? 'known' : 'add-cards')}>
          {known ? 'לסמן מילים מוכרות' : 'להוסיף כרטיסיות'}
        </button>
      </div>
    </Bubble>
  )
}

/** Sky, hills and the racer of the child's world. */
function Scenery({ world }: { world: WorldId }) {
  return (
    <div className={`scenery world-${world}`} aria-hidden="true">
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="hills">
        <path d="M0 130Q200 30 430 110T860 90T1200 120V300H0Z" fill="#c5e6b0" />
        <path d="M0 190Q260 100 560 170T1200 150V300H0Z" fill="#a4d58d" />
      </svg>
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="road" />
      <div className={`scenery-racer moves-${WORLDS[world].moves}`}>
        <WorldRacer world={world} paint="green" />
      </div>
    </div>
  )
}
