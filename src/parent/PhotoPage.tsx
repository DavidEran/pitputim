import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { db } from '../db/db'
import { addPhotos, cutPhoto, turnedPhoto, uncutPhoto, type NewPhoto } from '../db/store'
import type { WordImage } from '../db/types'
import type { WordInfo } from '../engine/snapshot'
import { useImageUrl } from '../game/media'
import { BLURRY, cardPhoto } from '../media/card'
import { cropPhoto, dragCrop, keptPhoto, openPhoto, turnPhoto, WHOLE, type Corner, type Crop, type Photo } from '../media/image'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { CameraIcon, CheckIcon, PencilIcon, PhotoIcon, PhotosIcon, RotateIcon } from '../ui/icons'
import { targetSet } from './AddPages'
import { labelOf, wordsById } from './data'
import { useWork, type Nav, type PageProps, type Target } from './nav'
import { PageFrame } from './parts'

/** The frame around a photo that was not cut yet. */
const START: Crop = { x: 0.05, y: 0.05, w: 0.9, h: 0.9 }

/** "3 תמונות", "תמונה אחת". */
export const countPhotos = (n: number) => (n === 1 ? 'תמונה אחת' : `${n} תמונות`)

/**
 * The family's own pictures, one at a time or many at once (spec §10.1). The card is
 * found, straightened and cut out of each photo. They are stored right away, and the
 * parent checks the result, and names and records them now or later.
 */
export function PhotoPage({ data, nav, target, wordIds = [] }: PageProps & { target: Target; wordIds?: string[] }) {
  /** One photo without a clear card, that is cut by hand. */
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [busy, work] = useWork(nav)
  const [progress, setProgress] = useState('')
  const [failed, setFailed] = useState(0)
  const words = wordsById(data, wordIds)
  const here = useRef(true)
  useEffect(() => {
    here.current = true
    return () => {
      here.current = false
    }
  }, [])

  interface Added {
    setId?: string
    wordIds: string[]
  }
  async function store(photo: NewPhoto, into: Added): Promise<Added> {
    const setId = await targetSet(data, { ...target, setId: into.setId })
    const next = { setId, wordIds: [...into.wordIds, ...(await addPhotos(setId, [photo]))] }
    // The parent may have gone to another page meanwhile.
    if (here.current) nav.swap({ name: 'photo', ...next })
    return next
  }

  const pick = (files: File[]) => {
    if (!files.length) return
    setFailed(0)
    work(async () => {
      let into: Added = { setId: target.setId, wordIds }
      try {
        // One at a time: many open photos are too much for the iPad's memory.
        for (const [i, file] of files.entries()) {
          setProgress(files.length === 1 ? 'מחפש את הכרטיסייה…' : `חותך ושומר ${i + 1} מתוך ${files.length}…`)
          try {
            const { photo, original } = await cardPhoto(file)
            if (!original && files.length === 1) return setPhoto(await openPhoto(file))
            into = await store({ photo: photo.blob, original: original?.blob }, into)
          } catch (e) {
            recordError(browserStore(), 'photo', describeError(e))
            setFailed((n) => n + 1)
          }
        }
      } finally {
        setProgress('')
      }
    })
  }

  if (photo) {
    return (
      <CropFrame
        photo={photo}
        about="לא מצאנו לבד איפה הכרטיסייה, אז מסמנים אותה ביד: גוררים את הפינות."
        busy={busy}
        work={work}
        onBack={() => setPhoto(null)}
        onSave={async (cut) => {
          await store({ photo: cut, original: (await keptPhoto(photo.blob)).blob }, { setId: target.setId, wordIds })
          setPhoto(null)
        }}
      />
    )
  }

  const some = words.length > 0
  return (
    <PageFrame
      nav={nav}
      title="תמונות משלכם"
      actions={
        !some && (
          <button type="button" className="button" onClick={() => nav.swap({ ...target, name: 'library' })}>
            <PencilIcon /> ציורים מוכנים
          </button>
        )
      }
      footer={
        some && (
          <>
            <button type="button" className="button wide" disabled={busy} onClick={() => nav.added(target.setId!, wordIds, 'later')}>
              אחר כך
            </button>
            <button type="button" className="button primary wide" disabled={busy} onClick={() => nav.added(target.setId!, wordIds, 'record')}>
              לכתוב שמות ולהקליט
            </button>
          </>
        )
      }
    >
      <div className={`photo-ways ${some ? 'small' : ''}`}>
        <FileButton camera onFiles={pick} disabled={busy} icon={<CameraIcon />} title={some ? 'לצלם עוד אחת' : 'לצלם עכשיו'}>
          עם המצלמה, אחת אחרי השנייה
        </FileButton>
        <FileButton onFiles={pick} disabled={busy} icon={<PhotoIcon />} title="להעלות תמונה אחת">
          בוחרים תמונה מהמכשיר
        </FileButton>
        <FileButton multiple onFiles={pick} disabled={busy} icon={<PhotosIcon />} title="להעלות כמה יחד">
          מסמנים כמה תמונות, וכולן נשמרות
        </FileButton>
      </div>
      {progress && (
        <p className="lead" role="status">
          {progress}
        </p>
      )}
      {failed > 0 && (
        <p className="problem">
          {countPhotos(failed)} {failed === 1 ? 'לא נפתחה' : 'לא נפתחו'}, ולא {failed === 1 ? 'נשמרה' : 'נשמרו'}.
        </p>
      )}
      {some ? (
        <>
          <p className="lead">
            <b>{countPhotos(words.length)} {words.length === 1 ? 'נשמרה' : 'נשמרו'}.</b> הכרטיסייה לא ישרה? מסובבים. לא נחתכה טוב? מקישים על
            התמונה.
          </p>
          <div className="tiles photo-cards">
            {words.map((w) => (
              <PhotoCard key={w.word.id} info={w} nav={nav} />
            ))}
          </div>
          <p className="notice">
            <b>לכל כרטיסייה צריך שם כתוב.</b> עד אז היא מחכה בסט, ולא מופיעה במשחקים.
          </p>
        </>
      ) : (
        <p className="note">
          האפליקציה מוצאת את הכרטיסייה, מיישרת אותה וחותכת את השולחן מסביב. הכי טוב: כרטיסייה אחת בכל צילום, מלמעלה ומקרוב, על שולחן מואר
          בצבע אחר. אחר כך כותבים לכל כרטיסייה שם, וזה חובה.
        </p>
      )}
    </PageFrame>
  )
}

