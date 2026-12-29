import { useEffect, useState } from 'react'
import { db } from '../db/db'
import { cutPhoto } from '../db/store'
import type { WordImage } from '../db/types'
import type { WordInfo } from '../engine/snapshot'
import { BLURRY, cardPhoto } from '../media/card'
import { openPhoto, turnPhoto, type Photo } from '../media/image'
import { CheckIcon, RotateIcon } from '../ui/icons'
import { Picture } from '../ui/Picture'
import { labelOf, uncutPhotos, wordsOfSet } from './data'
import { useWork, type PageProps } from './nav'
import { PageFrame, Switch } from './parts'
import { countPhotos, CropFrame, useBlobUrl } from './PhotoPage'

interface Found {
  info: WordInfo
  image: WordImage
  /** The card that was found in the photo. */
  card: Photo
  replace: boolean
}

/**
 * Cuts the photos of a set that were added with the table around them (spec §10.1). Nothing
 * changes before the parent has seen each one, before and after.
 */
export function CutPage({ data, nav, setId }: PageProps & { setId: string }) {
  const set = data.sets.find((s) => s.id === setId)
  const [photos] = useState(() => (set ? uncutPhotos(wordsOfSet(data, set)) : []))
  const [checked, setChecked] = useState(0)
  const [found, setFound] = useState<Found[]>([])
  const [missed, setMissed] = useState<typeof photos>([])
  /** A photo that is cut by hand. */
  const [open, setOpen] = useState<{ image: WordImage; photo: Photo } | null>(null)
  const [busy, work] = useWork(nav)
  const { attempt } = nav

  useEffect(() => {
    let live = true
    setChecked(0)
    setFound([])
    setMissed([])
    attempt(async () => {
      for (const { info, image } of photos) {
        const stored = await db.blobs.get(image.blobId!)
        const result = stored && (await cardPhoto(stored.data).catch(() => undefined))
        if (!live) return
        if (result?.original) {
          const card = result.photo
          // A small card would be blurry, so it stays unless the parent wants it.
          const item = { info, image, card, replace: Math.max(card.width, card.height) >= BLURRY }
          setFound((all) => [...all, item])
        } else setMissed((all) => [...all, { info, image }])
        setChecked((n) => n + 1)
      }
    })
    return () => {
      live = false
    }
  }, [photos, attempt])

  const change = (image: WordImage, to: Partial<Found>) => setFound((all) => all.map((f) => (f.image === image ? { ...f, ...to } : f)))
  const chosen = found.filter((f) => f.replace)
  const ready = checked === photos.length

  if (open) {
    return (
      <CropFrame
        photo={open.photo}
        busy={busy}
        work={work}
        onBack={() => setOpen(null)}
        onSave={async (blob) => {
          await cutPhoto(open.image.id, blob)
          setMissed((all) => all.filter((m) => m.image !== open.image))
          setOpen(null)
        }}
      />
    )
  }

  return (
    <PageFrame
      nav={nav}
      title="לחתוך תמונות קיימות"
      about="שום תמונה לא מוחלפת לפני האישור שלכם. התמונה המלאה נשמרת, ואפשר לחזור אליה."
      footer={
        ready &&
        found.length > 0 && (
          <button
            type="button"
            className="button primary wide"
            disabled={busy || !chosen.length}
            onClick={() =>
              work(async () => {
                for (const { image, card } of chosen) await cutPhoto(image.id, card.blob)
                nav.back()
              })
            }
          >
            <CheckIcon /> {chosen.length ? `להחליף ${countPhotos(chosen.length)}` : 'לא נבחרו תמונות'}
          </button>
        )
      }
    >
      {!ready && (
        <p className="lead" role="status">
          בודק {checked + 1} מתוך {photos.length}…
        </p>
      )}
      {found.length > 0 && (
        <div className="cuts">
          {found.map((f) => (
            <CutCard
              key={f.image.id}
              {...f}
              busy={busy}
              onReplace={(replace) => change(f.image, { replace })}
              onTurn={() => work(async () => change(f.image, { card: await turnPhoto(f.card.blob) }))}
            />
          ))}
        </div>
      )}
      {missed.length > 0 && (
        <section className="panel">
          <h2>לא נמצאה כרטיסייה ({missed.length})</h2>
          <p className="note">אולי כבר נחתכו, או שזו לא תמונה של כרטיסייה. הקשה פותחת חיתוך ביד.</p>
          <div className="tiles">
            {missed.map(({ info, image }) => (
              <button
                key={image.id}
                type="button"
                className="tile"
                disabled={busy || !ready}
                onClick={() =>
                  work(async () => {
                    const stored = await db.blobs.get(image.blobId!)
                    if (stored) setOpen({ image, photo: await openPhoto(stored.data) })
                  })
                }
              >
                <span className="tile-picture">
                  <Picture image={image} />
                </span>
                <span className="tile-label">{labelOf(info)}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {ready && !found.length && !missed.length && <p className="empty-note">אין כאן עוד תמונות לחתוך.</p>}
    </PageFrame>
  )
}

/** One photo before and after. */
function CutCard({
  info,
  image,
  card,
  replace,
  busy,
  onReplace,
  onTurn,
}: Found & { busy: boolean; onReplace: (on: boolean) => void; onTurn: () => void }) {
  const url = useBlobUrl(card.blob)
  const small = Math.max(card.width, card.height) < BLURRY
  return (
    <section className={`panel cut-card ${replace ? '' : 'off'}`}>
      <div className="cut-pictures">
        <figure>
          <Picture image={image} />
          <figcaption>עכשיו</figcaption>
        </figure>
        <figure className="after">
          {url && <img className="picture" src={url} alt="" draggable={false} />}
          <figcaption>אחרי</figcaption>
        </figure>
      </div>
      <b>{labelOf(info)}</b>
      {small && <p className="note">הכרטיסייה קטנה בתמונה ותצא מטושטשת. עדיף לצלם אותה שוב מקרוב.</p>}
      <div className="toolbar">
        <Switch label={`להחליף: ${labelOf(info)}`} on={replace} texts={['להחליף', 'להשאיר כמו שהיא']} onChange={onReplace} />
        <button type="button" className="button" disabled={busy} onClick={onTurn}>
          <RotateIcon /> סיבוב
        </button>
      </div>
    </section>
  )
}
