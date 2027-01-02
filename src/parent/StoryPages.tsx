import { useEffect, useRef, useState } from 'react'
import { createStory, deleteStory, preferVoice, renameSet, setInPlay, updateWord } from '../db/store'
import { PICTURES, type StoryInfo } from '../engine/stories'
import { keptPhoto } from '../media/image'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { CropIcon, CrossIcon, MicIcon, PhotoIcon, PhotosIcon, PlusIcon, StarIcon, SwapIcon, TrashIcon } from '../ui/icons'
import { Picture } from '../ui/Picture'
import { ofChild } from './data'
import { useWork, type PageProps } from './nav'
import { Choice, ConfirmButton, PageFrame, SENTENCE_LENGTH, Switch, TextField } from './parts'
import { FileButton } from './PhotoPage'
import { PlayButton } from './RecordPage'

/** How many of its pictures somebody tells: the family, or the ready-made voice. */
const recorded = ({ pictures }: StoryInfo): number => pictures.filter((w) => w.says).length

/** "סופר 3 פעמים, פעם אחת לבד". */
function toldText({ told, alone }: StoryInfo): string {
  const times = (n: number) => (n === 1 ? 'פעם אחת' : n === 2 ? 'פעמיים' : `${n} פעמים`)
  if (!told) return ''
  return `סופר ${times(told)}${!alone ? '' : alone === told ? ', לבד' : `, מהן ${times(alone)} לבד`}`
}

const StorySwitch = ({ data: { child }, nav, story }: PageProps & { story: StoryInfo }) => (
  <Switch label={`"${story.name}" במשחק`} on={story.on} texts={['במשחק', 'לא במשחק']} onChange={(on) => nav.attempt(() => setInPlay(child.id, story.id, on))} />
)

const GROUPS: { title: string; note: string; of: (s: StoryInfo) => boolean }[] = [
  { title: 'הסיפורים שלכם', note: 'שלוש תמונות ממשהו שקרה לכם. על סיפור כזה הכי קל לדבר.', of: (s) => s.own },
  { title: 'מה קודם, ומה אחר כך', note: 'דבר אחד אחרי השני. מתחילים מאחד מאלה.', of: (s) => !s.own && !s.problem },
  { title: 'משהו קרה!', note: 'יש בעיה, מרגישים משהו, ומוצאים פתרון. קשה קצת יותר, ויש על מה לדבר.', of: (s) => s.problem },
]

/** All the stories (spec §9, G12). */
export function StoriesPage({ data, nav }: PageProps) {
  const { stories } = data.snapshot
  return (
    <PageFrame
      nav={nav}
      title={ofChild(data, 'סיפורים')}
      about='סיפור קצר בשלוש תמונות: שומעים אותו, מסדרים את התמונות, ואז מספרים. אלה הסיפורים שבמשחק "סיפור". הקשה על סיפור פותחת אותו.'
      actions={
        <button type="button" className="button primary" onClick={() => nav.open({ name: 'new-story' })}>
          <PlusIcon /> סיפור משלנו
        </button>
      }
    >
      {GROUPS.map(({ title, note, of }) => {
        const own = stories.filter(of)
        return (
          own.length > 0 && (
            <section key={title} className="group">
              <h2>{title}</h2>
              <p className="note">{note}</p>
              <ul className="set-list">
                {own.map((story) => (
                  <li key={story.id} className={`set-item ${story.on ? '' : 'off'}`}>
                    <button type="button" className="set-row" onClick={() => nav.open({ name: 'story', id: story.id })}>
                      <span className="set-pictures">
                        {story.pictures.map((w) => (
                          <Picture key={w.word.id} image={w.images.at(-1)} />
                        ))}
                      </span>
                      <span className="set-text">
                        <b>{story.name}</b>
                        <small>
                          {[!story.ready ? 'מחכה למשפטים' : recorded(story) === PICTURES ? (story.pictures.every((w) => w.says === 'ready') ? '' : 'מוקלט') : recorded(story) ? 'מוקלט בחלקו' : 'בלי הקלטה', toldText(story)].filter(Boolean).join(' · ')}
                        </small>
                      </span>
                      {story.alone > 0 && (
                        <span className="story-mark">
                          <StarIcon />
                        </span>
                      )}
                    </button>
                    <StorySwitch data={data} nav={nav} story={story} />
                  </li>
                ))}
              </ul>
            </section>
          )
        )
      })}
    </PageFrame>
  )
}

