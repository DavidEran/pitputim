import { useState } from 'react'
import { chooseChild, createChild, deleteChild, updateChild } from '../db/store'
import type { WorldId } from '../db/types'
import { WORLDS, WorldRacer } from '../theme/worlds'
import { PlusIcon, TrashIcon } from '../ui/icons'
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
                <WorldRacer world={c.worlds[0]} paint="green" />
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
          <small>לא חובה. נשמר רק באייפד הזה.</small>
        </div>
      </section>
      <section className="panel">
        <h2>מה אוהבים?</h2>
        <p className="note">אפשר לבחור כמה. מכאן באות המדבקות, הדמות במירוץ והחגיגה בסוף.</p>
        <WorldPicker
          worlds={child.worlds}
          // At least one stays.
          onChange={(worlds) => worlds.length > 0 && nav.attempt(() => updateChild(child.id, { worlds }))}
        />
      </section>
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

function NewChild({ nav }: Pick<PageProps, 'nav'>) {
  const [name, setName] = useState('')
  const [worlds, setWorlds] = useState<WorldId[]>([])
  const [saving, work] = useWork(nav)
  return (
    <PageFrame
      nav={nav}
      title="פרופיל חדש"
      about="עוד מישהו שמשחק באייפד הזה, עם אותן כרטיסיות והתקדמות נפרדת."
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
