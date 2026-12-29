import { useState } from 'react'
import { addSaid } from '../db/store'
import type { SaidHow } from '../db/types'
import { SAID_HOW } from '../ui/saidHow'
import { allWords, dayText, labelOf, wordsById } from './data'
import { useWork, type PageProps } from './nav'
import { Choice, PageFrame, WordTile } from './parts'

/** A word that was said outside the games, for the journal (spec §10.4). */
export function SaidPage({ data, nav, dayKey }: PageProps & { dayKey: string }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [how, setHow] = useState<SaidHow>('alone')
  const [note, setNote] = useState('')
  const [saving, work] = useWork(nav)
  const [info] = picked ? wordsById(data, [picked]) : []
  return (
    <PageFrame
      nav={nav}
      title={`מילה שנאמרה · ${dayText(dayKey, Date.now())}`}
      about='איזו מילה נאמרה מחוץ למשחק? מקישים עליה, והיא נרשמת ביומן. "אחרי ההורה" נשמר ביומן, ולא נספר בהתקדמות.'
      footer={
        info && (
          <>
            <b className="picked-word">{labelOf(info)}</b>
            <Choice<SaidHow> label="איך נאמרה המילה" value={how} options={SAID_HOW} onChange={setHow} />
            <input
              type="text"
              className="text-field grow"
              placeholder="איפה? (לא חובה)"
              aria-label="הערה"
              value={note}
              maxLength={120}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              type="button"
              className="button primary"
              disabled={saving}
              onClick={() =>
                work(async () => {
                  await addSaid({
                    childId: data.child.id,
                    wordId: info.word.id,
                    dayKey,
                    outside: true,
                    how,
                    ...(note.trim() && { note: note.trim() }),
                  })
                  nav.back()
                })
              }
            >
              לרשום ביומן
            </button>
          </>
        )
      }
    >
      <div className="tiles">
        {allWords(data).map((w) => (
          <WordTile key={w.word.id} info={w} selected={picked === w.word.id} onClick={() => setPicked(w.word.id)} />
        ))}
      </div>
    </PageFrame>
  )
}
