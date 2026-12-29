import type { StickerAward } from '../db/types'
import type { Kit } from '../game/kit'
import { Sticker } from '../theme/Sticker'
import { stickersOf } from '../theme/worlds'
import { BackIcon } from '../ui/icons'

const REASONS: Record<StickerAward['reason'], string> = {
  gift: '',
  perfect: 'בלי אף טעות',
  race: 'ניצחון במירוץ',
  set: 'סט הושלם',
}

/** The stickers the child earned, newest first, how many of each, and what the newest one was for. */
export function AlbumScreen({ kit: { child, data, stickers }, onBack }: { kit: Kit; onBack: () => void }) {
  const groups = new Map<string, StickerAward[]>()
  for (const award of [...stickers].reverse()) {
    const key = `${award.sticker}${award.reason === 'set' ? award.id : ''}`
    groups.set(key, [...(groups.get(key) ?? []), award])
  }
  const all = child.worlds.flatMap(stickersOf).length
  const empty = Math.max(0, Math.min(all, 24) - groups.size)
  const reason = ({ reason, setId }: StickerAward) =>
    (reason === 'set' && data.sets.find((s) => s.id === setId)?.name) || REASONS[reason]
  return (
    <main className="album-screen">
      <button type="button" className="corner-button" aria-label="חזרה" onClick={onBack}>
        <BackIcon />
      </button>
      {!stickers.length && (
        <p className="album-note">כאן נאספות המדבקות. מדבקה מקבלים על משחק בלי טעויות, על ניצחון במירוץ ועל סט שכל המילים שלו כבר מוכרות.</p>
      )}
      <div className="album-page">
        {[...groups].map(([key, awards]) => (
          <div key={key} className={`album-slot ${awards[0].reason === 'set' ? 'gold' : ''}`}>
            <Sticker sticker={awards[0].sticker} gold={awards[0].reason === 'set'} />
            <small>{reason(awards[0])}</small>
            {awards.length > 1 && <span className="album-count">{awards.length}</span>}
          </div>
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <div key={i} className="album-slot empty" />
        ))}
      </div>
    </main>
  )
}
