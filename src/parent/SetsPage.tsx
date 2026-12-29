import { deleteSet, updateSet } from '../db/store'
import type { CardSet } from '../db/types'
import { CameraIcon, CardsIcon, MicIcon, PlusIcon, StarIcon, TrashIcon } from '../ui/icons'
import { countWords, isWaiting, unfinished, withoutRecording, wordsOfSet } from './data'
import type { PageProps } from './nav'
import { Choice, ConfirmButton, PageFrame, TextField, WordPicture, WordTile } from './parts'

type Status = 'auto' | 'pinned' | 'archived'

const statusOf = (set: CardSet): Status => (set.archived ? 'archived' : set.pinned ? 'pinned' : 'auto')

export function SetsPage({ data, nav }: PageProps) {
  // The newest set in play is practiced most, and the others come back for review.
  const newest = data.sets.find((s) => !s.archived && wordsOfSet(data, s).some((w) => !isWaiting(w)))
  const custom = data.child.settings.practiceScope.mode === 'custom'
  const statusText = (set: CardSet) =>
    set.archived ? 'בארכיון, לא במשחק' : custom ? '' : set === newest || set.pinned ? 'עכשיו במשחק' : 'חזרה מדי פעם'
  return (
    <PageFrame
      nav={nav}
      title="כרטיסיות"
      actions={
        <button type="button" className="button primary" onClick={() => nav.open({ name: 'library' })}>
          <PlusIcon /> סט חדש
        </button>
      }
    >
      <ul className="set-list">
        {data.sets.map((set) => {
          const words = wordsOfSet(data, set)
          const silent = withoutRecording(words).length
          const waiting = words.length > 0 && words.every(isWaiting)
          return (
            <li key={set.id}>
              <button type="button" className={`set-row ${set.archived ? 'archived' : ''}`} onClick={() => nav.open({ name: 'set', id: set.id })}>
                <span className="set-pictures">
                  {words.slice(0, 4).map((w) => (
                    <WordPicture key={w.word.id} info={w} />
                  ))}
                </span>
                <span className="set-text">
                  <b>{set.name}</b>
                  <small>
                    {[countWords(words.length), waiting ? 'מחכה למילים או להקלטות' : statusText(set), silent ? `${silent} בלי הקלטה` : ''].filter(Boolean).join(' · ')}
                  </small>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </PageFrame>
  )
}

export function SetPage({ data, nav, id }: PageProps & { id: string }) {
  const set = data.sets.find((s) => s.id === id)
  if (!set) return null
  const words = wordsOfSet(data, set)
  const todo = unfinished(words)
  const waiting = words.filter(isWaiting).length
  return (
    <PageFrame
      nav={nav}
      title={<TextField label="שם הסט" value={set.name} onSave={(name) => nav.attempt(() => updateSet(id, { name }))} />}
      actions={
        <button type="button" className="button primary" onClick={nav.exit}>
          לשחק
        </button>
      }
    >
      <div className="toolbar">
        <button type="button" className="button" onClick={() => nav.open({ name: 'library', setId: id })}>
          <CardsIcon /> הוספת ציורים
        </button>
        <button type="button" className="button" onClick={() => nav.open({ name: 'photo', setId: id })}>
          <CameraIcon /> צילום והעלאת תמונות
        </button>
        {todo.length > 0 && (
          <button
            type="button"
            className="button primary"
            onClick={() => nav.open({ name: 'record', wordIds: todo.map((w) => w.word.id), then: 'back' })}
          >
            <MicIcon /> השלמת מילים והקלטות ({todo.length})
          </button>
        )}
        {words.length > 0 && (
          <button type="button" className="button" onClick={() => nav.open({ name: 'known', wordIds: words.map((w) => w.word.id) })}>
            <StarIcon /> מילים מוכרות
          </button>
        )}
      </div>
      {waiting > 0 && (
        <p className="notice">
          {waiting === 1 ? 'כרטיסייה אחת מחכה' : `${waiting} כרטיסיות מחכות`} למילה או להקלטה, ועד אז{' '}
          {waiting === 1 ? 'היא לא מופיעה' : 'הן לא מופיעות'} במשחקים.
        </p>
      )}
      {words.length ? (
        <div className="tiles">
          {words.map((w) => (
            <WordTile
              key={w.word.id}
              info={w}
              badge={
                (w.stage > 0 || !w.word.audioClipId) && (
                  <>
                    {!w.word.audioClipId && <span className="badge warn">בלי הקלטה</span>}
                    {w.stage > 0 && <span className="badge good">מוכרת</span>}
                  </>
                )
              }
              onClick={() => nav.open({ name: 'word', id: w.word.id })}
            />
          ))}
        </div>
      ) : (
        <p className="empty-note">עוד אין כאן כרטיסיות. אפשר לבחור ציורים מוכנים או לצלם.</p>
      )}
      <section className="panel">
        <h2>מתי הסט במשחק?</h2>
        <Choice<Status>
          label="מתי הסט במשחק"
          value={statusOf(set)}
          options={[
            { value: 'auto', text: 'אוטומטי' },
            { value: 'pinned', text: 'תמיד' },
            { value: 'archived', text: 'בארכיון' },
          ]}
          onChange={(s) => nav.attempt(() => updateSet(id, { pinned: s === 'pinned', archived: s === 'archived' }))}
        />
        <p className="note">
          אוטומטי: הסט החדש ביותר מופיע הכי הרבה, ומילים מהסטים הקודמים חוזרות מדי פעם. בארכיון: המילים לא מופיעות, אבל
          שום דבר לא נמחק.
        </p>
        <ConfirmButton
          question="למחוק את הסט? מילים שנמצאות גם בסט אחר יישארו."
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
      </section>
    </PageFrame>
  )
}
