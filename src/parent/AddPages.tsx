import { useState } from 'react'
import { addLibraryCards, createSet, setKnown } from '../db/store'
import type { Category } from '../db/types'
import { LIBRARY, libraryUrl } from '../library/library'
import { BackIcon, CameraIcon, CheckIcon } from '../ui/icons'
import { countWords, nextSetName, withoutRecording, wordsById, wordsOfSet, type ParentData } from './data'
import { useWork, type Nav, type PageProps } from './nav'
import { PageFrame, WordTile } from './parts'

const GROUPS: { category: Category; title: string }[] = [
  { category: 'verb', title: 'פעולות' },
  { category: 'noun', title: 'חיות, אוכל, חפצים וכלי תחבורה' },
  { category: 'adjective', title: 'הפכים' },
]

/** The set to add to: the given one, or a new one. */
export const targetSet = async (data: ParentData, setId: string | undefined): Promise<string> =>
  setId ?? (await createSet(nextSetName(data.sets))).id

/** Choosing ready-made drawings (spec §10.1). */
export function LibraryPage({ data, nav, setId }: PageProps & { setId?: string }) {
  const [chosen, setChosen] = useState<string[]>([])
  const [saving, work] = useWork(nav)
  const set = data.sets.find((s) => s.id === setId)
  const inSet = new Set(set ? wordsOfSet(data, set).flatMap((w) => w.images.map((i) => i.libraryId)) : [])
  const toggle = (id: string) => setChosen(chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id])

  const add = () =>
    work(async () => {
      const id = await targetSet(data, setId)
      nav.added(id, await addLibraryCards(id, chosen.map((c) => LIBRARY.find((l) => l.id === c)!)))
    })

  return (
    <PageFrame
      nav={nav}
      title={set ? `ציורים ל"${set.name}"` : 'בוחרים כרטיסיות'}
      footer={
        <>
          <span className="foot-note">
            {chosen.length ? `${chosen.length === 1 ? 'נבחרה' : 'נבחרו'} ${countWords(chosen.length)}` : 'מקישים על כל כרטיסייה שרוצים לתרגל. 5 עד 10 זו התחלה טובה.'}
          </span>
          <button type="button" className="button primary wide" disabled={!chosen.length || saving} onClick={add}>
            המשך
          </button>
        </>
      }
    >
      <button type="button" className="photo-banner" onClick={() => nav.swap({ name: 'photo', setId })}>
        <span className="photo-banner-icon">
          <CameraIcon />
        </span>
        <span>
          <b>לצלם או להעלות תמונות משלכם</b>
          <small>כרטיסיות שיש בבית, חפצים, אנשים. תמונה אחת או כמה יחד.</small>
        </span>
        <BackIcon />
      </button>
      <p className="lead">או לבחור מהציורים המוכנים:</p>
      {GROUPS.map(({ category, title }) => (
        <section key={category} className="group">
          <h2>{title}</h2>
          <div className="tiles">
            {LIBRARY.filter((c) => c.category === category).map((c) => {
              const there = inSet.has(c.id)
              const selected = chosen.includes(c.id)
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`tile ${selected ? 'selected' : ''}`}
                  data-card={c.id}
                  aria-pressed={selected || there}
                  disabled={there}
                  onClick={() => toggle(c.id)}
                >
                  <span className="tile-picture">
                    <img className="picture" src={libraryUrl(c.id)} alt="" draggable={false} />
                    {selected && (
                      <span className="tile-check">
                        <CheckIcon />
                      </span>
                    )}
                  </span>
                  <span className="tile-label">{c.label}</span>
                  {there && (
                    <span className="tile-badge">
                      <span className="badge">כבר בסט</span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </PageFrame>
  )
}

/** Marking the words the child already understands. Three of them open two more games. */
export function KnownPage({ data, nav, wordIds }: PageProps & { wordIds: string[] }) {
  const words = wordsById(data, wordIds)
  const known = words.filter((w) => w.stage > 0).length
  const girl = data.child.gender === 'girl'
  return (
    <PageFrame
      nav={nav}
      title="אילו מילים כבר מוכרות?"
      footer={
        <>
          <span className="foot-note">{known ? `${countWords(known)} ${known === 1 ? 'מוכרת' : 'מוכרות'}` : 'אם אין, פשוט ממשיכים.'}</span>
          <button type="button" className="button primary wide" onClick={() => afterKnown(data, nav, wordIds)}>
            המשך
          </button>
        </>
      }
    >
      <p className="lead">
        מסמנים מילים ש{girl ? 'היא כבר מבינה' : 'הוא כבר מבין'} כשאומרים אותן. מ-3 מילים מוכרות נפתחים גם "נכון / לא
        נכון" ו"מה חסר?".
      </p>
      <div className="tiles">
        {words.map((w) => {
          const marked = w.word.knownSince !== undefined
          const selected = w.stage > 0
          return (
            <WordTile
              key={w.word.id}
              info={w}
              selected={selected}
              // Learned in the games, so there is no mark to take back.
              disabled={selected && !marked}
              onClick={() => nav.attempt(() => setKnown(w.word.id, !selected))}
            />
          )
        })}
      </div>
    </PageFrame>
  )
}

function afterKnown(data: ParentData, nav: Nav, wordIds: string[]) {
  const silent = withoutRecording(wordsById(data, wordIds))
  nav.swap(silent.length ? { name: 'record', wordIds: silent.map((w) => w.word.id) } : { name: 'ready' })
}

export function ReadyPage({ nav }: PageProps) {
  return (
    <PageFrame nav={nav} title="הכול מוכן">
      <div className="ready">
        <span className="ready-mark">
          <CheckIcon />
        </span>
        <p className="lead">אפשר לתת את האייפד ולהתחיל לשחק.</p>
        <button type="button" className="button primary wide" onClick={nav.exit}>
          לשחק
        </button>
        <button type="button" className="button" onClick={nav.back}>
          חזרה לכרטיסיות
        </button>
      </div>
    </PageFrame>
  )
}
