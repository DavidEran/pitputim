import { useState } from 'react'
import { audio } from '../audio/audio'
import type { StickerAward } from '../db/types'
import { giveSticker, type Kit } from '../game/kit'
import { sound } from '../theme/sounds'
import { Sticker } from '../theme/Sticker'
import { isSpecial, stickersOf } from '../theme/stickers'
import { BackIcon } from '../ui/icons'
import { ParentSticker } from '../ui/ParentSticker'

const REASONS: Record<StickerAward['reason'], string> = {
  gift: '',
  perfect: 'בלי אף טעות',
  race: 'ניצחון במירוץ',
  set: 'סט הושלם',
  parent: 'מההורה',
}

/** The stickers the child earned, newest first, how many of each, and what the newest one was for. */
export function AlbumScreen({ kit, onBack }: { kit: Kit; onBack: () => void }) {
  const { child, data, stickers } = kit
  /** The sticker that a parent has just given. */
  const [given, setGiven] = useState<StickerAward>()
  function give() {
    void audio.playClip(sound('chime'))
    setGiven(giveSticker(kit, 'parent'))
  }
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
      <div className="album-top">
        <ParentSticker onGive={give} />
      </div>
      {!stickers.length && (
        <p className="album-note">כאן נאספות המדבקות. מדבקה מקבלים על משחק בלי טעויות, על ניצחון במירוץ ועל סט שכל המילים שלו כבר מוכרות. גם ההורים יכולים לתת.</p>
      )}
      <div className="album-page">
        {[...groups].map(([key, awards]) => (
          <div key={key} className={`album-slot ${isSpecial(awards[0]) ? 'gold' : ''} ${awards[0] === given ? 'given' : ''}`}>
            <Sticker sticker={awards[0].sticker} gold={isSpecial(awards[0])} />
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
