import { useState } from 'react'
import { addLibraryCards, createSet, moveToSet, setKnown, updateSettings } from '../db/store'
import type { Settings } from '../db/types'
import { fitsForm } from '../engine/snapshot'
import { LIBRARY, libraryUrl, TOPICS, type LibraryCard } from '../library/library'
import { BackIcon, CameraIcon, CardsIcon, CheckIcon, PencilIcon } from '../ui/icons'
import {
  allWords,
  chosenText,
  countWords,
  nextSetName,
  ofChild,
  toggled,
  VERB_FORMS,
  withoutRecording,
  wordsById,
  wordsOfSet,
  type ParentData,
} from './data'
import { useWork, type Nav, type PageProps, type Target } from './nav'
import { Choice, PageFrame, TextField, WordTile } from './parts'

/** The set to add to: the given one, or a new one. */
export const targetSet = async (data: ParentData, { setId, setName }: Target): Promise<string> =>
  setId ?? (await createSet(setName || nextSetName(data.sets))).id

const setTitle = (data: ParentData, { setId, setName }: Target) => data.sets.find((s) => s.id === setId)?.name ?? setName

/** A new set: its name, and where its first cards come from. */
export function NewSetPage({ data, nav }: PageProps) {
  const [name, setName] = useState(() => nextSetName(data.sets))
  const from = (page: 'library' | 'photo' | 'existing') => () => nav.open({ name: page, setName: name })
  return (
    <PageFrame nav={nav} title="סט חדש" about="סט הוא קבוצה של כרטיסיות שמתרגלים יחד. נותנים לו שם, ובוחרים מה יהיה בו.">
      <section className="panel">
        <div className="field">
          <span>שם הסט</span>
          <TextField label="שם הסט" value={name} onSave={setName} />
        </div>
      </section>
      <h2>מאיפה הכרטיסיות?</h2>
      <div className="photo-ways">
        <button type="button" className="photo-way camera" onClick={from('photo')}>
          <CameraIcon />
          <b>תמונות משלכם</b>
          <small>לצלם, או להעלות אחת או כמה יחד</small>
        </button>
        <button type="button" className="photo-way" onClick={from('library')}>
          <PencilIcon />
          <b>ציורים מוכנים</b>
          <small>סטים לפי נושא, או {LIBRARY.filter((c) => fitsForm(c, data.child.settings.verbForms)).length} ציורים לבחירה</small>
        </button>
        {data.sets.length > 0 && (
          <button type="button" className="photo-way" onClick={from('existing')}>
            <CardsIcon />
            <b>כרטיסיות שכבר יש</b>
            <small>מהסטים האחרים, עם ההקלטות</small>
          </button>
        )}
      </div>
    </PageFrame>
  )
}

/** Adding cards of other sets. They stay there too. */
export function ExistingPage({ data, nav, target }: PageProps & { target: Target }) {
  const [chosen, setChosen] = useState<string[]>([])
  const [saving, work] = useWork(nav)
  const name = setTitle(data, target)
  const there = data.sets.find((s) => s.id === target.setId)?.wordIds ?? []
  const words = allWords(data).filter((w) => !there.includes(w.word.id))
  return (
    <PageFrame
      nav={nav}
      title={name ? `כרטיסיות ל"${name}"` : 'כרטיסיות שכבר יש'}
      about="הכרטיסיות יישארו גם בסטים שהן נמצאות בהם עכשיו."
      footer={
        <>
          <span className="foot-note">{chosen.length ? chosenText(chosen.length) : 'מקישים על כל כרטיסייה שרוצים להוסיף.'}</span>
          <button
            type="button"
            className="button primary wide"
            disabled={!chosen.length || saving}
            onClick={() =>
              work(async () => {
                const id = await targetSet(data, target)
                await moveToSet(chosen, id)
                nav.added(id, chosen, 'later')
              })
            }
          >
            להוסיף לסט
          </button>
        </>
      }
    >
      <div className="tiles">
        {words.map((w) => (
          <WordTile
            key={w.word.id}
            info={w}
            selected={chosen.includes(w.word.id)}
            onClick={() => setChosen(toggled(chosen, w.word.id))}
          />
        ))}
      </div>
      {!words.length && <p className="empty-note">כל הכרטיסיות כבר בסט הזה.</p>}
    </PageFrame>
  )
}

