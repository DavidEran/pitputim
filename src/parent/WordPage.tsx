import { addDrawing, deleteWord, preferVoice, setHidden, setKnown, setOpposite, showPictures, updateWord, type Shown } from '../db/store'
import type { Category, VerbForm, WordKind } from '../db/types'
import { isSentence } from '../engine/shown'
import type { WordInfo } from '../engine/snapshot'
import { libraryCard } from '../library/library'
import { sameCard, VOICED } from '../library/voice'
import { thing } from '../ui/ask'
import { CropIcon, MicIcon, PhotoIcon, TrashIcon } from '../ui/icons'
import { KINDS } from '../ui/kinds'
import { Picture } from '../ui/Picture'
import { agoText, allWords, CATEGORY_NAMES, FORM_NAMES, isWaiting, labelOf, ofChild, outOfPlay, stageName } from './data'
import type { Nav, PageProps } from './nav'
import { Choice, ConfirmButton, PageFrame, leaveField, SENTENCE_LENGTH, Switch, TextField } from './parts'
import { PlayButton } from './RecordPage'

/** What is seen: the ready-made drawing, or the family's own picture. One tap changes it, and another one brings it back. */
function PicturePanel({ info, nav }: { info: WordInfo; nav: Nav }) {
  const { word, images, aside } = info
  const all = [...images, ...aside]
  const own = all.some((i) => i.source === 'photo')
  const drawing = all.some((i) => i.source === 'library')
  /** Also for a photo with the name of a drawing. */
  const card = sameCard(word, all)
  const choice = drawing || card !== undefined
  const now = images.every((i) => i.source === 'library') ? 'drawing' : images.every((i) => i.source === 'photo') ? 'own' : 'both'
  const change = (to: Shown) => {
    if (to === 'own' && !own) nav.open({ name: 'picture', id: word.id })
    else if (to === 'drawing' && !drawing && card) nav.attempt(() => addDrawing(word.id, card.id))
    else nav.attempt(() => showPictures(word.id, to))
  }
  return (
    <section className="panel swap-panel">
      <div className="swap-head">
        <h2>{choice ? 'איזו תמונה?' : 'התמונה'}</h2>
        {choice && (
          <Choice<Shown>
            label="איזו תמונה"
            value={now}
            options={[
              { value: 'drawing', text: 'ציור מוכן' },
              { value: 'own', text: 'תמונה שלנו' },
              ...(own && drawing ? [{ value: 'both' as const, text: all.length > 2 ? 'כולן' : 'שתיהן' }] : []),
            ]}
            onChange={change}
          />
        )}
      </div>
      <div className={`swap-pictures ${images.length > 1 ? 'some' : ''}`}>
        {images.map((image) => (
          <div key={image.id} className="word-picture">
            <Picture image={image} />
            {image.source === 'photo' && (
              <div className="swap-tools">
                <button type="button" className="button" onClick={() => nav.open({ name: 'picture', id: word.id, imageId: image.id })}>
                  <PhotoIcon /> להחליף
                </button>
                <button type="button" className="button" onClick={() => nav.open({ name: 'crop', imageId: image.id })}>
                  <CropIcon /> חיתוך וסיבוב
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {now === 'both' && <p className="note">פעם זו מופיעה במשחק, ופעם זו.</p>}
    </section>
  )
}

/** What is heard: the ready-made voice, or the family's own. */
function VoicePanel({ info, nav }: { info: WordInfo; nav: Nav }) {
  const { word, images, aside, voice, says } = info
  const record = () => nav.open({ name: 'record', wordIds: [word.id], then: 'back' })
  const pick = () => nav.open({ name: 'voice', id: word.id })
  const change = (to: 'ready' | 'own') => {
    if (to === 'own' && !word.audioClipId) record()
    else if (to === 'ready' && !voice) pick()
    else nav.attempt(() => preferVoice([word.id], to))
  }
  const said = voice && libraryCard(voice)!.label
  const choice = VOICED.length > 0
  /** It has a voice of its own, so nobody has to look for another one. */
  const sure = voice !== undefined && sameCard(word, [...images, ...aside])?.id === voice
  return (
    <section className="panel swap-panel">
      <div className="swap-head">
        <h2>{choice ? 'איזה קול?' : 'ההקלטה'}</h2>
        {choice && (
          <Choice<'ready' | 'own'>
            label="איזה קול"
            value={says}
            options={[
              { value: 'ready', text: 'קול מוכן' },
              { value: 'own', text: 'קול שלנו' },
            ]}
            onChange={change}
          />
        )}
      </div>
      <div className="swap-voice">
        {says ? (
          <PlayButton info={info} />
        ) : (
          <p>
            <b>{isWaiting(info) ? 'אין שם.' : 'אין הקלטה.'}</b>{' '}
            {isWaiting(info) ? 'עד שיהיה, הכרטיסייה לא במשחקים.' : `במשחק, אתם אומרים את ${thing(word)}.`}
          </p>
        )}
        {says === 'ready' && said !== word.label && <p>הקול אומר: "{said}"</p>}
        {says === 'ready'
          ? !sure && (
              <button type="button" className="button" onClick={pick}>
                לבחור קול אחר
              </button>
            )
          : (
              <button type="button" className={`button ${says ? '' : 'primary'}`} onClick={record}>
                <MicIcon /> {says ? 'להקליט מחדש' : 'להקליט'}
              </button>
            )}
      </div>
    </section>
  )
}

/** Everything about one word. */
export function WordPage({ data, nav, id }: PageProps & { id: string }) {
  const info = data.snapshot.info.get(id)
  if (!info || info.word.hidden) return null
  const { word, stage, lastSeen, knownSince, hidden, n, accuracy, saidDays } = info
  const { child, children } = data
  // A drawing knows what it is, also when a photo stands in its place.
  const drawn = [...info.images, ...info.aside].some((i) => i.source === 'library')
  const reason = outOfPlay(data, info)
  const others = allWords(data).filter((w) => w.word.category === 'adjective' && w.word.id !== id)
  return (
    <PageFrame nav={nav} title={labelOf(info)}>
      <div className="word-page">
        <PicturePanel info={info} nav={nav} />
        <VoicePanel info={info} nav={nav} />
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
    </PageFrame>
  )
}
