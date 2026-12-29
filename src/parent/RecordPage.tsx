import { useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { db } from '../db/db'
import { joinWord, setRecording, updateWord } from '../db/store'
import type { Category } from '../db/types'
import { sameLabel } from '../engine/label'
import type { WordInfo } from '../engine/snapshot'
import { CropIcon, SoundIcon } from '../ui/icons'
import { allWords, CATEGORY_NAMES, FORM_NAMES, useLive, wordsById } from './data'
import type { Nav, PageProps } from './nav'
import { Choice, PageFrame, TextField, WordPicture } from './parts'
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

/** Records words one after another, and names photos that have no name yet. Any word can be skipped. */
export function RecordPage({
  data,
  nav,
  wordIds,
  then,
  at = 0,
}: PageProps & { wordIds: string[]; then?: 'back'; at?: number }) {
  const [index, setIndex] = useState(at)
  const words = wordsById(data, wordIds)
  const info = words[index]
  if (!info) return null
  const last = index === words.length - 1
  const { word, images } = info
  const photo = images.at(-1)?.source === 'photo' ? images.at(-1) : undefined
  // Only a photo that wasn't played yet can become another picture of a word that is already there.
  const twins =
    photo && images.length === 1 && !info.trials.length
      ? allWords(data).filter((w) => w.word.id !== word.id && sameLabel(w.word, word))
      : []
  const recorded = info.word.audioClipId !== undefined
  const leave = () => (then === 'back' ? nav.back() : nav.swap({ name: 'ready' }))
  const crop = (imageId: string) => {
    // Coming back from there starts this page again, at the same word.
    nav.swap({ name: 'record', wordIds: words.map((w) => w.word.id), then, at: index })
    nav.open({ name: 'crop', imageId })
  }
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
      <div className={`record-page ${photo ? 'photo' : ''}`} key={word.id}>
        <div className="record-word">
          <div className="record-picture">
            <WordPicture info={info} />
            {photo && (
              <button type="button" className="button crop-button" onClick={() => crop(photo.id)}>
                <CropIcon /> חיתוך
              </button>
            )}
          </div>
          <TextField
            label="המילה"
            className="big"
            placeholder="מה המילה?"
            value={word.label}
            onSave={(label) => nav.attempt(() => updateWord(word.id, { label }))}
          />
          {twins.length > 0 && (
            <div className="twin">
              <p>המילה הזו כבר קיימת.</p>
              {twins.map(({ word: twin }) => (
                <button
                  key={twin.id}
                  type="button"
                  className="button"
                  onClick={() =>
                    nav.attempt(async () => {
                      await joinWord(word.id, twin.id)
                      if (last) leave()
                    })
                  }
                >
                  {/* "He drinks" and "she drinks" are spelled alike. */}
                  לצרף אליה את התמונה{twins.length > 1 && twin.form && ` (${FORM_NAMES[twin.form]})`}
                </button>
              ))}
            </div>
          )}
          {photo && !twins.length && (
            <Choice<Category>
              label="סוג המילה"
              value={word.category}
              options={(Object.keys(CATEGORY_NAMES) as Category[]).map((value) => ({ value, text: CATEGORY_NAMES[value] }))}
              onChange={(category) => nav.attempt(() => updateWord(word.id, { category }))}
            />
          )}
        </div>
        <WordRecorder info={info} nav={nav} />
      </div>
    </PageFrame>
  )
}
