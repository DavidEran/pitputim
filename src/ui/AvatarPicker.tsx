import { useState, type CSSProperties } from 'react'
import type { AvatarLook } from '../db/types'
import { Avatar, AvatarPart, CLOTHS, HAIR_COLORS, SKINS } from '../theme/Avatar'

type Names = Record<string, string>
type Part = 'hair' | 'skin' | 'glasses' | 'hat' | 'shirt'
type ColorKey = 'hairColor' | 'glassesColor' | 'hatColor' | 'shirtColor'

/** Every question is one that a parent can ask aloud. There is no right answer, and nothing is locked (spec §12). */
const PARTS: Record<Part, { name: string; ask: string; kinds: Names; color?: { key: ColorKey; ask: string; of: Record<string, { name: string; mid: string }> } }> = {
  hair: {
    name: 'שיער',
    ask: 'איזה שיער?',
    kinds: { short: 'קצר', spiky: 'קוצים', curls: 'מתולתל', long: 'ארוך', pony: 'קוקו', buns: 'גולגולים' },
    color: { key: 'hairColor', ask: 'איזה צבע שיער?', of: HAIR_COLORS },
  },
  skin: { name: 'עור', ask: 'איזה צבע עור?', kinds: Object.fromEntries(Object.entries(SKINS).map(([id, { name }]) => [id, name])) },
  glasses: {
    name: 'משקפיים',
    ask: 'אילו משקפיים?',
    kinds: { none: 'בלי משקפיים', round: 'עגולים', square: 'מרובעים', sun: 'משקפי שמש' },
    color: { key: 'glassesColor', ask: 'איזה צבע משקפיים?', of: CLOTHS },
  },
  hat: {
    name: 'כובע',
    ask: 'איזה כובע?',
    kinds: { none: 'בלי כובע', cap: 'כובע מצחייה', beanie: 'כובע צמר', helmet: 'קסדה', crown: 'כתר', bow: 'סרט' },
    color: { key: 'hatColor', ask: 'באיזה צבע?', of: CLOTHS },
  },
  shirt: {
    name: 'חולצה',
    ask: 'איזו חולצה?',
    kinds: { plain: 'חלקה', stripes: 'עם פסים', star: 'עם כוכב' },
    color: { key: 'shirtColor', ask: 'איזה צבע חולצה?', of: CLOTHS },
  },
}

/** The figure, large, and the choices next to it. It changes at once. */
export function AvatarPicker({ look, onChange }: { look: AvatarLook; onChange: (look: AvatarLook) => void }) {
  const [part, setPart] = useState<Part>('hair')
  const { ask, kinds, color } = PARTS[part]
  return (
    <div className="avatar-picker">
      <div className="avatar-figure">
        <Avatar key={JSON.stringify(look)} look={look} />
      </div>
      <div className="avatar-parts" role="tablist" aria-label="מה משנים?">
        {(Object.keys(PARTS) as Part[]).map((id) => (
          <button key={id} type="button" role="tab" aria-selected={id === part} className={id === part ? 'on' : ''} onClick={() => setPart(id)}>
            {id === 'skin' ? <span className="avatar-skin" style={{ background: (SKINS[look.skin] ?? SKINS.tan).mid }} /> : <AvatarPart part={id} look={look} />}
            <b>{PARTS[id].name}</b>
          </button>
        ))}
      </div>
      <div className="avatar-options">
        <h2>{ask}</h2>
        <div className="avatar-kinds" role="radiogroup" aria-label={ask}>
          {Object.entries(kinds).map(([kind, name]) => {
            const on = look[part] === kind
            const next = { ...look, [part]: kind } as AvatarLook
            return (
              <button key={kind} type="button" role="radio" aria-checked={on} className={on ? 'on' : ''} onClick={() => onChange(next)}>
                {/* Hair is chosen without the hat that hides it. */}
                <Avatar look={part === 'hair' ? { ...next, hat: 'none' } : next} />
                <small>{name}</small>
              </button>
            )
          })}
        </div>
        {color && look[part] !== 'none' && (
          <>
            <h2>{color.ask}</h2>
            <div className="avatar-colors" role="radiogroup" aria-label={color.ask}>
              {Object.entries(color.of).map(([id, { name, mid }]) => {
                const on = look[color.key] === id
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={name}
                    className={on ? 'on' : ''}
                    style={{ '--color': mid } as CSSProperties}
                    onClick={() => onChange({ ...look, [color.key]: id })}
                  />
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
