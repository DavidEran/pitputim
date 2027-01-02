import { useState } from 'react'
import { audio } from '../audio/audio'
import { addOwnPicture, chooseVoice, replacePhoto, type NewPhoto } from '../db/store'
import { normalizeLabel, saysToo } from '../engine/label'
import type { WordInfo } from '../engine/snapshot'
import { baseOf, GROUPS, type LibraryCard, type Topic } from '../library/library'
import { VOICED, voiceClip } from '../library/voice'
import { cardPhoto } from '../media/card'
import { keptPhoto, openPhoto, type Photo } from '../media/image'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { CameraIcon, PhotoIcon, SoundIcon } from '../ui/icons'
import { LibraryBar, LibraryTile } from './AddPages'
import { labelOf } from './data'
import { useWork, type PageProps } from './nav'
import { PageFrame } from './parts'
import { CropFrame, FileButton } from './PhotoPage'

/** The family's own picture for a card that is there already (spec §10.1). Its name and its voice stay. */
export function PicturePage({ data, nav, id, imageId }: PageProps & { id: string; imageId?: string }) {
  /** A picture without a clear card, that is cut by hand. */
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [busy, work] = useWork(nav)
  const [failed, setFailed] = useState(false)
  const info = data.snapshot.info.get(id)
  if (!info) return null

  async function save(picture: NewPhoto) {
    await (imageId ? replacePhoto(imageId, picture) : addOwnPicture(id, picture))
    nav.back()
  }
  const pick = ([file]: File[]) =>
    file &&
    work(async () => {
      setFailed(false)
      try {
        const { photo, original } = await cardPhoto(file)
        if (original) await save({ photo: photo.blob, original: original.blob })
        else setPhoto(await openPhoto(file))
      } catch (e) {
        recordError(browserStore(), 'photo', describeError(e))
        setFailed(true)
      }
    })

  if (photo) {
    return (
      <CropFrame
        photo={photo}
        about="גוררים את הפינות, כדי שבכרטיסייה יהיה רק מה שחשוב."
        busy={busy}
        work={work}
        onBack={() => setPhoto(null)}
        onSave={async (cut) => save({ photo: cut, original: (await keptPhoto(photo.blob)).blob })}
      />
    )
  }
  return (
    <PageFrame
      nav={nav}
      title={`תמונה ל"${labelOf(info)}"`}
      about={`${imageId ? 'התמונה החדשה תבוא במקום הקודמת.' : 'התמונה שלכם תבוא במקום הציור, ואפשר לחזור אליו בהקשה.'} השם והקול נשארים.`}
    >
      <div className="photo-ways">
        <FileButton camera onFiles={pick} disabled={busy} icon={<CameraIcon />} title="לצלם עכשיו">
          כרטיסייה, חפץ או אדם
        </FileButton>
        <FileButton onFiles={pick} disabled={busy} icon={<PhotoIcon />} title="לבחור תמונה">
          מהתמונות שבמכשיר
        </FileButton>
      </div>
      {busy && (
        <p className="lead" role="status">
          רגע, פותח את התמונה…
        </p>
      )}
      {failed && <p className="problem">התמונה לא נפתחה. אפשר לבחור תמונה אחרת.</p>}
    </PageFrame>
  )
}

/** Choosing a ready-made voice for a card with a name of its own: the voice of "כלב" for "רקסי" (spec §10.1). */
export function VoicePage({ data, nav, id }: PageProps & { id: string }) {
  const [chosen, setChosen] = useState<LibraryCard>()
  const [group, setGroup] = useState(VOICED_GROUPS[0]?.name ?? '')
  const [query, setQuery] = useState('')
  const [saving, work] = useWork(nav)
  const info = data.snapshot.info.get(id)
  if (!info) return null
  const wanted = normalizeLabel(query)
  const found = wanted ? VOICED.filter((c) => normalizeLabel(c.label).includes(wanted)) : []
  const play = (card: LibraryCard) => void voiceClip(card.id).then((clip) => clip && audio.playClip(clip))

  const section = (title: string, cards: LibraryCard[]) => (
    <section key={title} className="group">
      <h2>{title}</h2>
      <div className="tiles">
        {cards.map((c) => (
          <LibraryTile
            key={c.id}
            card={c}
            selected={chosen?.id === c.id}
            onClick={() => {
              setChosen(c)
              play(c)
            }}
          />
        ))}
      </div>
    </section>
  )
  const close = closeTo(info)
  return (
    <PageFrame
      nav={nav}
      title={info.word.label ? `קול מוכן ל"${info.word.label}"` : 'קול מוכן'}
      about="מקישים על כרטיסייה, ושומעים איך היא נאמרת. מה שתבחרו יישמע גם בכרטיסייה שלכם."
      footer={
        <>
          <span className="foot-note">{chosen && `נבחר: "${chosen.label}"`}</span>
          {chosen && (
            <button type="button" className="button" onClick={() => play(chosen)}>
              <SoundIcon /> לשמוע שוב
            </button>
          )}
          <button
            type="button"
            className="button primary wide"
            disabled={!chosen || saving}
            onClick={() =>
              work(async () => {
                await chooseVoice(id, chosen!)
                nav.back()
              })
            }
          >
            להשתמש בקול הזה
          </button>
        </>
      }
    >
      <LibraryBar groups={VOICED_GROUPS} group={group} query={query} onGroup={setGroup} onQuery={setQuery} />
      {wanted ? (
        found.length ? (
          section(`נמצאו ${found.length}`, found)
        ) : (
          <section className="group">
            <h2>אין קול מוכן למילה כזאת</h2>
            <p className="note">אפשר להקליט אותה בקול שלכם.</p>
          </section>
        )
      ) : (
        <>
          {close.length > 0 && section('אולי אחת מאלה?', close)}
          {VOICED_GROUPS.find((g) => g.name === group)?.topics.map((t) => section(t.name, cardsOf(t)))}
        </>
      )}
    </PageFrame>
  )
}

const cardsOf = ({ words }: Topic): LibraryCard[] => words.flatMap((word) => VOICED.filter((c) => baseOf(c) === word))

/** The groups of the library, without what nobody says yet. */
const VOICED_GROUPS = GROUPS.map(({ name, topics }) => ({ name, topics: topics.filter((t) => cardsOf(t).length) })).filter((g) => g.topics.length)

/** The voices that are most likely: the card of the drawing, and names that have something in common with this one. */
function closeTo({ word, images, aside }: WordInfo): LibraryCard[] {
  const label = normalizeLabel(word.label)
  const drawn = [...images, ...aside].map((i) => i.libraryId)
  const close = VOICED.filter((c) => drawn.includes(c.id) || (label && (label.includes(normalizeLabel(c.label)) || saysToo(label, c.label))))
  // The shortest say the least that isn't in the name.
  return close.sort((a, b) => a.label.length - b.label.length).slice(0, 12)
}
