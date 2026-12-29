import { useState } from 'react'
import { addUse, saveRecap } from '../db/store'
import { wordsPracticedOn } from '../engine/progress'
import { agoText, allWords, wordsById } from './data'
import type { PageProps } from './nav'
import { PageFrame, WordTile } from './parts'

/** The optional daily recap (spec §10.3): which of today's words did the child say? */
export function RecapPage({ data, nav }: PageProps) {
  const { today } = data.snapshot
  const words = wordsPracticedOn(data.snapshot, today)
  const [said, setSaid] = useState(() => data.recaps.find((r) => r.dayKey === today)?.saidWordIds ?? [])
  const girl = data.child.gender === 'girl'
  const title = girl ? 'אילו מילים היא אמרה היום?' : 'אילו מילים הוא אמר היום?'
  if (!words.length) {
    return (
      <PageFrame nav={nav} title={title}>
        <p className="empty-note">עוד לא שיחקתם היום. אחרי משחק יופיעו כאן המילים שתורגלו.</p>
      </PageFrame>
    )
  }
  return (
    <PageFrame
      nav={nav}
      title={title}
      footer={
        <button
          type="button"
          className="button primary wide"
          onClick={() =>
            nav.attempt(async () => {
              await saveRecap(today, said)
              nav.back()
            })
          }
        >
          סיום
        </button>
      }
    >
      <p className="lead">
        מסמנים כל מילה ש{girl ? 'היא אמרה' : 'הוא אמר'}: לבד או אחריכם, ובכל צורה. מספיק שהבנתם מה זה. אפשר גם לדלג על
        הסיכום.
      </p>
      <div className="tiles">
        {words.map((w) => {
          const on = said.includes(w.word.id)
          return (
            <WordTile
              key={w.word.id}
              info={w}
              selected={on}
              onClick={() => setSaid(on ? said.filter((id) => id !== w.word.id) : [...said, w.word.id])}
            />
          )
        })}
      </div>
    </PageFrame>
  )
}

/** "I heard it" (spec §10.4): a word the child used outside the games. */
export function HeardPage({ data, nav }: PageProps) {
  const [picked, setPicked] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const girl = data.child.gender === 'girl'
  const [info] = picked ? wordsById(data, [picked]) : []
  const recent = [...data.uses].sort((a, b) => b.ts - a.ts).slice(0, 5)
  return (
    <PageFrame
      nav={nav}
      title={girl ? 'שמעתי אותה אומרת' : 'שמעתי אותו אומר'}
      footer={
        info && (
          <>
            <b className="picked-word">{info.word.label}</b>
            <input
              type="text"
              className="text-field grow"
              placeholder="איפה או איך? (לא חובה)"
              aria-label="הערה"
              value={note}
              maxLength={120}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              type="button"
              className="button primary"
              disabled={saving}
              onClick={() => {
                setSaving(true)
                nav.attempt(async () => {
                  try {
                    await addUse(info.word.id, note)
                    setPicked(null)
                    setNote('')
                  } finally {
                    setSaving(false)
                  }
                })
              }}
            >
              לרשום
            </button>
          </>
        )
      }
    >
      <p className="lead">איזו מילה {girl ? 'היא אמרה' : 'הוא אמר'} מעצמ{girl ? 'ה' : 'ו'}, לא בזמן משחק?</p>
      {recent.length > 0 && (
        <p className="recent">
          <b>נרשמו לאחרונה:</b>{' '}
          {recent
            .map((u) => {
              const word = data.snapshot.info.get(u.wordId)?.word
              return word && `${word.label} (${agoText(u.ts, Date.now())}${u.note ? `, ${u.note}` : ''})`
            })
            .filter(Boolean)
            .join(' · ')}
        </p>
      )}
      <div className="tiles">
        {allWords(data).map((w) => (
          <WordTile key={w.word.id} info={w} selected={picked === w.word.id} onClick={() => setPicked(w.word.id)} />
        ))}
      </div>
    </PageFrame>
  )
}