/** One story: its sentences, its recordings, and how to tell it together. */
export function StoryPage({ data, nav, id }: PageProps & { id: string }) {
  const story = data.snapshot.stories.find((s) => s.id === id)
  if (!story) return null
  const { own, pictures, ask, ours, ready } = story
  const done = recorded(story)
  const mine = pictures.every((w) => w.word.audioClipId)
  return (
    <PageFrame
      nav={nav}
      title={own ? <TextField label="שם הסיפור" value={story.name} onSave={(name) => nav.attempt(() => renameSet(id, name))} /> : story.name}
      actions={
        <>
          <StorySwitch data={data} nav={nav} story={story} />
          <button
            type="button"
            className={`button ${done === PICTURES ? '' : 'primary'}`}
            onClick={() => nav.open({ name: 'record', wordIds: pictures.map((w) => w.word.id), then: 'back' })}
          >
            <MicIcon /> {mine ? 'הקלטה מחדש' : done === PICTURES ? 'להקליט בקול שלנו' : 'להקליט את הסיפור'}
          </button>
        </>
      }
    >
      {!ready && <p className="notice">חסר משפט. הסיפור ייכנס למשחק כשלכל תמונה יהיה משפט כתוב.</p>}
      {mine && pictures.every((w) => w.voice) && (
        <div className="toolbar">
          <span>איזה קול?</span>
          <Choice<'ready' | 'own'>
            label="איזה קול"
            value={pictures[0].says}
            options={[
              { value: 'ready', text: 'קול מוכן' },
              { value: 'own', text: 'קול שלנו' },
            ]}
            onChange={(voice) => nav.attempt(() => preferVoice(pictures.map((w) => w.word.id), voice))}
          />
        </div>
      )}
      <ol className="story-pages">
        {pictures.map((w) => {
          const image = w.images.at(-1)
          return (
            <li key={w.word.id} className="panel">
              <div className="story-page-picture">
                <Picture image={image} />
                {image?.source === 'photo' && (
                  <button type="button" className="button crop-button" onClick={() => nav.open({ name: 'crop', imageId: image.id })}>
                    <CropIcon /> חיתוך
                  </button>
                )}
              </div>
              <TextField
                label="המשפט"
                lines={2}
                max={SENTENCE_LENGTH}
                placeholder="מה קורה בתמונה?"
                value={w.word.label}
                onSave={(label) => nav.attempt(() => updateWord(w.word.id, { label }))}
              />
              <PlayButton info={w} />
            </li>
          )
        })}
      </ol>
      <section className="panel story-how">
        <h2>איך מספרים אותו יחד?</h2>
        <p>
          <b>במשחק:</b> שומעים, מסדרים ומספרים. הסיפור מסופר בסוף, וזה החלק החשוב. הסידור רק עוזר להיזכר.
        </p>
        <p>
          <b>מה שואלים:</b> {ask.join(' ')}
        </p>
        <p>
          <b>ומהסיפור אלינו:</b> {ours}
        </p>
        <p>
          <b>נאמרה רק מילה?</b> עונים במשפט: "נפל!" "כן, הוא נפל!" לא נאמר כלום? אתם מספרים, והפעם הבאה תהיה קלה יותר.
        </p>
        {toldText(story) && <p>{toldText(story)}.</p>}
      </section>
      {own && (
        <ConfirmButton
          question={`למחוק את הסיפור${data.children.length > 1 ? ' אצל כל הילדים' : ''}? גם התמונות וההקלטות שלו יימחקו.`}
          confirm="כן, למחוק"
          onConfirm={() =>
            nav.attempt(async () => {
              await deleteStory(id)
              nav.back()
            })
          }
        >
          <TrashIcon /> מחיקת הסיפור
        </ConfirmButton>
      )}
    </PageFrame>
  )
}

/** A photo that was chosen and is not stored yet. */
interface Chosen {
  blob: Blob
  url: string
}

