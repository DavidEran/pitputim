import { useState } from 'react'
import { chooseChild, createChild, deleteChild, updateChild, updateSettings } from '../db/store'
import type { Child, RacerId, Settings, WorldId } from '../db/types'
import { paintsOf, racersOf } from '../game/players'
import { Avatar, FIRST_AVATAR } from '../theme/Avatar'
import { PAINT, PAINTS } from '../theme/paint'
import { RacerArt, RACERS, racersIn, WORLDS } from '../theme/worlds'
import { AvatarPicker } from '../ui/AvatarPicker'
import { ChildPicture } from '../ui/ChildRacer'
import { CheckIcon, PaintIcon, PlusIcon, TrashIcon } from '../ui/icons'
import { WorldPicker } from '../ui/WorldPicker'
import { useWork, type PageProps } from './nav'
import { ConfirmButton, PageFrame, TextField } from './parts'

const nameOf = (name: string) => name || 'בלי שם'

/** Everyone who plays on this iPad (spec §10.6). */
export function ChildrenPage({ data: { child, children }, nav }: PageProps) {
  return (
    <PageFrame
      nav={nav}
      title="ילדים"
      about="הכרטיסיות וההקלטות משותפות לכולם. ההתקדמות, המדבקות, ההגדרות והסטים שבמשחק נפרדים לכל אחד."
      actions={
        <button type="button" className="button primary" onClick={() => nav.open({ name: 'child' })}>
          <PlusIcon /> פרופיל חדש
        </button>
      }
    >
      <ul className="set-list">
        {children.map((c) => (
          <li key={c.id}>
            <button type="button" className="set-row" onClick={() => nav.open({ name: 'child', id: c.id })}>
              <span className="child-picture">
                <ChildPicture child={c} />
              </span>
              <span className="set-text">
                <b>{nameOf(c.name)}</b>
                <small>{c.worlds.map((w) => WORLDS[w].name).join(', ')}</small>
              </span>
              {children.length > 1 && c.id === child.id && <span className="badge good">עכשיו במשחק</span>}
            </button>
          </li>
        ))}
      </ul>
    </PageFrame>
  )
}

/** One child: the name and the worlds. Without an id, a new one. */
export function ChildPage({ data, nav, id }: PageProps & { id?: string }) {
  const child = data.children.find((c) => c.id === id)
  if (!id) return <NewChild nav={nav} />
  if (!child) return null
  return (
    <PageFrame
      nav={nav}
      title={nameOf(child.name)}
      actions={
        child.id !== data.child.id && (
          <button type="button" className="button primary" onClick={() => nav.attempt(() => chooseChild(child.id))}>
            לעבור לפרופיל הזה
          </button>
        )
      }
    >
      <section className="panel">
        <div className="field">
          <span>שם</span>
          <TextField label="שם" optional value={child.name} onSave={(name) => nav.attempt(() => updateChild(child.id, { name }))} />
          <small>לא חובה. נשמר רק במכשיר הזה.</small>
        </div>
      </section>
      <section className="panel">
        <h2>מה אוהבים?</h2>
        <p className="note">אפשר לבחור כמה. מכאן באות הדמות, החגיגה בסוף והדף הראשון באלבום המדבקות.</p>
        <WorldPicker
          worlds={child.worlds}
          // At least one stays.
          onChange={(worlds) => worlds.length > 0 && nav.attempt(() => updateChild(child.id, { worlds }))}
        />
      </section>
      <section className="panel">
        <h2>האווטאר</h2>
        <div className="avatar-row">
          <Avatar look={child.avatar ?? FIRST_AVATAR} />
          <p className="note">
            דמות אישית: שיער, משקפיים, כובע וחולצה. היא מופיעה ליד השם, נוהגת בכלי הרכב וחוגגת בסוף המשחק. אפשר לפתוח אותה גם בהקשה על השם במסך הראשי, ולבחור
            יחד: "איזה כובע?", "איזה צבע?". אין כאן נכון או לא נכון.
          </p>
          <button type="button" className="button" onClick={() => nav.open({ name: 'avatar', id: child.id })}>
            <PaintIcon /> {child.avatar ? 'לשנות' : 'ליצור'}
          </button>
        </div>
      </section>
      <RacerPanel child={child} onChange={(change) => nav.attempt(() => updateSettings(child.id, change))} />
      {data.children.length > 1 && (
        <ConfirmButton
          question={`למחוק את ההתקדמות, המדבקות והיומן של ${nameOf(child.name)}? הכרטיסיות וההקלטות יישארו.`}
          confirm="כן, למחוק"
          onConfirm={() =>
            nav.attempt(async () => {
              await deleteChild(child.id)
              nav.back()
            })
          }
        >
          <TrashIcon /> מחיקת הפרופיל
        </ConfirmButton>
      )}
    </PageFrame>
  )
}

