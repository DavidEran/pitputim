import type { GameId } from '../db/types'
import type { Kit } from '../game/kit'
import { Truck } from '../theme/Truck'
import { AlbumArt } from '../ui/Album'
import { GAME_NAMES, GameArt } from '../ui/GameArt'
import { ParentIcon } from '../ui/icons'

/** The child's main screen (spec §5.1): one big picture button per game, and the sticker album. */
export function MainScreen({
  kit,
  onPlay,
  onAlbum,
  onOpenParent,
}: {
  kit: Kit
  onPlay: (game: GameId) => void
  onAlbum: () => void
  onOpenParent: () => void
}) {
  const { games, recommended } = kit
  return (
    <main className="main-screen">
      <Scenery />
      <button type="button" className={`parent-button ${games.length ? '' : 'pulse'}`} onClick={onOpenParent}>
        <ParentIcon />
        <span>הורים</span>
      </button>
      {games.length ? (
        <nav className="game-grid" data-count={games.length + 1}>
          {games.map((game) => (
            <button
              key={game}
              type="button"
              className={`game-button tint-${game} ${game === recommended ? 'recommended' : ''}`}
              onClick={() => onPlay(game)}
            >
              <GameArt game={game} />
              <span className="game-name">{GAME_NAMES[game]}</span>
            </button>
          ))}
          <button type="button" className="game-button tint-album" onClick={onAlbum}>
            <AlbumArt />
            <span className="game-name">המדבקות שלי</span>
          </button>
        </nav>
      ) : (
        <div className="empty-state">
          <Truck />
          <p>הוסיפו כרטיסיות באזור ההורים</p>
        </div>
      )}
    </main>
  )
}

/** Sky, hills and a road with the truck on it. */
export function Scenery() {
  return (
    <div className="scenery" aria-hidden="true">
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="hills">
        <path d="M0 130Q200 30 430 110T860 90T1200 120V300H0Z" fill="#c5e6b0" />
        <path d="M0 190Q260 100 560 170T1200 150V300H0Z" fill="#a4d58d" />
      </svg>
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="road" />
      <Truck />
    </div>
  )
}
