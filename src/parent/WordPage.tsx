import { deleteWord, setKnown, setOpposite, updateWord } from '../db/store'
import type { Category } from '../db/types'
import { CropIcon, MicIcon, TrashIcon } from '../ui/icons'
import { Picture } from '../ui/Picture'
import { agoText, allWords, CATEGORY_NAMES, labelOf, stageName } from './data'
import type { PageProps } from './nav'
import { Choice, ConfirmButton, PageFrame, TextField } from './parts'
import { PlayButton } from './RecordPage'

/** Everything about one word. */
export function WordPage({ data, nav, id }: PageProps & { id: string }) {
  const info = data.snapshot.info.get(id)
  if (!info || info.word.hidden) return null
  const { word, stage, lastSeen } = info
  const marked = word.knownSince !== undefined
  const others = allWords(data).filter((w) => w.word.category === 'adjective' && w.word.id !== id)
  return (
    <PageFrame nav={nav} title={labelOf(info)}>
      <div className="word-page">
        <div className="word-pictures">
          {info.images.map((image) => (
            <div key={image.id} className="word-picture">
              <Picture image={image} />
              {image.source === 'photo' && (
                <button type="button" className="button crop-button" onClick={() => nav.open({ name: 'crop', imageId: image.id })}>
                  <CropIcon /> חיתוך
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="word-side">
          <section className="panel">
            <h2>ההקלטה</h2>
            <div className="toolbar">
              <PlayButton info={info} />
              <button
                type="button"
                className={`button ${word.audioClipId ? '' : 'primary'}`}
                onClick={() => nav.open({ name: 'record', wordIds: [id], then: 'back' })}
              >
                <MicIcon /> {word.audioClipId ? 'הקלטה מחדש' : 'להקליט'}
              </button>
            </div>
          </section>
          <section className="panel">
            <div className="field">
              <span>המילה</span>
              <TextField label="המילה" placeholder="מה המילה?" value={word.label} onSave={(label) => nav.attempt(() => updateWord(id, { label }))} />
            </div>
            <div className="field">
              <span>סוג המילה</span>
              <Choice<Category>
                label="סוג המילה"
                value={word.category}
                options={(Object.keys(CATEGORY_NAMES) as Category[]).map((value) => ({ value, text: CATEGORY_NAMES[value] }))}
                onChange={(category) => nav.attempt(() => updateWord(id, { category }))}
              />
            </div>
            {word.category === 'adjective' && others.length > 0 && (
              <label className="field">
                <span>ההפך</span>
                <select
                  className="text-field"
                  value={word.oppositeWordId ?? ''}
                  onChange={(e) => nav.attempt(() => setOpposite(id, e.target.value || undefined))}
                >
                  <option value="">אין</option>
                  {others.map((w) => (
                    <option key={w.word.id} value={w.word.id}>
                      {labelOf(w)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </section>
          <section className="panel">
            <div className="field">
              <span>
                מוכרת? <small>{lastSeen ? `הופיעה במשחק ${agoText(lastSeen, Date.now())}` : 'עוד לא הופיעה במשחק'}</small>
              </span>
              {stage > 0 && !marked ? (
                <p>
                  <span className="badge good">{stageName(stage, data.child.gender)}</span>
                </p>
              ) : (
                <Choice
                  label="מוכרת"
                  value={stage > 0}
                  options={[
                    { value: false, text: 'חדשה' },
                    { value: true, text: 'מוכרת' },
                  ]}
                  onChange={(known) => nav.attempt(() => setKnown(id, known))}
                />
              )}
            </div>
            <ConfirmButton
              question="למחוק את המילה מכל הסטים?"
              confirm="כן, למחוק"
              onConfirm={() =>
                nav.attempt(async () => {
                  await deleteWord(id)
                  nav.back()
                })
              }
            >
              <TrashIcon /> מחיקת המילה
            </ConfirmButton>
          </section>
        </div>
      </div>
    </PageFrame>
  )
}
