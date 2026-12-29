import { useState } from 'react'
import { removeSaid } from '../db/store'
import type { Said } from '../db/types'
import { journal, progressRows, type DayLog, type ProgressRow } from '../engine/progress'
import { THRESHOLDS, type Stage } from '../engine/stages'
import { GAME_NAMES } from '../ui/GameArt'
import { CheckIcon, CrossIcon, PlusIcon, SpeechIcon } from '../ui/icons'
import { howText } from '../ui/saidHow'
import { dayText, labelOf, ofChild } from './data'
import type { PageProps } from './nav'
import { Choice, PageFrame, WordTile } from './parts'

type Tab = 'words' | 'journal'

const ABOUT: Record<Tab, string> = {
  words: 'כאן רואים אילו מילים עוד חדשות ואילו כבר מוכרות. הקשה על מילה פותחת את כל הפרטים שלה.',
  journal: 'כאן נשמר כל מה שקרה: במה שיחקתם, מה היה נכון, ואילו מילים נאמרו בקול.',
}

/** How it is going (spec §11): the words by how well they are known, and a journal of every day. */
export function ProgressPage({ data, nav, tab, onTab }: PageProps & { tab: Tab; onTab: (tab: Tab) => void }) {
  return (
    <PageFrame
      nav={nav}
      title={ofChild(data, 'התקדמות')}
      about={ABOUT[tab]}
      actions={
        <Choice<Tab>
          label="מה להראות"
          value={tab}
          options={[
            { value: 'words', text: 'מילים' },
            { value: 'journal', text: 'יומן' },
          ]}
          onChange={onTab}
        />
      }
    >
      {tab === 'words' ? <Words data={data} nav={nav} /> : <Journal data={data} nav={nav} />}
    </PageFrame>
  )
}

const GROUPS: { title: string; note: string; stages: Stage[]; tint: string }[] = [
  { title: 'נאמרות בקול', note: `מילה מגיעה לכאן אחרי שנאמרה ב-${THRESHOLDS.recapDays} ימים שונים, לבד או אחרי רמז. רושמים אותה ביומן.`, stages: [2, 3], tint: 'said' },
  { title: 'מוכרות', note: 'מזוהות נכון כמעט תמיד, או סומנו כמוכרות.', stages: [1], tint: 'known' },
  { title: 'חדשות', note: 'עוד לומדים אותן. הקשות ביותר מופיעות ראשונות.', stages: [0], tint: 'new' },
]

const TREND = { up: '▲', down: '▼', same: '' }

function Words({ data, nav }: PageProps) {
  const rows = progressRows(data.snapshot)
  if (!rows.length) return <p className="empty-note">עוד אין מילים במשחק.</p>
  const score = ({ info: { n, accuracy }, trend }: ProgressRow) =>
    n > 0 && (
      <span className={`badge trend ${trend ?? ''}`}>
        {Math.round(accuracy * n)} מתוך {n} {trend && TREND[trend]}
      </span>
    )
  return (
    <>
      {GROUPS.map(({ title, note, stages, tint }) => {
        const own = rows.filter((r) => stages.includes(r.info.stage))
        return (
          <section key={title} className={`group progress-group ${tint}`}>
            <h2>
              {title} <span className="count">{own.length}</span>
            </h2>
            <p className="note">{note}</p>
            {tint === 'said' && <OnTheWay rows={rows} />}
            {own.length > 0 && (
              <div className="tiles">
                {own.map((r) => (
                  <WordTile
                    key={r.info.word.id}
                    info={r.info}
                    badge={score(r)}
                    onClick={() => nav.open({ name: 'word', id: r.info.word.id })}
                  />
                ))}
              </div>
            )}
          </section>
        )
      })}
      <p className="note">
        "7 מתוך 10": כמה פעמים המילה זוהתה נכון בניסיון הראשון, ב-10 הפעמים האחרונות. מילה הופכת למוכרת אחרי 8 נכונות
        מתוך 10, ביומיים שונים לפחות. אלה כללי אצבע ולא אבחון.
      </p>
    </>
  )
}

