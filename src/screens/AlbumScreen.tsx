import { useState } from 'react'
import { audio } from '../audio/audio'
import type { StickerAward } from '../db/types'
import type { SoundName } from '../game/run'
import { giveSticker, type Kit } from '../game/kit'
import { racersInOrder } from '../game/players'
import { LEVEL, type Level } from '../theme/paint'
import { sound } from '../theme/sounds'
import { Special } from '../theme/Special'
import { Sticker } from '../theme/Sticker'
import { drawingOf, nextSpecial, SPECIAL_EVERY, stickersOf, towardsSpecial } from '../theme/stickers'
import { RACERS } from '../theme/worlds'
import { BackIcon, StarIcon } from '../ui/icons'
import { ParentSticker } from '../ui/ParentSticker'

const REASONS: Record<StickerAward['reason'], string> = {
  gift: '',
  perfect: 'בלי אף טעות',
  race: 'ניצחון במירוץ',
  set: 'סט הושלם',
  parent: 'מההורה',
}

/** What a special sticker sounds like when it shows what it can do. */
const SOUNDS: Record<Level, SoundName> = { silver: 'chime', flames: 'whoosh', rainbow: 'chime', glow: 'whoosh', royal: 'fanfare' }

/**
 * The stickers the child earned, newest first, how many of each, and what the newest one
 * was for. The special ones have a shelf of their own, with the next one in the shade.
 */
export function AlbumScreen({ kit, onBack }: { kit: Kit; onBack: () => void }) {
  const { child, data, stickers } = kit
  /** The sticker that a parent has just given. */
  const [given, setGiven] = useState<StickerAward>()
  /** The special sticker that is open, and how many times it was tapped. */
  const [open, setOpen] = useState<{ sticker: string; taps: number }>()
  function give() {
    void audio.playClip(sound('chime'))
    setGiven(giveSticker(kit, 'parent'))
  }
  function show(sticker: string) {
    void audio.playClip(sound(SOUNDS[drawingOf(sticker)!.level!]))
    setOpen((now) => ({ sticker, taps: (now?.taps ?? 0) + 1 }))
  }
  const groups = new Map<string, StickerAward[]>()
  for (const award of [...stickers].reverse()) {
    const special = drawingOf(award.sticker)?.level
    const key = `${award.sticker}${award.reason === 'set' && !special ? award.id : ''}`
    groups.set(key, [...(groups.get(key) ?? []), award])
  }
  const specials = [...groups.values()].filter(([s]) => drawingOf(s.sticker)?.level)
  const ordinary = [...groups].filter(([, [s]]) => !drawingOf(s.sticker)?.level)
  const all = child.worlds.flatMap(stickersOf).length
  const empty = Math.max(0, Math.min(all, 24) - ordinary.length)
  const reason = ({ reason, setId }: StickerAward) =>
    (reason === 'set' && data.sets.find((s) => s.id === setId)?.name) || REASONS[reason]
  const count = (awards: StickerAward[]) => awards.length > 1 && <span className="album-count">{awards.length}</span>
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
      <section className="album-shelf" aria-label="מדבקות מיוחדות">
        <Next collected={stickers.map((s) => s.sticker)} racers={racersInOrder(child)} />
        {specials.map((awards) => {
          const [{ sticker }] = awards
          const { racer, level } = drawingOf(sticker)!
          return (
            <button
              key={sticker}
              type="button"
              className={`album-special ${awards[0] === given ? 'given' : ''}`}
              aria-label={`${RACERS[racer].name}: ${LEVEL[level!].name}`}
              onClick={() => show(sticker)}
            >
              <Special racer={racer} level={level!} />
              <small>{reason(awards[0])}</small>
              {count(awards)}
            </button>
          )
        })}
      </section>
      <div className="album-page">
        {ordinary.map(([key, awards]) => (
          <div key={key} className={`album-slot ${awards[0].reason === 'set' ? 'gold' : ''} ${awards[0] === given ? 'given' : ''}`}>
            <Sticker sticker={awards[0].sticker} gold={awards[0].reason === 'set'} />
            <small>{reason(awards[0])}</small>
            {count(awards)}
          </div>
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <div key={i} className="album-slot empty" />
        ))}
      </div>
      {open && (
        <div className="special-show" role="dialog" aria-label="מדבקה מיוחדת" onClick={() => setOpen(undefined)}>
          <button
            key={open.taps}
            type="button"
            aria-label="עוד פעם"
            onClick={(e) => {
              e.stopPropagation()
              show(open.sticker)
            }}
          >
            <Sticker sticker={open.sticker} play />
          </button>
        </div>
      )}
    </main>
  )
}

/** The next special sticker, only its shape, and how many are still missing: no surprise about when it comes. */
function Next({ collected, racers }: { collected: string[]; racers: Parameters<typeof nextSpecial>[1] }) {
  const { racer, level } = drawingOf(nextSpecial(collected, racers))!
  const have = towardsSpecial(collected)
  const missing = SPECIAL_EVERY - have.length
  return (
    <div className="album-next">
      <Special racer={racer} level={level!} hidden />
      <div>
        <p>{missing === 1 ? 'המדבקה הבאה מיוחדת!' : `עוד ${missing} מדבקות למדבקה מיוחדת`}</p>
        <div className="album-steps" aria-hidden="true">
          {Array.from({ length: SPECIAL_EVERY - 1 }, (_, i) => (
            <span key={i} className={have[i] ? 'have' : ''}>
              {have[i] && <Sticker sticker={have[i]} />}
            </span>
          ))}
          <span className="star">
            <StarIcon />
          </span>
        </div>
      </div>
    </div>
  )
}
