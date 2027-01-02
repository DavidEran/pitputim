import { useState } from 'react'
import { addLibraryCards, createSet, moveToSet, setKnown, updateSettings } from '../db/store'
import type { Settings } from '../db/types'
import { normalizeLabel } from '../engine/label'
import { fitsForm } from '../engine/snapshot'
import { baseOf, GROUPS, LIBRARY, libraryCard, libraryUrl, TOPICS, type LibraryCard, type Topic } from '../library/library'
import { BackIcon, CameraIcon, CardsIcon, CheckIcon, PencilIcon, SearchIcon } from '../ui/icons'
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
import { Choice, leaveField, PageFrame, TextField, WordTile } from './parts'

/** The set to add to: the given one, or a new one. */
export const targetSet = async (data: ParentData, { setId, setName }: Target): Promise<string> =>
  setId ?? (await createSet(setName || nextSetName(data.sets))).id

const setTitle = (data: ParentData, { setId, setName }: Target) => data.sets.find((s) => s.id === setId)?.name ?? setName

/** How much there is in the library: a verb is one word, whatever its form. */
const READY_SENTENCES = LIBRARY.filter((c) => c.category === 'sentence').length
const READY_WORDS = new Set(LIBRARY.map(baseOf)).size - READY_SENTENCES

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
          <small>{READY_WORDS} מילים ו-{READY_SENTENCES} משפטים, לפי נושא</small>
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

/** More than this many cards in one set is a lot to start with. */
const PLENTY = 10

const cardOf = (id: string): LibraryCard => libraryCard(id)!

/** The cards of a topic, with verbs and feelings in the forms that the child practices. */
const cardsOf = ({ words }: Topic, forms: Settings['verbForms']): LibraryCard[] =>
  words.flatMap((word) => LIBRARY.filter((c) => baseOf(c) === word && fitsForm(c, forms)))

const idsOf = (topic: Topic, forms: Settings['verbForms']): string[] => cardsOf(topic, forms).map((c) => c.id)