/** A story of the family's own: three photos, in order. Their sentences are written and recorded next. */
export function NewStoryPage({ data, nav }: PageProps) {
  const [name, setName] = useState('')
  const [photos, setPhotos] = useState<Chosen[]>([])
  const [note, setNote] = useState('')
  const [busy, work] = useWork(nav)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), [])

  const pick = (files: File[]) =>
    work(async () => {
      const free = PICTURES - photos.length
      setNote(files.length > free ? `בסיפור יש ${PICTURES} תמונות. נשמרו ${free} הראשונות שבחרתם.` : '')
      const added: Chosen[] = []
      for (const file of files.slice(0, free)) {
        try {
          const { blob } = await keptPhoto(file)
          const url = URL.createObjectURL(blob)
          urls.current.push(url)
          added.push({ blob, url })
        } catch (e) {
          recordError(browserStore(), 'photo', describeError(e))
          setNote('אחת התמונות לא נפתחה. אפשר לבחור תמונה אחרת.')
        }
      }
      setPhotos([...photos, ...added])
    })

  const swap = (i: number) => setPhotos(photos.map((p, k) => (k === i ? photos[i + 1] : k === i + 1 ? photos[i] : p)))
  const full = photos.length === PICTURES
  const save = () =>
    work(async () => {
      const own = data.snapshot.stories.filter((s) => s.own).length
      const { id, wordIds } = await createStory(name.trim() || `הסיפור שלנו${own ? ` ${own + 1}` : ''}`, photos.map((p) => p.blob))
      nav.lead({ name: 'stories' }, { name: 'story', id }, { name: 'record', wordIds, then: 'back' })
    })

  return (
    <PageFrame
      nav={nav}
      title="סיפור משלנו"
      about="שלוש תמונות ממשהו שקרה לכם: מה היה קודם, מה קרה אחר כך ואיך זה נגמר. למשל: הלכנו לגינה, נפלנו, קיבלנו פלסטר."
      footer={
        <>
          <span className="foot-note">{full ? 'הסדר נכון? הימנית היא הראשונה.' : `נבחרו ${photos.length} מתוך ${PICTURES} תמונות.`}</span>
          <button type="button" className="button primary wide" disabled={!full || busy} onClick={save}>
            לכתוב משפטים ולהקליט
          </button>
        </>
      }
    >
      <section className="panel">
        <div className="field">
          <span>שם הסיפור</span>
          {/* A tap on a button doesn't always leave the field, so what is written counts at once. */}
          <TextField label="שם הסיפור" placeholder="הטיול לים" optional value={name} onSave={setName} onDraft={setName} />
        </div>
      </section>
      {note && <p className="problem">{note}</p>}
      {!full && (
        <div className="photo-ways small">
          <FileButton multiple onFiles={pick} disabled={busy} icon={<PhotosIcon />} title="לבחור תמונות">
            מסמנים כמה יחד, לפי הסדר
          </FileButton>
          <FileButton camera onFiles={pick} disabled={busy} icon={<PhotoIcon />} title="לצלם עכשיו">
            תמונה אחת בכל פעם
          </FileButton>
        </div>
      )}
      <ol className="story-pages new">
        {Array.from({ length: PICTURES }, (_, i) => {
          const photo = photos[i]
          return (
            <li key={photo?.url ?? i} className={`panel ${photo ? '' : 'empty'}`}>
              <div className="story-page-picture">{photo ? <img className="picture" src={photo.url} alt="" draggable={false} /> : <span>{i + 1}</span>}</div>
              {photo && (
                <div className="toolbar">
                  {i < photos.length - 1 && (
                    <button type="button" className="button" disabled={busy} onClick={() => swap(i)}>
                      <SwapIcon /> להחליף עם הבאה
                    </button>
                  )}
                  <button type="button" className="quiet-button" aria-label={`להוציא את תמונה ${i + 1}`} disabled={busy} onClick={() => setPhotos(photos.filter((p) => p !== photo))}>
                    <CrossIcon />
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <p className="note">התמונות נשמרות רק במכשיר הזה.</p>
    </PageFrame>
  )
}
