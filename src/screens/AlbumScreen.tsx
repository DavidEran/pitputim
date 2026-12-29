import { Sticker } from '../game/GameScreen'
import { STICKERS } from '../theme/theme'
import { BackIcon } from '../ui/icons'

/** The stickers the child earned, newest first, and how many of each. */
export function AlbumScreen({ stickers, onBack }: { stickers: string[]; onBack: () => void }) {
  const counts = new Map<string, number>()
  for (const s of [...stickers].reverse()) counts.set(s, (counts.get(s) ?? 0) + 1)
  const empty = Math.max(0, Math.min(STICKERS.length - counts.size, 24 - counts.size))
  return (
    <main className="album-screen">
      <button type="button" className="corner-button" aria-label="חזרה" onClick={onBack}>
        <BackIcon />
      </button>
      <div className="album-page">
        {[...counts].map(([emoji, n]) => (
          <div key={emoji} className="album-slot">
            <Sticker emoji={emoji} />
            {n > 1 && <span className="album-count">{n}</span>}
          </div>
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <div key={i} className="album-slot empty" />
        ))}
      </div>
    </main>
  )
}
