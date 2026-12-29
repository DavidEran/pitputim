import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { addPhotoCard, normalizeLabel } from '../db/store'
import type { Category } from '../db/types'
import { cropPhoto, dragCrop, openPhoto, turnPhoto, type Corner, type Crop, type Photo } from '../media/image'
import { CameraIcon, CardsIcon, CheckIcon, RotateIcon } from '../ui/icons'
import { targetSet } from './AddPages'
import { allWords, CATEGORY_NAMES, countWords } from './data'
import type { PageProps } from './nav'
import { Choice, PageFrame, WordPicture } from './parts'

const START: Crop = { x: 0.05, y: 0.05, w: 0.9, h: 0.9 }

/** Photographing the family's own cards, one after another (spec §10.1). */
export function PhotoPage({ data, nav, setId }: PageProps & { setId?: string }) {
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [crop, setCrop] = useState(START)
  const [label, setLabel] = useState('')
  const [category, setCategory] = useState<Category>('noun')
  const [separate, setSeparate] = useState(false)
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState<{ setId?: string; wordIds: string[] }>({ setId, wordIds: [] })

  const twin = useMemo(() => {
    const wanted = normalizeLabel(label)
    return wanted ? allWords(data).find((w) => normalizeLabel(w.word.label) === wanted) : undefined
  }, [data, label])

  const work = (task: () => Promise<void>) => {
    if (busy) return
    setBusy(true)
    nav.attempt(() => task().finally(() => setBusy(false)))
  }

  const pick = (file: File | undefined) => {
    if (!file) return
    work(async () => {
      setPhoto(await openPhoto(file))
      setCrop(START)
    })
  }

  const save = () =>
    work(async () => {
      if (!photo) return
      const { blob } = await cropPhoto(photo, crop)
      const id = await targetSet(data, added.setId)
      const existing = twin && !separate ? twin.word.id : undefined
      const wordId = await addPhotoCard(id, { photo: blob, label, category, existing })
      setAdded({ setId: id, wordIds: [...new Set([...added.wordIds, wordId])] })
      setPhoto(null)
      setLabel('')
      setSeparate(false)
    })

  if (!photo) {
    return (
      <PageFrame
        nav={nav}
        title="צילום כרטיסיות"
        actions={
          <button type="button" className="button" onClick={() => nav.swap({ name: 'library', setId: added.setId })}>
            <CardsIcon /> ציורים מוכנים
          </button>
        }
        footer={
          added.wordIds.length > 0 && (
            <>
              <span className="foot-note">
                {added.wordIds.length === 1 ? 'נוספה' : 'נוספו'} {countWords(added.wordIds.length)}
              </span>
              <button type="button" className="button primary wide" onClick={() => nav.added(added.setId!, added.wordIds)}>
                סיימתי לצלם
              </button>
            </>
          )
        }
      >
        <div className="photo-start">
          <p className="lead">
            {added.wordIds.length ? 'נשמר. אפשר לצלם את הכרטיסייה הבאה.' : 'מניחים את הכרטיסייה על שולחן מואר ומצלמים מלמעלה.'}
          </p>
          <FileButton camera onFile={pick} disabled={busy}>
            <CameraIcon /> {busy ? 'רגע…' : 'לצלם כרטיסייה'}
          </FileButton>
          <FileButton onFile={pick} disabled={busy}>
            לבחור תמונה מהאייפד
          </FileButton>
        </div>
      </PageFrame>
    )
  }

  return (
    <PageFrame
      nav={{ back: () => setPhoto(null) }}
      title="חיתוך ושם"
      footer={
        <button type="button" className="button primary wide" disabled={!label.trim() || busy} onClick={save}>
          <CheckIcon /> שמירת הכרטיסייה
        </button>
      }
    >
      <div className="photo-edit">
        <Cropper photo={photo} crop={crop} onCrop={setCrop} />
        <div className="photo-side">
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
          <label className="field">
            <span>מה כתוב על הכרטיסייה?</span>
            <input
              type="text"
              className="text-field big"
              value={label}
              maxLength={40}
              enterKeyHint="done"
              autoComplete="off"
              onChange={(e) => setLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            />
          </label>
          {twin && (
            <div className="twin">
              <span className="twin-picture">
                <WordPicture info={twin} />
              </span>
              <div>
                <p>המילה הזו כבר קיימת.</p>
                <Choice
                  label="מה לעשות עם התמונה"
                  value={separate}
                  options={[
                    { value: false, text: 'עוד תמונה לאותה מילה' },
                    { value: true, text: 'מילה נפרדת' },
                  ]}
                  onChange={setSeparate}
                />
              </div>
            </div>
          )}
          {(!twin || separate) && (
            <div className="field">
              <span>סוג המילה</span>
              <Choice<Category>
                label="סוג המילה"
                value={category}
                options={(Object.keys(CATEGORY_NAMES) as Category[]).map((value) => ({ value, text: CATEGORY_NAMES[value] }))}
                onChange={setCategory}
              />
            </div>
          )}
        </div>
      </div>
    </PageFrame>
  )
}

/** A button that opens the camera or the photo library. */
function FileButton({
  camera = false,
  disabled,
  onFile,
  children,
}: {
  camera?: boolean
  disabled: boolean
  onFile: (file: File | undefined) => void
  children: React.ReactNode
}) {
  return (
    <label className={`button wide ${camera ? 'primary' : ''} ${disabled ? 'disabled' : ''}`}>
      <input
        type="file"
        accept="image/*"
        {...(camera ? { capture: 'environment' as const } : {})}
        className="file-input"
        disabled={disabled}
        onChange={(e) => {
          onFile(e.target.files?.[0])
          // The same photo can be picked again.
          e.target.value = ''
        }}
      />
      {children}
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
