import { useState } from 'react'
import { addSaid } from '../db/store'
import type { SaidHow } from '../db/types'
import { SAID_HOW } from '../ui/saidHow'
import { allWords, dayText, labelOf, wordsById } from './data'
import { useWork, type PageProps } from './nav'
import { Choice, PageFrame, WordTile } from './parts'

type Where = 'game' | 'outside'
const WHERE: { value: Where; text: string }[] = [
  { value: 'game', text: 'במשחק' },
  { value: 'outside', text: 'מחוץ למשחק' },
]

/** A word that was said, in a game or outside of it, for the journal (spec §10.3). */
export function SaidPage({ data, nav, dayKey }: PageProps & { dayKey: string }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [how, setHow] = useState<SaidHow>('alone')
  const [where, setWhere] = useState<Where>('game')
  const [note, setNote] = useState('')
  const [saving, work] = useWork(nav)
  const [info] = picked ? wordsById(data, [picked]) : []
  return (
    <PageFrame
      nav={nav}
      title={`מילה שנאמרה · ${dayText(dayKey, Date.now())}`}
      about='איזו מילה נאמרה בקול, ואיך? "לבד": בלי שמישהו אמר אותה קודם. "אחרי רמז": למשל אחרי תחילת המילה. "אחרי ההורה": חזרה על מילה שנשמעה עכשיו. היא נשמרת ביומן, ולא נספרת בהתקדמות.'
      footer={
        info && (
          <>
            <b className="picked-word">{labelOf(info)}</b>
            <Choice<SaidHow> label="איך נאמרה המילה" value={how} options={SAID_HOW} onChange={setHow} />
            <Choice<Where> label="איפה נאמרה המילה" value={where} options={WHERE} onChange={setWhere} />
            <input
              type="text"
              className="text-field grow"
              placeholder="הערה (לא חובה)"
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
                    ...(where === 'outside' && { outside: true }),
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