/** The drawings in groups. Verbs come in the forms that the child practices. */
function groupsOf(forms: Settings['verbForms']): { title: string; cards: LibraryCard[] }[] {
  const of = (category: string) => LIBRARY.filter((c) => c.category === category)
  const verbs = of('verb').filter((c) => fitsForm(c, forms))
  return [
    ...(forms === 'both'
      ? [
          { title: 'פעולות: הוא', cards: verbs.filter((c) => c.form === 'm') },
          { title: 'פעולות: היא', cards: verbs.filter((c) => c.form === 'f') },
        ]
      : [{ title: 'פעולות', cards: verbs }]),
    { title: 'חיות, אוכל, חפצים וחלקי הגוף', cards: of('noun') },
    { title: 'הפכים', cards: of('adjective') },
  ]
}

/** The ready-made sets, with the verbs in the forms that the child practices. */
const topicsOf = (forms: Settings['verbForms']): { name: string; ids: string[] }[] =>
  TOPICS.map(({ name, words }) => ({
    name,
    ids: words.flatMap((word) => LIBRARY.filter((c) => (c.verb ?? c.id) === word && fitsForm(c, forms)).map((c) => c.id)),
  }))

/** More than this many words in one set is a lot to start with. */
const PLENTY = 10

const cardOf = (id: string): LibraryCard => LIBRARY.find((c) => c.id === id)!