/** A photo that was just added: a tap opens it for cropping by hand, and a big button turns it. */
function PhotoCard({ info, nav }: { info: WordInfo; nav: Nav }) {
  const image = info.images.at(-1)!
  const url = useImageUrl(image)
  const [busy, work] = useWork(nav)
  const [side, setSide] = useState(BLURRY)
  const problem = !image.originalBlobId ? 'לא נחתכה' : side < BLURRY ? 'יצאה קטנה, כדאי לצלם מקרוב' : ''
  return (
    <div className="tile photo-card">
      <button type="button" aria-label={`חיתוך: ${labelOf(info)}`} onClick={() => nav.open({ name: 'crop', imageId: image.id })}>
        <span className="tile-picture">
          {url && (
            <img
              className="picture"
              src={url}
              alt=""
              draggable={false}
              onLoad={(e) => setSide(Math.max(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight))}
            />
          )}
        </span>
        {problem && <span className="badge warn">{problem}</span>}
      </button>
      <button type="button" className="button wide" disabled={busy} onClick={() => work(() => turnStored(image))}>
        <RotateIcon /> סיבוב
      </button>
    </div>
  )
}

async function turnStored(image: WordImage): Promise<void> {
  const stored = await db.blobs.get(image.blobId!)
  if (stored) await turnedPhoto(image.id, (await turnPhoto(stored.data)).blob)
}

/** Cropping and turning a photo that is already stored. */
export function CropPage({ data, nav, imageId }: PageProps & { imageId: string }) {
  /** Whether the whole photo is open, or the picture as it is now. */
  const [whole, setWhole] = useState(false)
  const [photo, setPhoto] = useState<{ photo: Photo; whole: boolean } | null>(null)
  const [busy, work] = useWork(nav)
  const image = [...data.snapshot.info.values()].flatMap((w) => w.images).find((i) => i.id === imageId)
  const blobId = whole ? image?.originalBlobId : image?.blobId
  const { attempt } = nav

  useEffect(() => {
    if (!blobId) return
    let live = true
    attempt(async () => {
      const stored = await db.blobs.get(blobId)
      const opened = stored && (await openPhoto(stored.data))
      if (live && opened) setPhoto({ photo: opened, whole })
    })
    return () => {
      live = false
    }
  }, [blobId, whole, attempt])

  if (!photo || !image) return <PageFrame nav={nav} title="חיתוך וסיבוב">{null}</PageFrame>
  return (
    <CropFrame
      key={String(photo.whole)}
      photo={photo.photo}
      start={image.originalBlobId ? WHOLE : START}
      actions={
        image.originalBlobId &&
        !whole && (
          <button type="button" className="button" disabled={busy} onClick={() => setWhole(true)}>
            <PhotoIcon /> לחזור לתמונה המלאה
          </button>
        )
      }
      about={photo.whole && 'זו התמונה כמו שצולמה. אפשר לשמור אותה כך, או לגרור את הפינות ולחתוך מחדש.'}
      busy={busy}
      work={work}
      onBack={nav.back}
      onSave={async (blob, { turned, cut }) => {
        if (cut || (turned && photo.whole)) await cutPhoto(imageId, blob)
        else if (turned) await turnedPhoto(imageId, blob)
        else if (photo.whole) await uncutPhoto(imageId)
        nav.back()
      }}
    />
  )
}

