import { deleteWord, setHidden, setKnown, setOpposite, updateWord } from '../db/store'
import type { Category, VerbForm, WordKind } from '../db/types'
import { isSentence } from '../engine/shown'
import { thing } from '../ui/ask'
import { CropIcon, MicIcon, TrashIcon } from '../ui/icons'
import { KINDS } from '../ui/kinds'
import { Picture } from '../ui/Picture'
import { agoText, allWords, CATEGORY_NAMES, FORM_NAMES, labelOf, ofChild, outOfPlay, stageName } from './data'
import type { PageProps } from './nav'
import { Choice, ConfirmButton, PageFrame, leaveField, SENTENCE_LENGTH, Switch, TextField } from './parts'
import { PlayButton } from './RecordPage'

/** Everything about one word. */
export function WordPage({ data, nav, id }: PageProps & { id: string }) {
  const info = data.snapshot.info.get(id)
  if (!info || info.word.hidden) return null
  const { word, stage, lastSeen, knownSince, hidden, n, accuracy, saidDays } = info
  const { child, children } = data
  const drawn = info.images.some((i) => i.source === 'library')
  const reason = outOfPlay(data, info)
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
                  <CropIcon /> חיתוך וסיבוב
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
              <span>{thing(word)}</span>
              <TextField
                key={word.category}
                label={thing(word)}
                placeholder="מה רואים כאן?"
                {...(isSentence(word) && { lines: 2, max: SENTENCE_LENGTH })}
                value={word.label} onSave={(label) => nav.attempt(() => updateWord(id, { label }))}
              />
            </div>
            <div className="field">
              <span>סוג הכרטיסייה</span>
              <Choice<Category>
                label="סוג הכרטיסייה"
                value={word.category}
                options={(Object.keys(CATEGORY_NAMES) as Category[]).map((value) => ({ value, text: CATEGORY_NAMES[value] }))}
                onChange={(category) => {
                  // The field for a sentence is another one.
                  leaveField()
                  nav.attempt(() => updateWord(id, { category }))
                }}
              />
            </div>
            {word.category === 'noun' && !drawn && (
              <label className="field">
                <span>לאן זה שייך? (למשחק "מה שייך לאן?")</span>
                <select
                  className="text-field"
                  value={word.kind ?? ''}
                  onChange={(e) => nav.attempt(() => updateWord(id, { kind: (e.target.value || undefined) as WordKind | undefined }))}
                >
                  <option value="">לא נבחר</option>
                  {Object.entries(KINDS).map(([kind, { name, sign }]) => (
                    <option key={kind} value={kind}>
                      {sign} {name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {word.category === 'verb' && !drawn && (
              <div className="field">
                <span>צורה</span>
                <Choice<VerbForm | 'none'>
                  label="צורה"
                  value={word.form ?? 'none'}
                  options={[
                    { value: 'm', text: FORM_NAMES.m },
                    { value: 'f', text: FORM_NAMES.f },
                    { value: 'none', text: 'שתיהן' },
                  ]}
                  onChange={(form) => nav.attempt(() => updateWord(id, { form: form === 'none' ? undefined : form }))}
                />
              </div>
            )}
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
            <h2>{ofChild(data, 'איך הולך?')}</h2>
            <ul className="word-facts">
              <li>{lastSeen ? `הופיעה במשחק ${agoText(lastSeen, Date.now())}` : 'עוד לא הופיעה במשחק'}</li>
              {n > 0 && (
                <li>
                  זוהתה נכון בפעם הראשונה {Math.round(accuracy * n)} מתוך {n}
                </li>
              )}
              {saidDays > 0 && <li>נאמרה בקול, לבד או אחרי רמז, {saidDays === 1 ? 'ביום אחד' : `ב-${saidDays} ימים`}</li>}
            </ul>
            {stage > 0 && knownSince === undefined ? (
              <span className={`badge stage-${stage}`}>{stageName(stage)}</span>
            ) : (
              <Choice
                label="מוכרת"
                value={stage > 0}
                options={[
                  { value: false, text: 'חדשה' },
                  { value: true, text: 'מוכרת' },
                ]}
                onChange={(known) => nav.attempt(() => setKnown(child.id, id, known))}
              />
            )}
            <Switch
              label="במשחק"
              on={!hidden}
              texts={['במשחק', 'מוסתרת, לא במשחק']}
              onChange={(on) => nav.attempt(() => setHidden(child.id, [id], !on))}
            />
            {reason && !hidden && <p className="note">לא במשחק עכשיו: בהגדרות נבחרה רק הצורה השנייה, זכר או נקבה.</p>}
          </section>
          <section className="panel">
            <ConfirmButton
              question={`למחוק את הכרטיסייה מכל הסטים${children.length > 1 ? ', אצל כל הילדים' : ''}? כדי שרק לא תופיע במשחק, אפשר להסתיר.`}
              confirm="כן, למחוק"
              onConfirm={() =>
                nav.attempt(async () => {
                  await deleteWord(id)
                  nav.back()
                })
              }
            >
              <TrashIcon /> מחיקת הכרטיסייה
            </ConfirmButton>
          </section>
        </div>
      </div>
    </PageFrame>
  )
}
