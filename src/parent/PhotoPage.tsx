import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { db } from '../db/db'
import { addPhotos, replacePhoto } from '../db/store'
import { cropPhoto, dragCrop, openPhoto, turnPhoto, wholePhoto, type Corner, type Crop, type Photo } from '../media/image'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { CameraIcon, CheckIcon, PencilIcon, PhotoIcon, PhotosIcon, RotateIcon } from '../ui/icons'
import { targetSet } from './AddPages'
import { wordsById } from './data'
import { useWork, type PageProps, type Target } from './nav'
import { PageFrame, WordTile } from './parts'

const START: Crop = { x: 0.05, y: 0.05, w: 0.9, h: 0.9 }

/** "3 תמונות", "תמונה אחת". */
const countPhotos = (n: number) => (n === 1 ? 'תמונה אחת' : `${n} תמונות`)

/**
 * The family's own pictures, one at a time or many at once (spec §10.1). They are
 * stored right away, and the parent names and records them now or later.
 */
export function PhotoPage({ data, nav, target }: PageProps & { target: Target }) {
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [busy, work] = useWork(nav)
  const [progress, setProgress] = useState('')
  const [failed, setFailed] = useState(0)
  const [added, setAdded] = useState<{ setId?: string; wordIds: string[] }>({ setId: target.setId, wordIds: [] })
  const words = wordsById(data, added.wordIds)

  async function store(photos: Blob[], into: typeof added): Promise<typeof added> {
    const id = await targetSet(data, { ...target, setId: into.setId })
    const next = { setId: id, wordIds: [...into.wordIds, ...(await addPhotos(id, photos))] }
    setAdded(next)
    return next
  }

  const pick = (files: File[]) => {
    if (!files.length) return
    setFailed(0)
    work(async () => {
      if (files.length === 1) return setPhoto(await openPhoto(files[0]))
      // One at a time: many open photos are too much for the iPad's memory.
      let into = added
      try {
        for (const [i, file] of files.entries()) {
          setProgress(`שומר ${i + 1} מתוך ${files.length}…`)
          try {
            into = await store([(await wholePhoto(file)).blob], into)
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
        busy={busy}
        work={work}
        onBack={() => setPhoto(null)}
        onSave={async (blob) => {
          await store([blob], added)
          setPhoto(null)
        }}
      />
    )
  }

  const some = added.wordIds.length > 0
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
            <button type="button" className="button wide" disabled={busy} onClick={() => nav.added(added.setId!, added.wordIds, 'later')}>
              אחר כך
            </button>
            <button type="button" className="button primary wide" disabled={busy} onClick={() => nav.added(added.setId!, added.wordIds, 'record')}>
              לכתוב ולהקליט עכשיו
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
          בוחרים תמונה מהאייפד וחותכים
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
            <b>{countPhotos(words.length)} {words.length === 1 ? 'נשמרה' : 'נשמרו'}.</b> לכתוב מה בתמונות ולהקליט, עכשיו או אחר כך?
          </p>
          <div className="tiles">
            {words.map((w) => (
              <WordTile key={w.word.id} info={w} onClick={() => nav.open({ name: 'word', id: w.word.id })} />
            ))}
          </div>
          <p className="note">כרטיסייה מופיעה במשחקים אחרי שיש לה מילה כתובה או הקלטה. עד אז היא מחכה בסט.</p>
        </>
      ) : (
        <p className="note">מצלמים כרטיסיות על שולחן מואר, מלמעלה. את המילה ואת ההקלטה אפשר להוסיף מייד או אחר כך.</p>
      )}
    </PageFrame>
  )
}

/** Cropping a photo that is already stored. */
export function CropPage({ data, nav, imageId }: PageProps & { imageId: string }) {
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [busy, work] = useWork(nav)
  const blobId = [...data.snapshot.info.values()].flatMap((w) => w.images).find((i) => i.id === imageId)?.blobId
  const { attempt } = nav

  useEffect(() => {
    if (!blobId) return
    let live = true
    attempt(async () => {
      const stored = await db.blobs.get(blobId)
      const opened = stored && (await openPhoto(stored.data))
      if (live && opened) setPhoto(opened)
    })
    return () => {
      live = false
    }
  }, [blobId, attempt])

  if (!photo) return <PageFrame nav={nav} title="חיתוך התמונה">{null}</PageFrame>
  return (
    <CropFrame
      photo={photo}
      busy={busy}
      work={work}
      onBack={nav.back}
      onSave={async (blob) => {
        await replacePhoto(imageId, blob)
        nav.back()
      }}
    />
  )
}

/** The page where a photo is turned and cropped. */
function CropFrame({
  photo: first,
  busy,
  work,
  onBack,
  onSave,
}: {
  photo: Photo
  busy: boolean
  work: (task: () => Promise<void>) => void
  onBack: () => void
  onSave: (photo: Blob) => Promise<void>
}) {
  const [photo, setPhoto] = useState(first)
  const [crop, setCrop] = useState(START)
  return (
    <PageFrame
      nav={{ back: onBack }}
      title="חיתוך התמונה"
      actions={
        <button
          type="button"
          className="button"
          disabled={busy}
          onClick={() =>
            work(async () => {
              setPhoto(await turnPhoto(photo))
              setCrop(START)
            })
          }
        >
          <RotateIcon /> סיבוב
        </button>
      }
      footer={
        <button
          type="button"
          className="button primary wide"
          disabled={busy}
          onClick={() => work(async () => onSave((await cropPhoto(photo, crop)).blob))}
        >
          <CheckIcon /> שמירה
        </button>
      }
    >
      <Cropper photo={photo} crop={crop} onCrop={setCrop} />
    </PageFrame>
  )
}

/** A big button that opens the camera or the photo library. */
function FileButton({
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
  const [url, setUrl] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ part: Corner | 'all'; pointer: number; x: number; y: number; from: Crop } | null>(null)

  useEffect(() => {
    const next = URL.createObjectURL(photo.blob)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [photo])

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