/** The page where a photo is turned and cropped. */
export function CropFrame({
  photo: first,
  start = START,
  about,
  actions,
  busy,
  work,
  onBack,
  onSave,
}: {
  photo: Photo
  start?: Crop
  about?: ReactNode
  actions?: ReactNode
  busy: boolean
  work: (task: () => Promise<void>) => void
  onBack: () => void
  /** With what the parent did to the photo. */
  onSave: (photo: Blob, done: { turned: boolean; cut: boolean }) => Promise<void>
}) {
  const [photo, setPhoto] = useState(first)
  const [turns, setTurns] = useState(0)
  const [crop, setCrop] = useState(start)
  const cut = crop.w < 0.995 || crop.h < 0.995
  return (
    <PageFrame
      nav={{ back: onBack }}
      title="חיתוך וסיבוב"
      about={about}
      actions={actions}
      footer={
        <>
          <button
            type="button"
            className="button wide"
            disabled={busy}
            onClick={() =>
              work(async () => {
                setPhoto(await turnPhoto(photo.blob))
                setTurns(turns + 1)
                setCrop(start)
              })
            }
          >
            <RotateIcon /> סיבוב
          </button>
          <button
            type="button"
            className="button primary wide"
            disabled={busy}
            onClick={() => work(async () => onSave((await cropPhoto(photo, crop)).blob, { turned: turns % 4 > 0, cut }))}
          >
            <CheckIcon /> שמירה
          </button>
        </>
      }
    >
      <Cropper photo={photo} crop={crop} onCrop={setCrop} />
    </PageFrame>
  )
}

/** The address of a photo that isn't stored yet. */
export function useBlobUrl(blob: Blob): string {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const next = URL.createObjectURL(blob)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [blob])
  return url
}

/** A big button that opens the camera or the photo library. */
export function FileButton({
  camera = false,
  multiple = false,
  disabled,
  icon,
  title,
  onFiles,
  children,
}: {
  camera?: boolean
  multiple?: boolean
  disabled: boolean
  icon: ReactNode
  title: string
  onFiles: (files: File[]) => void
  children: ReactNode
}) {
  return (
    <label className={`photo-way ${camera ? 'camera' : ''} ${disabled ? 'disabled' : ''}`}>
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        {...(camera ? { capture: 'environment' as const } : {})}
        className="file-input"
        disabled={disabled}
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])])
          // The same photo can be picked again.
          e.target.value = ''
        }}
      />
      {icon}
      <b>{title}</b>
      <small>{children}</small>
    </label>
  )
}

const CORNERS: Corner[] = ['nw', 'ne', 'sw', 'se']

/** The photo with a frame around the part to keep. Its corners and its middle can be dragged. */
function Cropper({ photo, crop, onCrop }: { photo: Photo; crop: Crop; onCrop: (crop: Crop) => void }) {
  const url = useBlobUrl(photo.blob)
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ part: Corner | 'all'; pointer: number; x: number; y: number; from: Crop } | null>(null)

  const start = (part: Corner | 'all') => (e: PointerEvent) => {
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { part, pointer: e.pointerId, x: e.clientX, y: e.clientY, from: crop }
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    const size = box.current
    if (!d || !size || d.pointer !== e.pointerId) return
    onCrop(dragCrop(d.from, d.part, (e.clientX - d.x) / size.clientWidth, (e.clientY - d.y) / size.clientHeight))
  }
  const handlers = (part: Corner | 'all') => ({
    onPointerDown: start(part),
    onPointerMove: move,
    onPointerUp: () => {
      drag.current = null
    },
    onPointerCancel: () => {
      drag.current = null
    },
  })

  const share = (n: number) => `${n * 100}%`
  return (
    <div className="cropper-area">
      <div className="cropper" ref={box} style={{ aspectRatio: `${photo.width} / ${photo.height}`, ['--aspect' as string]: photo.width / photo.height }}>
        {url && <img src={url} alt="" draggable={false} />}
        <div className="crop-shade">
          <div style={{ left: share(crop.x), top: share(crop.y), width: share(crop.w), height: share(crop.h) }} />
        </div>
        <div
          className="crop-frame"
          style={{ left: share(crop.x), top: share(crop.y), width: share(crop.w), height: share(crop.h) }}
          {...handlers('all')}
        >
          {CORNERS.map((corner) => (
            <span key={corner} className={`crop-corner ${corner}`} {...handlers(corner)} />
          ))}
        </div>
      </div>
    </div>
  )
}
