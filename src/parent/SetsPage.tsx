import { useState } from 'react'
import { createSet, deleteSet, moveToSet, renameSet, setHidden, setInPlay, takeFromSet } from '../db/store'
import type { CardSet } from '../db/types'
import { CameraIcon, CardsIcon, CheckIcon, CropIcon, EyeOffIcon, MicIcon, PlusIcon, PencilIcon, StarIcon, TrashIcon } from '../ui/icons'
import {
  allWords,
  chosenText,
  countCards,
  isWaiting,
  nextSetName,
  ofChild,
  outOfPlay,
  toggled,
  unfinished,
  withoutRecording,
  uncutPhotos,
  wordsOfSet,
  type ParentData,
} from './data'
import type { Nav, PageProps } from './nav'
import { ConfirmButton, PageFrame, Switch, TextField, WordPicture, WordTile } from './parts'

/** Whether a set is in the games of the child who plays now. */
function SetSwitch({ data: { child }, nav, set }: PageProps & { set: CardSet }) {
  return (
    <Switch
      label={`"${set.name}" במשחק`}
      on={!child.setsOff.includes(set.id)}
      texts={['במשחק', 'לא במשחק']}
      onChange={(on) => nav.attempt(() => setInPlay(child.id, set.id, on))}
    />
  )
}