/** The child's figure. Every choice is saved at once. */
export function AvatarPage({ data, nav, id }: PageProps & { id: string }) {
  const child = data.children.find((c) => c.id === id)
  /** The next choice builds on the last one, also before that is stored. */
  const [look, setLook] = useState(child?.avatar ?? FIRST_AVATAR)
  if (!child) return null
  return (
    <PageFrame nav={nav} title="האווטאר">
      <AvatarPicker
        look={look}
        onChange={(avatar) => {
          setLook(avatar)
          nav.attempt(() => updateChild(id, { avatar }))
        }}
      />
    </PageFrame>
  )
}

/** The child's own racers and color: on the road at the top, in the race, in memory and at the end. */
function RacerPanel({ child, onChange }: { child: Child; onChange: (change: Partial<Settings>) => void }) {
  const { worlds, settings } = child
  /** Ticked. The next tick builds on the last one, also before that is stored. */
  const [ticked, setTicked] = useState(settings.racers)
  const racers = racersOf({ worlds, settings: { ...settings, racers: ticked } })
  const paint = paintsOf(settings).child
  const all = racersIn(worlds)
  function tick(racers: RacerId[]) {
    setTicked(racers)
    onChange({ racers })
  }
  const check = (
    <span className="tile-check">
      <CheckIcon />
    </span>
  )
  return (
    <section className="panel">
      <h2>הדמות והצבע</h2>
      <p className="note">
        הדמות מלווה את כל המשחקים: בדרך שבראש המסך, במירוץ, בזיכרון ובחגיגה בסוף.
        {all.length > 1 && ' אפשר לסמן כמה, ואז בכל משחק מופיעה אחרת.'}
      </p>
      {all.length > 1 && (
        <div className="world-picker racers" role="group" aria-label="הדמויות">
          {all.map((racer) => {
            const on = racers.includes(racer)
            return (
              <button
                key={racer}
                type="button"
                className={`world-choice ${on ? 'on' : ''}`}
                aria-pressed={on}
                // At least one stays.
                onClick={() => (!on || racers.length > 1) && tick(on ? racers.filter((r) => r !== racer) : [...racers, racer])}
              >
                <RacerArt racer={racer} paint={paint} />
                <b>{RACERS[racer].name}</b>
                {on && check}
              </button>
            )
          })}
        </div>
      )}
      <div className="world-picker paints" role="radiogroup" aria-label="הצבע">
        {PAINTS.map((p) => (
          <button key={p} type="button" role="radio" aria-checked={p === paint} className={`world-choice ${p === paint ? 'on' : ''}`} onClick={() => onChange({ paint: p })}>
            <RacerArt racer={racers[0]} paint={p} />
            <b>{PAINT[p].name}</b>
            {p === paint && check}
          </button>
        ))}
      </div>
    </section>
  )
}

function NewChild({ nav }: Pick<PageProps, 'nav'>) {
  const [name, setName] = useState('')
  const [worlds, setWorlds] = useState<WorldId[]>([])
  const [saving, work] = useWork(nav)
  return (
    <PageFrame
      nav={nav}
      title="פרופיל חדש"
      about="עוד מישהו שמשחק במכשיר הזה, עם אותן כרטיסיות והתקדמות נפרדת."
      footer={
        <button
          type="button"
          className="button primary wide"
          disabled={saving || !name.trim()}
          onClick={() =>
            work(async () => {
              await createChild({ name, worlds })
              nav.back()
            })
          }
        >
          להוסיף
        </button>
      }
    >
      <section className="panel">
        <div className="field">
          <span>שם</span>
          <input
            type="text"
            className="text-field"
            aria-label="שם"
            value={name}
            maxLength={40}
            autoComplete="off"
            enterKeyHint="done"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
        </div>
      </section>
      <section className="panel">
        <h2>מה אוהבים?</h2>
        <p className="note">אפשר לבחור כמה.</p>
        <WorldPicker worlds={worlds} onChange={setWorlds} />
      </section>
    </PageFrame>
  )
}
