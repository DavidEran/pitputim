import { useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { db } from '../db/db'
import { joinWord, setRecording, updateWord } from '../db/store'
import type { Category } from '../db/types'
import { sameLabel } from '../engine/label'
import type { WordInfo } from '../engine/snapshot'
import { isSentence } from '../engine/shown'
import { thing } from '../ui/ask'
import { CropIcon, SoundIcon } from '../ui/icons'
import { allWords, CATEGORY_NAMES, FORM_NAMES, useLive, wordsById } from './data'
import type { Nav, PageProps } from './nav'
import { Choice, PageFrame, SENTENCE_LENGTH, TextField, WordPicture } from './parts'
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

/** Instead of the recorder, until the card has a name (spec §10.1). */
function NameFirst({ info }: { info: WordInfo }) {
  if (isSentence(info.word)) {
    return (
      <div className="name-first">
        <h2>קודם כותבים משפט</h2>
        <p>
          <b>משפט קצר וברור,</b> של 3 עד 6 מילים: "אבא דוחף אותי בנדנדה". אחריו מקליטים.
        </p>
        <p>
          <b>לא נוח להקליד?</b> אפשר להכתיב: מקישים על השדה, ואז על המיקרופון שבמקלדת של האייפד.
        </p>
        {info.word.audioClipId && <PlayButton info={info} />}
      </div>
    )
  }
  return (
    <div className="name-first">
      <h2>קודם כותבים את השם</h2>
      <p>
        השם הוא חובה. לפיו המשחקים יודעים מה מתאים לתמונה, ולא אומרים "טעות" על תשובה נכונה. אחריו מקליטים.
      </p>
      <p>
        <b>כותבים את מה שרואים:</b> "לובש מעיל", ולא רק "לובש".
      </p>
      <p>
        <b>לא נוח להקליד?</b> אפשר להכתיב: מקישים על השדה, ואז על המיקרופון שבמקלדת של האייפד.
      </p>
      {info.word.audioClipId && <PlayButton info={info} />}
    </div>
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
      <RecordButton sentence={isSentence(info.word)} onRecorded={save} />
      <PlayButton info={info} />
    </div>
  )
}

/** Names photos that have no name yet, and records words one after another. Any word can be skipped. */
export function RecordPage({
  data,
  nav,
  wordIds,
  then,
  at = 0,
}: PageProps & { wordIds: string[]; then?: 'back'; at?: number }) {
  const [index, setIndex] = useState(at)
  /** A name that is being written. The field saves it only when it is left, and a tap on a button doesn't always leave it. */
  const [written, setWritten] = useState({ wordId: '', name: '' })
  const words = wordsById(data, wordIds)
  const [nameless] = useState(() => words.some((w) => !w.word.label))
  const info = words[index]
  if (!info) return null
  const last = index === words.length - 1
  const { word, images } = info
  const photo = images.at(-1)?.source === 'photo' ? images.at(-1) : undefined
  // Only a photo that wasn't played yet can become another picture of a word that is already there.
  const twins =
    photo && !info.inStory && images.length === 1 && !info.trials.length
      ? allWords(data).filter((w) => w.word.id !== word.id && sameLabel(w.word, word))
      : []
  const recorded = info.word.audioClipId !== undefined
  const name = written.wordId === word.id ? written.name.trim() : ''
  const named = word.label !== '' || name !== ''
  const keepName = () => {
    if (name && name !== word.label) nav.attempt(() => updateWord(word.id, { label: name }))
  }
  const leave = () => {
    keepName()
    if (then === 'back') nav.back()
    else nav.swap({ name: 'ready' })
  }
  const crop = (imageId: string) => {
    keepName()
    // Coming back from there starts this page again, at the same word.
    nav.swap({ name: 'record', wordIds: words.map((w) => w.word.id), then, at: index })
    nav.open({ name: 'crop', imageId })
  }
  const go = (to: number) => {
    keepName()
    setIndex(to)
  }
  const next = () => {
    audio.stop()
    if (last) leave()
    else go(index + 1)
  }

  return (
    <PageFrame
      nav={index ? { back: () => go(index - 1) } : nav}
      title={
        words.length > 1
          ? `${info.inStory ? 'הקלטת הסיפור' : nameless ? 'שמות והקלטות' : 'הקלטות'} · ${index + 1} מתוך ${words.length}`
          : nameless
            ? 'שם והקלטה'
            : `הקלטת ${thing(word)}`
      }
      footer={
        <>
          {!(last && recorded) && (
            <button type="button" className="button" onClick={leave}>
              {named ? 'אקליט אחר כך' : 'אשלים אחר כך'}
            </button>
          )}
          <button type="button" className={`button wide ${recorded ? 'primary' : ''}`} onClick={next}>
            {last ? 'סיום' : recorded ? 'לבאה' : 'דילוג'}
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
            // The field is another one when the word turns out to be a sentence.
            key={word.category}
            label={thing(word)}
            className="big"
            {...(isSentence(word) && { lines: 2, max: SENTENCE_LENGTH })}
            placeholder={isSentence(word) ? 'מה קורה בתמונה?' : 'מה המילה?'}
            value={word.label}
            onSave={(label) => nav.attempt(() => updateWord(word.id, { label }))}
            onDraft={(text) => setWritten({ wordId: word.id, name: text })}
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
          {photo && !info.inStory && !twins.length && (
            <Choice<Category>
              label="סוג המילה"
              value={word.category}
              options={(Object.keys(CATEGORY_NAMES) as Category[]).map((value) => ({ value, text: CATEGORY_NAMES[value] }))}
              onChange={(category) => {
                keepName()
                nav.attempt(() => updateWord(word.id, { category }))
              }}
            />
          )}
        </div>
        {named ? (
          <div onPointerDownCapture={keepName}>
            <WordRecorder info={info} nav={nav} />
          </div>
        ) : (
          <NameFirst info={info} />
        )}
      </div>
    </PageFrame>
  )
}
