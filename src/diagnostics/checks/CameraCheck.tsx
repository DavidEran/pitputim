import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { downscaleToJpeg } from '../../media/image'
import { describeError } from '../../platform/errors'
import { useCheck } from '../useDiagnostics'

const kb = (bytes: number) => String(Math.round(bytes / 1024))

/** The size an <img> element shows, after the browser applies EXIF orientation. */
async function shownSize(url: string): Promise<string> {
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return `${img.naturalWidth}×${img.naturalHeight}`
  } catch (err) {
    return `error ${describeError(err)}`
  }
}

/** Check c: a photo from the camera and one from the library both come out upright and small. */
export function CameraCheck() {
  const { result, setFacts } = useCheck('c')
  const [busy, setBusy] = useState(false)
  const [shown, setShown] = useState<{ original: string; jpeg: string } | null>(null)
  const urls = useRef<string[]>([])
  const picks = Object.keys(result.facts).filter((key) => /^pick\d+$/.test(key)).length

  function releaseUrls() {
    urls.current.forEach((url) => URL.revokeObjectURL(url))
    urls.current = []
  }

  useEffect(() => releaseUrls, [])

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget
    const file = input.files?.[0]
    input.value = '' // Picking the same photo again still fires 'change'.
    if (!file) return
    const key = `pick${picks + 1}`
    const described = `${file.type || '(no type)'} ${kb(file.size)} KB`
    setBusy(true)
    setShown(null)
    releaseUrls()
    try {
      const original = URL.createObjectURL(file)
      urls.current.push(original)
      const img = await shownSize(original)
      const out = await downscaleToJpeg(file)
      const jpeg = URL.createObjectURL(out.blob)
      urls.current.push(jpeg)
      setShown({ original, jpeg })
      setFacts({
        [key]: `${described}, img ${img}, decoded ${out.decodedWidth}×${out.decodedHeight} via ${out.path}, jpeg ${out.width}×${out.height} ${kb(out.blob.size)} KB`,
      })
    } catch (err) {
      setFacts({ [key]: `${described}, error ${describeError(err)}` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <label className={`button primary pick-button ${busy ? 'busy' : ''}`}>
        📷 צילום או בחירת תמונה
        <input type="file" accept="image/*" className="visually-hidden" onChange={onPick} disabled={busy} />
      </label>
      {busy && <p className="hint">מעבדים את התמונה…</p>}
      {shown && (
        <div className="photo-compare">
          <figure>
            <img src={shown.original} alt="התמונה המקורית" />
            <figcaption>המקור</figcaption>
          </figure>
          <figure>
            <img src={shown.jpeg} alt="התמונה אחרי הקטנה" />
            <figcaption>אחרי הקטנה</figcaption>
          </figure>
        </div>
      )}
    </>
  )
}