/** Choosing ready-made drawings (spec §10.1): one group of topics at a time, or what a search finds. */
export function LibraryPage({ data, nav, target }: PageProps & { target: Target }) {
  const [chosen, setChosen] = useState<string[]>([])
  const [group, setGroup] = useState(GROUPS[0].name)
  const [query, setQuery] = useState('')
  const [saving, work] = useWork(nav)
  const set = data.sets.find((s) => s.id === target.setId)
  const { verbForms } = data.child.settings
  const inSet = new Set(set ? wordsOfSet(data, set).flatMap((w) => [...w.images, ...w.aside].map((i) => i.libraryId)) : [])

  // A new set that nobody named gets the name of its topic.
  const unnamed = !target.setId && (!target.setName || target.setName === nextSetName(data.sets))
  const topic = unnamed && chosen.length > 0 && TOPICS.find((t) => {
    const ids = idsOf(t, verbForms)
    return ids.length === chosen.length && ids.every((id) => chosen.includes(id))
  })
  const to = topic && !data.sets.some((s) => s.name === topic.name) ? { setName: topic.name } : target
  const name = setTitle(data, to)

  const wanted = normalizeLabel(query)
  const found = wanted ? LIBRARY.filter((c) => fitsForm(c, verbForms) && normalizeLabel(c.label).includes(wanted)) : []
  /** How many of a group are chosen: they may be out of sight. */
  const chosenIn = (topics: Topic[]) => {
    const words = new Set(topics.flatMap((t) => t.words))
    return chosen.filter((id) => words.has(baseOf(cardOf(id)))).length
  }

  const add = () =>
    work(async () => {
      const id = await targetSet(data, to)
      nav.added(id, await addLibraryCards(id, chosen.map(cardOf)))
    })

  const tiles = (cards: LibraryCard[]) => (
    <div className="tiles">
      {cards.map((c) => (
        <LibraryTile key={c.id} card={c} there={inSet.has(c.id)} selected={chosen.includes(c.id)} onClick={() => setChosen(toggled(chosen, c.id))} />
      ))}
    </div>
  )

  return (
    <PageFrame
      nav={nav}
      title={name ? `ציורים ל"${name}"` : 'בוחרים כרטיסיות'}
      footer={
        <>
          <span className="foot-note">
            {chosen.length ? chosenText(chosen.length) : 'מקישים על כל ציור שרוצים לתרגל'}
            {(!chosen.length || chosen.length > PLENTY) && `. 5 עד ${PLENTY} זו התחלה טובה.`}
          </span>
          {chosen.length > 0 && (
            <button type="button" className="button" onClick={() => setChosen([])}>
              לנקות
            </button>
          )}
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
        <span>פעולות ורגשות:</span>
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
        <small>זכר: ישן, שמח. נקבה: ישנה, שמחה. הבחירה חלה על כל המשחקים, ואפשר לשנות אותה בהגדרות.</small>
      </div>
      <LibraryBar groups={GROUPS} group={group} query={query} onGroup={setGroup} onQuery={setQuery} count={chosenIn} />
      {wanted ? (
        <section className="group">
          <h2>{found.length ? `נמצאו ${found.length}` : 'לא מצאנו ציור כזה'}</h2>
          {found.length ? tiles(found) : <p className="note">אפשר לצלם תמונה משלכם, ולכתוב לה כל שם שרוצים.</p>}
        </section>
      ) : (
        GROUPS.find((g) => g.name === group)!.topics.map((t) => {
          const cards = cardsOf(t, verbForms)
          const left = cards.map((c) => c.id).filter((id) => !inSet.has(id))
          const all = left.length > 0 && left.every((id) => chosen.includes(id))
          const others = chosen.filter((id) => !left.includes(id))
          return (
            <section key={`${group} ${t.name}`} className="group topic">
              <div className="topic-head">
                <h2>{t.name}</h2>
                <button type="button" className={`button ${all ? 'on' : ''}`} aria-pressed={all} disabled={!left.length} onClick={() => setChosen(all ? others : [...others, ...left])}>
                  <CheckIcon /> {!left.length ? 'כבר בסט' : all ? 'לבטל' : `לסמן הכול (${left.length})`}
                </button>
              </div>
              {tiles(cards)}
            </section>
          )
        })
      )}
    </PageFrame>
  )
}

/** The search and the groups of the library. They stay on top. */
export function LibraryBar({
  groups,
  group,
  query,
  onGroup,
  onQuery,
  count,
}: {
  groups: typeof GROUPS
  group: string
  query: string
  onGroup: (name: string) => void
  onQuery: (query: string) => void
  /** How many of a group are chosen. */
  count?: (topics: Topic[]) => number
}) {
  return (
    <div className="library-bar">
      <label className="search">
        <SearchIcon />
        <input type="search" placeholder="חיפוש" aria-label="חיפוש כרטיסייה" value={query} autoComplete="off" autoCorrect="off" enterKeyHint="search" onChange={(e) => onQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && leaveField()} />
      </label>
      {groups.map(({ name, topics }) => {
        const chosen = count?.(topics) ?? 0
        const on = !normalizeLabel(query) && name === group
        return (
          <button
            key={name}
            type="button"
            className={`library-group ${on ? 'on' : ''}`}
            aria-pressed={on}
            onClick={() => {
              onGroup(name)
              onQuery('')
            }}
          >
            {name}
            {chosen > 0 && <b>{chosen}</b>}
          </button>
        )
      })}
    </div>
  )
}

/** A card of the library. */
export function LibraryTile({ card, there = false, selected, onClick }: { card: LibraryCard; there?: boolean; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`tile ${selected ? 'selected' : ''}`} data-card={card.id} aria-pressed={selected || there} disabled={there} onClick={onClick}>
      <span className="tile-picture">
        {/* There are hundreds of them, so a picture is loaded when it comes into view. */}
        <img className="picture" src={libraryUrl(card.id)} alt="" draggable={false} loading="lazy" decoding="async" />
        {selected && (
          <span className="tile-check">
            <CheckIcon />
          </span>
        )}
      </span>
      <span className="tile-label">{card.label}</span>
      {there && (
        <span className="tile-badge">
          <span className="badge">כבר בסט</span>
        </span>
      )}
    </button>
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

export function ReadyPage({ nav, onPlay }: PageProps & { onPlay: () => void }) {
  return (
    <PageFrame nav={nav} title="הכול מוכן">
      <div className="ready">
        <span className="ready-mark">
          <CheckIcon />
        </span>
        <p className="lead">יושבים ליד, ומתחילים לשחק.</p>
        <button type="button" className="button primary wide" onClick={onPlay}>
          לשחק
        </button>
        <button type="button" className="button" onClick={nav.back}>
          חזרה לכרטיסיות
        </button>
      </div>
    </PageFrame>
  )
}
