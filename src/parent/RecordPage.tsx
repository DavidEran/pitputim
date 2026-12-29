import { useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { db } from '../db/db'
import { setRecording, updateWord } from '../db/store'
import type { WordInfo } from '../engine/snapshot'
import { SoundIcon } from '../ui/icons'
import { useLive, wordsById } from './data'
import type { Nav, PageProps } from './nav'
import { PageFrame, TextField, WordPicture } from './parts'
import { RecordButton } from './RecordButton'

/** The recording of a word: hold to record, hear it at once, and record again if needed. */
export function WordRecorder({ info, nav }: { info: WordInfo; nav: Nav }) {
  const { word } = info
  const clipId = word.audioClipId
  const clip = useLive(async () => (clipId ? await db.blobs.get(clipId) : undefined), clipId)

  const shown = useRef(true)
  useEffect(() => {
    shown.current = true
    return () => {
      shown.current = false
    }
  }, [])

  function save(recorded: Blob) {
    if (shown.current) void audio.playClip(recorded)
    nav.attempt(() => setRecording(word.id, recorded))
  }

  return (
    <div className="word-recorder">
      <RecordButton onRecorded={save} />
      <button type="button" className="button" disabled={!clip} onClick={() => clip && void audio.playClip(clip.data)}>
        <SoundIcon /> {clip ? 'השמעה' : 'אין הקלטה עדיין'}
      </button>
    </div>
  )
}

/** Records words one after another. Any word can be skipped. */
export function RecordPage({ data, nav, wordIds }: PageProps & { wordIds: string[] }) {
  const [index, setIndex] = useState(0)
  const words = wordsById(data, wordIds)
  const info = words[index]
  if (!info) return null
  const last = index === words.length - 1
  const recorded = info.word.audioClipId !== undefined
  const next = () => {
    audio.stop()
    if (last) nav.swap({ name: 'ready' })
    else setIndex(index + 1)
  }

  return (
    <PageFrame
      nav={index ? { back: () => setIndex(index - 1) } : nav}
      title={words.length > 1 ? `הקלטת מילים · ${index + 1} מתוך ${words.length}` : 'הקלטת המילה'}
      footer={
        <>
          <button type="button" className="button" onClick={() => nav.swap({ name: 'ready' })}>
            אקליט אחר כך
          </button>
          <button type="button" className={`button wide ${recorded ? 'primary' : ''}`} onClick={next}>
            {last ? 'סיום' : recorded ? 'המילה הבאה' : 'דילוג'}
          </button>
        </>
      }
    >
      <div className="record-page" key={info.word.id}>
        <div className="record-picture">
          <WordPicture info={info} />
        </div>
        <div className="record-side">
          <TextField
            label="המילה"
            className="big"
            value={info.word.label}
            onSave={(label) => nav.attempt(() => updateWord(info.word.id, { label }))}
          />
          <WordRecorder info={info} nav={nav} />
          <p className="note">
            מקליטים את המילה כמו שהייתם רוצים לשמוע אותה, גם אם על הכרטיסייה כתוב אחרת. בפעלים כדאי להקליט את התשובה
            ל"מה עושים פה?".
          </p>
        </div>
      </div>
    </PageFrame>
  )
}
