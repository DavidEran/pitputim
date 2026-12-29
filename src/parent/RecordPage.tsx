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

/** Plays the recording of a word. */
export function PlayButton({ info }: { info: WordInfo }) {
  const clipId = info.word.audioClipId
  const clip = useLive(async () => (clipId ? await db.blobs.get(clipId) : undefined), clipId)
  return (
    <button type="button" className="button play" disabled={!clip} onClick={() => clip && void audio.playClip(clip.data)}>
      <SoundIcon /> {clipId ? 'השמעה' : 'אין הקלטה עדיין'}
    </button>
  )
}

/** Hold to record, and hear it once at once. The button plays it again. */
function WordRecorder({ info, nav }: { info: WordInfo; nav: Nav }) {
  const shown = useRef(true)
  useEffect(() => {
    shown.current = true
    return () => {
      shown.current = false
    }
  }, [])

  function save(recorded: Blob) {
    if (shown.current) void audio.playClip(recorded)
    nav.attempt(() => setRecording(info.word.id, recorded))
  }

  return (
    <div className="word-recorder">
      <RecordButton onRecorded={save} />
      <PlayButton info={info} />
    </div>
  )
}

/** Records words one after another. Any word can be skipped. */
export function RecordPage({ data, nav, wordIds, then }: PageProps & { wordIds: string[]; then?: 'back' }) {
  const [index, setIndex] = useState(0)
  const words = wordsById(data, wordIds)
  const info = words[index]
  if (!info) return null
  const last = index === words.length - 1
  const recorded = info.word.audioClipId !== undefined
  const leave = () => (then === 'back' ? nav.back() : nav.swap({ name: 'ready' }))
  const next = () => {
    audio.stop()
    if (last) leave()
    else setIndex(index + 1)
  }

  return (
    <PageFrame
      nav={index ? { back: () => setIndex(index - 1) } : nav}
      title={words.length > 1 ? `הקלטת מילים · ${index + 1} מתוך ${words.length}` : 'הקלטת המילה'}
      footer={
        <>
          {!(last && recorded) && (
            <button type="button" className="button" onClick={leave}>
              אקליט אחר כך
            </button>
          )}
          <button type="button" className={`button wide ${recorded ? 'primary' : ''}`} onClick={next}>
            {last ? 'סיום' : recorded ? 'המילה הבאה' : 'דילוג'}
          </button>
        </>
      }
    >
      <div className="record-page" key={info.word.id}>
        <div className="record-word">
          <div className="record-picture">
            <WordPicture info={info} />
          </div>
          <TextField
            label="המילה"
            className="big"
            value={info.word.label}
            onSave={(label) => nav.attempt(() => updateWord(info.word.id, { label }))}
          />
        </div>
        <WordRecorder info={info} nav={nav} />
      </div>
    </PageFrame>
  )
}