export function SetsPage({ data, nav }: PageProps) {
  return (
    <PageFrame
      nav={nav}
      title={ofChild(data, 'כרטיסיות')}
      about='המילים בסטים שמסומנים "במשחק" הן אלה שמופיעות במשחקים. הקשה על סט פותחת אותו.'
      actions={
        <button type="button" className="button primary" onClick={() => nav.open({ name: 'new-set' })}>
          <PlusIcon /> סט חדש
        </button>
      }
    >
      <ul className="set-list">
        {data.sets.map((set) => {
          const words = wordsOfSet(data, set)
          const silent = withoutRecording(words).length
          const waiting = words.length > 0 && words.every(isWaiting)
          const off = data.child.setsOff.includes(set.id)
          return (
            <li key={set.id} className={`set-item ${off ? 'off' : ''}`}>
              <button type="button" className="set-row" onClick={() => nav.open({ name: 'set', id: set.id })}>
                <span className="set-pictures">
                  {words.slice(0, 4).map((w) => (
                    <WordPicture key={w.word.id} info={w} />
                  ))}
                </span>
                <span className="set-text">
                  <b>{set.name}</b>
                  <small>
                    {[countCards(words.map((w) => w.word)), waiting ? 'מחכה לשמות' : silent ? `${silent} בלי הקלטה` : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                </span>
              </button>
              <SetSwitch data={data} nav={nav} set={set} />
            </li>
          )
        })}
      </ul>
    </PageFrame>
  )
}

export function SetPage({ data, nav, id }: PageProps & { id: string }) {
  /** The cards that were chosen, or null while no choice is made. */
  const [chosen, setChosen] = useState<string[] | null>(null)
  const set = data.sets.find((s) => s.id === id)
  if (!set) return null
  const words = wordsOfSet(data, set)
  const todo = unfinished(words)
  const waiting = words.filter(isWaiting).length
  // From before a name was a must. They stay in the games.
  const nameless = words.filter((w) => !w.word.label).length - waiting
  const others = allWords(data).length > words.length
  const uncut = uncutPhotos(words).length > 0
  const ready = words.filter((w) => w.says === 'ready' && !w.word.audioClipId)
  return (
    <PageFrame
      nav={nav}
      title={<TextField label="שם הסט" value={set.name} onSave={(name) => nav.attempt(() => renameSet(id, name))} />}
      actions={
        <>
          <SetSwitch data={data} nav={nav} set={set} />
          <button type="button" className="button primary" onClick={nav.exit}>
            לשחק
          </button>
        </>
      }
      footer={chosen && <ChosenActions data={data} nav={nav} set={set} chosen={chosen} onDone={() => setChosen(null)} />}
    >
      <div className="toolbar">
        {todo.length > 0 && (
          <button
            type="button"
            className="button primary"
            onClick={() => nav.open({ name: 'record', wordIds: todo.map((w) => w.word.id), then: 'back' })}
          >
            <MicIcon /> השלמת שמות והקלטות ({todo.length})
          </button>
        )}
        <button type="button" className="button" onClick={() => nav.open({ name: 'photo', setId: id })}>
          <CameraIcon /> צילום והעלאת תמונות
        </button>
        {uncut && (
          <button type="button" className="button" onClick={() => nav.open({ name: 'cut', setId: id })}>
            <CropIcon /> לחתוך תמונות קיימות
          </button>
        )}
        <button type="button" className="button" onClick={() => nav.open({ name: 'library', setId: id })}>
          <PencilIcon /> הוספת ציורים
        </button>
        {others && (
          <button type="button" className="button" onClick={() => nav.open({ name: 'existing', setId: id })}>
            <CardsIcon /> מסטים אחרים
          </button>
        )}
        {!todo.length && ready.length > 0 && (
          <button type="button" className="button" onClick={() => nav.open({ name: 'record', wordIds: ready.map((w) => w.word.id), then: 'back' })}>
            <MicIcon /> להקליט בקול שלנו
          </button>
        )}
        {words.length > 0 && (
          <>
            <button type="button" className="button" onClick={() => nav.open({ name: 'known', wordIds: words.map((w) => w.word.id) })}>
              <StarIcon /> מילים מוכרות
            </button>
            <button type="button" className="button" aria-pressed={chosen !== null} onClick={() => setChosen(chosen ? null : [])}>
              <CheckIcon /> {chosen ? 'ביטול הבחירה' : 'בחירת כרטיסיות'}
            </button>
          </>
        )}
      </div>
      {waiting > 0 && (
        <p className="notice">
          {waiting === 1 ? 'כרטיסייה אחת מחכה לשם. השם הוא חובה, ועד אז היא לא מופיעה' : `${waiting} כרטיסיות מחכות לשם. השם הוא חובה, ועד אז הן לא מופיעות`}{' '}
          במשחקים.
        </p>
      )}
      {nameless > 0 && (
        <p className="notice">
          {nameless === 1 ? 'לכרטיסייה אחת יש הקלטה אבל אין שם' : `ל-${nameless} כרטיסיות יש הקלטה אבל אין שם`}. כדאי להוסיף: בלי שם המשחקים לא
          יודעים מה מתאים לתמונה.
        </p>
      )}
      {words.length ? (
        <div className="tiles">
          {words.map((w) => {
            const out = outOfPlay(data, w)
            const wordId = w.word.id
            return (
              <WordTile
                key={wordId}
                info={w}
                faded={out !== undefined}
                selected={chosen?.includes(wordId)}
                badge={
                  <>
                    {out && <span className="badge">{out}</span>}
                    {!w.says && <span className="badge warn">בלי הקלטה</span>}
                    {w.stage > 0 && <span className="badge good">מוכרת</span>}
                  </>
                }
                onClick={() =>
                  chosen
                    ? setChosen(toggled(chosen, wordId))
                    : nav.open({ name: 'word', id: wordId })
                }
              />
            )
          })}
        </div>
      ) : (
        <p className="empty-note">עוד אין כאן כרטיסיות. אפשר לבחור ציורים מוכנים או לצלם.</p>
      )}
      <ConfirmButton
        question={`למחוק את הסט${data.children.length > 1 ? ' אצל כל הילדים' : ''}? מילים שנמצאות גם בסט אחר יישארו.`}
        confirm="כן, למחוק"
        onConfirm={() =>
          nav.attempt(async () => {
            await deleteSet(id)
            nav.back()
          })
        }
      >
        <TrashIcon /> מחיקת הסט
      </ConfirmButton>
    </PageFrame>
  )
}

/** What can be done with several cards at once. */
function ChosenActions({
  data,
  nav,
  set,
  chosen,
  onDone,
}: {
  data: ParentData
  nav: Nav
  set: CardSet
  chosen: string[]
  onDone: () => void
}) {
  const [sending, setSending] = useState<'move' | 'copy' | null>(null)
  const { info } = data.snapshot
  const run = (work: () => Promise<unknown>) => {
    nav.attempt(work)
    onDone()
  }
  if (!chosen.length) return <span className="foot-note">מקישים על הכרטיסיות שרוצים להסתיר, להעביר או להוציא מהסט.</span>

  if (sending) {
    const send = (to: () => Promise<string>) => () =>
      run(async () => moveToSet(chosen, await to(), sending === 'move' ? set.id : undefined))
    return (
      <>
        <span className="foot-note">{sending === 'move' ? 'להעביר לאיזה סט?' : 'להעתיק לאיזה סט?'}</span>
        <div className="foot-choices">
          {data.sets
            .filter((s) => s.id !== set.id)
            .map((s) => (
              <button key={s.id} type="button" className="button" onClick={send(async () => s.id)}>
                {s.name}
              </button>
            ))}
          <button type="button" className="button" onClick={send(async () => (await createSet(nextSetName(data.sets))).id)}>
            <PlusIcon /> סט חדש
          </button>
        </div>
        <button type="button" className="button" onClick={() => setSending(null)}>
          ביטול
        </button>
      </>
    )
  }

  const allHidden = chosen.every((id) => info.get(id)?.hidden)
  return (
    <>
      <span className="foot-note">{chosenText(chosen.length)}</span>
      <button type="button" className="button" onClick={() => run(() => setHidden(data.child.id, chosen, !allHidden))}>
        <EyeOffIcon /> {allHidden ? 'להחזיר למשחק' : 'להסתיר מהמשחק'}
      </button>
      <button type="button" className="button" onClick={() => setSending('move')}>
        העברה לסט אחר
      </button>
      <button type="button" className="button" onClick={() => setSending('copy')}>
        העתקה לסט אחר
      </button>
      <button type="button" className="button" onClick={() => run(() => takeFromSet(set.id, chosen))}>
        הוצאה מהסט
      </button>
    </>
  )
}