/** Words that were said, but not on enough days yet. */
function OnTheWay({ rows }: { rows: ProgressRow[] }) {
  const { recapDays } = THRESHOLDS
  const words = rows.filter(({ info }) => info.stage < 2 && info.saidDays > 0)
  if (!words.length) return null
  return (
    <p className="note on-the-way">
      <SpeechIcon /> בדרך לכאן: {words.map(({ info }) => `${labelOf(info)} (${info.saidDays} מתוך ${recapDays} ימים)`).join(', ')}
    </p>
  )
}

const DAYS_SHOWN = 7

function Journal({ data, nav }: PageProps) {
  const [shown, setShown] = useState(DAYS_SHOWN)
  const { today } = data.snapshot
  const days = journal(data.snapshot, data.said)
  // Today is always there, to add a word that was said.
  if (days[0]?.dayKey !== today) days.unshift({ dayKey: today, sessions: [], said: [] })
  return (
    <>
      {days.slice(0, shown).map((log) => (
        <Day key={log.dayKey} log={log} data={data} nav={nav} />
      ))}
      {days.length > shown && (
        <button type="button" className="button wide" onClick={() => setShown(shown + 14)}>
          ימים קודמים
        </button>
      )}
    </>
  )
}

function Day({ log, data, nav }: PageProps & { log: DayLog }) {
  const label = (wordId: string) => {
    const info = data.snapshot.info.get(wordId)
    return info ? labelOf(info) : 'מילה שנמחקה'
  }
  const gameOf = new Map(data.snapshot.sessions.map((s) => [s.id, GAME_NAMES[s.game]]))
  const where = ({ sessionId, outside, how, note }: Said) =>
    [howText(how), (sessionId && gameOf.get(sessionId)) || (outside ? 'מחוץ למשחק' : 'במשחק'), note].filter(Boolean).join(', ')
  return (
    <section className="panel day">
      <div className="day-head">
        <h2>{dayText(log.dayKey, Date.now())}</h2>
        <button type="button" className="button" onClick={() => nav.open({ name: 'said', dayKey: log.dayKey })}>
          <PlusIcon /> מילה שנאמרה בקול
        </button>
      </div>
      {log.sessions.map(({ session, results }) => {
        const judged = results.filter((r) => r.right !== undefined)
        const minutes = Math.max(1, Math.round((session.activeMs ?? 0) / 60_000))
        return (
          <div key={session.id} className="day-game">
            <p>
              <b>{GAME_NAMES[session.game]}</b>{' '}
              <small>
                {minutes === 1 ? 'דקה' : `${minutes} דקות`}
                {judged.length > 0 && ` · ${judged.filter((r) => r.right).length} מתוך ${judged.length} נכון בפעם הראשונה`}
              </small>
            </p>
            <ul className="day-words">
              {results.map(({ wordId, right }) => (
                <li key={wordId} className={right === undefined ? '' : right ? 'right' : 'wrong'}>
                  {right !== undefined && (right ? <CheckIcon /> : <CrossIcon />)}
                  {label(wordId)}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      {log.said.length > 0 && (
        <div className="day-game">
          <p className="day-said">
            <SpeechIcon /> <b>נאמרו בקול</b>
          </p>
          <ul className="day-words">
            {log.said.map((x) => (
              <li key={x.id} className="said">
                {label(x.wordId)} <small>{where(x)}</small>
                <button type="button" aria-label={`למחוק את "${label(x.wordId)}" מהיומן`} onClick={() => nav.attempt(() => removeSaid(x.id))}>
                  <CrossIcon />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!log.sessions.length && !log.said.length && <p className="note">עוד לא שיחקתם היום.</p>}
    </section>
  )
}