/** Choosing ready-made drawings (spec §10.1). */
export function LibraryPage({ data, nav, target }: PageProps & { target: Target }) {
  const [chosen, setChosen] = useState<string[]>([])
  const [saving, work] = useWork(nav)
  const set = data.sets.find((s) => s.id === target.setId)
  const { verbForms } = data.child.settings
  const topics = topicsOf(verbForms)
  const inSet = new Set(set ? wordsOfSet(data, set).flatMap((w) => w.images.map((i) => i.libraryId)) : [])

  // A new set that nobody named gets the name of its topic.
  const unnamed = !target.setId && (!target.setName || target.setName === nextSetName(data.sets))
  const topic = unnamed && topics.find(({ ids }) => ids.length === chosen.length && ids.every((id) => chosen.includes(id)))
  const to = topic && !data.sets.some((s) => s.name === topic.name) ? { setName: topic.name } : target
  const name = setTitle(data, to)

  const add = () =>
    work(async () => {
      const id = await targetSet(data, to)
      nav.added(id, await addLibraryCards(id, chosen.map(cardOf)))
    })

  return (
    <PageFrame
      nav={nav}
      title={name ? `ציורים ל"${name}"` : 'בוחרים כרטיסיות'}
      footer={
        <>
          <span className="foot-note">
            {chosen.length ? chosenText(chosen.length) : 'מקישים על נושא, או על כל ציור שרוצים לתרגל'}
            {(!chosen.length || chosen.length > PLENTY) && `. 5 עד ${PLENTY} זו התחלה טובה.`}
          </span>
          <button type="button" className="button primary wide" disabled={!chosen.length || saving} onClick={add}>
            המשך
          </button>
        </>
      }
    >
      <button type="button" className="photo-banner" onClick={() => nav.swap({ ...target, name: 'photo' })}>
        <span className="photo-banner-icon">
          <CameraIcon />
        </span>
        <span>
          <b>לצלם או להעלות תמונות משלכם</b>
          <small>כרטיסיות שיש בבית, חפצים, אנשים. תמונה אחת או כמה יחד.</small>
        </span>
        <BackIcon />
      </button>
      {!data.sets.length && (
        <p className="notice start-row">
          <span>
            <b>לא יודעים במה לבחור?</b> כמה שאלות ובדיקה קצרה, והאפליקציה מציעה 12 כרטיסיות.
          </span>
          <button type="button" className="button" onClick={() => nav.open({ name: 'start', step: 'intro' })}>
            מאיפה מתחילים?
          </button>
        </p>
      )}
      <div className="toolbar">
        <span>פעלים שמתרגלים:</span>
        <Choice<Settings['verbForms']>
          label="צורת הפעלים"
          value={verbForms}
          options={VERB_FORMS}
          onChange={(forms) => {
            // Nothing stays chosen out of sight.
            setChosen(chosen.filter((id) => fitsForm(cardOf(id), forms)))
            nav.attempt(() => updateSettings(data.child.id, { verbForms: forms }))
          }}
        />
        <small>זכר: ישן. נקבה: ישנה. הבחירה חלה על כל המשחקים, ואפשר לשנות אותה בהגדרות.</small>
      </div>
      <section className="group">
        <h2>סטים מוכנים לפי נושא</h2>
        <p className="lead">הקשה מסמנת את כל הציורים של הנושא. אחר כך אפשר להוריד או להוסיף.</p>
        <div className="topics">
          {topics.map(({ name, ids }) => {
            const left = ids.filter((id) => !inSet.has(id))
            const selected = left.length > 0 && left.every((id) => chosen.includes(id))
            const others = chosen.filter((id) => !left.includes(id))
            return (
              <button
                key={name}
                type="button"
                className={`topic ${selected ? 'selected' : ''}`}
                aria-pressed={selected || !left.length}
                disabled={!left.length}
                onClick={() => setChosen(selected ? others : [...others, ...left])}
              >
                <span className="topic-pictures">
                  {ids.slice(0, 3).map((id) => (
                    <img key={id} src={libraryUrl(id)} alt="" draggable={false} />
                  ))}
                  {selected && (
                    <span className="tile-check">
                      <CheckIcon />
                    </span>
                  )}
                </span>
                <b>{name}</b>
                <small>{left.length ? `${ids.length} ציורים` : 'כבר בסט'}</small>
              </button>
            )
          })}
        </div>
      </section>
      <p className="lead">או לבחור אחד אחד:</p>
      {groupsOf(verbForms).map(({ title, cards }) => (
        <section key={title} className="group">
          <h2>{title}</h2>
          <div className="tiles">
            {cards.map((c) => {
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
                  onClick={() => setChosen(toggled(chosen, c.id))}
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

/** Marking the words the child already understands. Two of the games are made for them. */
export function KnownPage({ data, nav, wordIds = data.snapshot.inPlay.map((w) => w.word.id) }: PageProps & { wordIds?: string[] }) {
  const words = wordsById(data, wordIds)
  const known = words.filter((w) => w.stage > 0).length
  return (
    <PageFrame
      nav={nav}
      title={ofChild(data, 'אילו מילים כבר מוכרות?')}
      about='מסמנים מילים שכבר ברורות כשאומרים אותן. "נכון / לא נכון" ו"מה חסר?" מתאימים במיוחד למילים מוכרות.'
      footer={
        <>
          <span className="foot-note">{known ? `${countWords(known)} ${known === 1 ? 'מוכרת' : 'מוכרות'}` : 'אם אין, פשוט ממשיכים.'}</span>
          <button type="button" className="button primary wide" onClick={() => afterKnown(data, nav, wordIds)}>
            המשך
          </button>
        </>
      }
    >
      <div className="tiles">
        {words.map((w) => {
          const marked = w.knownSince !== undefined
          const selected = w.stage > 0
          return (
            <WordTile
              key={w.word.id}
              info={w}
              selected={selected}
              // Learned in the games, so there is no mark to take back.
              disabled={selected && !marked}
              onClick={() => nav.attempt(() => setKnown(data.child.id, w.word.id, !selected))}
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
