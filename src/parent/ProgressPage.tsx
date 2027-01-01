import { useState } from 'react'
import { deleteGame, removeSaid } from '../db/store'
import type { Said } from '../db/types'
import { journal, progressRows, type DayLog, type ProgressRow } from '../engine/progress'
import { THRESHOLDS, type Stage } from '../engine/stages'
import { summary, type Played, type Summary as Sums } from '../engine/summary'
import { GAME_NAMES } from '../ui/GameArt'
import { CheckIcon, CrossIcon, PlusIcon, SpeechIcon, TrashIcon } from '../ui/icons'
import { howText } from '../ui/saidHow'
import { countWords, dayText, labelOf, ofChild } from './data'
import type { PageProps, ProgressTab } from './nav'
import { Choice, ConfirmButton, PageFrame, WordTile } from './parts'

const ABOUT: Record<ProgressTab, string> = {
  summary: 'במבט אחד: כמה שיחקתם, כמה מילים כבר מזוהות היטב, ומה כדאי לתרגל עכשיו.',
  words: 'כאן רואים אילו מילים עוד חדשות ואילו כבר מוכרות. הקשה על מילה פותחת את כל הפרטים שלה.',
  journal: 'כאן נשמר כל מה שקרה: במה שיחקתם, מה היה נכון, ואילו מילים נאמרו בקול. משחק שמישהו אחר שיחק אפשר למחוק.',
}

/** How it is going (spec §11): at a glance, the words by how well they are known, and a journal of every day. */
export function ProgressPage({ data, nav, tab, onTab }: PageProps & { tab: ProgressTab; onTab: (tab: ProgressTab) => void }) {
  return (
    <PageFrame
      nav={nav}
      title={ofChild(data, 'התקדמות')}
      about={ABOUT[tab]}
      actions={
        <Choice<ProgressTab>
          label="מה להראות"
          value={tab}
          options={[
            { value: 'summary', text: 'סיכום' },
            { value: 'words', text: 'מילים' },
            { value: 'journal', text: 'יומן' },
          ]}
          onChange={onTab}
        />
      }
    >
      {tab === 'summary' && <Summary data={data} nav={nav} />}
      {tab === 'words' && <Words data={data} nav={nav} />}
      {tab === 'journal' && <Journal data={data} nav={nav} />}
    </PageFrame>
  )
}

const countDays = (n: number) => (n === 1 ? 'יום אחד' : `${n} ימים`)
const countMinutes = (n: number) => (n === 1 ? 'דקה' : `${n} דקות`)
const playedText = ({ days, minutes }: Played) => (days ? `${countDays(days)}, ${countMinutes(minutes)}` : 'לא שיחקתם')

function Summary({ data, nav }: PageProps) {
  const s = summary(data.snapshot, data.said, Date.now())
  if (!data.snapshot.sessions.length && !s.recognized && !s.said && !s.marked) {
    return <p className="empty-note">עוד אין מה לסכם. אחרי המשחק הראשון רואים כאן איך הולך.</p>
  }
  return (
    <>
      <div className="summary-top">
        <section className="panel">
          <h2>7 הימים האחרונים</h2>
          <div className="figures">
            <Figure value={s.lately.days} label={['יום', 'ימים']} />
            <Figure value={s.lately.minutes} label={['דקה', 'דקות']} />
          </div>
          <p className="note">ב-7 הימים שלפניהם: {playedText(s.before)}.</p>
        </section>
        <section className="panel">
          <h2>מילים</h2>
          <div className="figures">
            <Figure value={s.recognized} label={['מזוהה היטב', 'מזוהות היטב']} tint="recognized" />
            {s.said > 0 && <Figure value={s.said} label={['נאמרת בקול', 'נאמרות בקול']} />}
            <Figure value={s.learning} label={['עוד לומדים', 'עוד לומדים']} />
            {s.marked > 0 && <Figure value={s.marked} label={['סימנתם כמוכרת', 'סימנתם כמוכרות']} />}
          </div>
          {(s.hardAtFirst > 0 || s.waiting > 0) && (
            <p className="note">
              {hardText(s)} {waitingText(s)}
            </p>
          )}
          <Points points={s.points} />
          <p className="note">
            מזוהות היטב: 8 נכונות מתוך 10, ביומיים שונים לפחות. ייתכן שחלקן היו מוכרות עוד לפני המשחק.
          </p>
        </section>
      </div>
      <section className="panel practise">
        <h2>מה לתרגל עכשיו</h2>
        <Practise s={s} data={data} nav={nav} />
      </section>
    </>
  )
}

const Figure = ({ value, label: [one, many], tint = '' }: { value: number; label: [one: string, many: string]; tint?: string }) => (
  <p className={`figure ${tint}`}>
    <b>{value}</b> <span>{value === 1 ? one : many}</span>
  </p>
)

/** What the games can show about learning: words that were hard and aren't any more. */
const hardText = ({ recognized, hardAtFirst }: Sums) =>
  hardAtFirst > 1
    ? `${hardAtFirst} מהמילים שמזוהות היטב היו קשות בהתחלה.`
    : hardAtFirst === 1 &&
      (recognized > 1 ? 'אחת מהמילים שמזוהות היטב הייתה קשה בהתחלה.' : 'המילה שמזוהה היטב הייתה קשה בהתחלה.')

const waitingText = ({ waiting }: Sums) =>
  waiting > 1 ? `עוד ${waiting} מילים במשחק עוד לא הופיעו.` : waiting === 1 && 'עוד מילה אחת במשחק עוד לא הופיעה.'

const shortDate = (ts: number) => new Date(ts).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })

/** How many words were recognized, week by week. A first week, or nothing but zeros, is no chart yet. */
function Points({ points }: Pick<Sums, 'points'>) {
  const most = Math.max(...points.map((p) => p.recognized))
  if (points.length < 2 || !most) return null
  return (
    <figure className="weeks">
      <figcaption>כמה מילים היו מזוהות היטב, משבוע לשבוע</figcaption>
      <ol>
        {points.map(({ day, recognized }, i) => {
          const label = i === points.length - 1 ? 'היום' : shortDate(day)
          return (
            <li key={day} aria-label={`${label}: ${countWords(recognized)}`}>
              <span>{recognized}</span>
              <i style={{ height: `${(recognized / most) * 100}%` }} />
              <small>{label}</small>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}

function Practise({ s, data, nav }: PageProps & { s: Sums }) {
  if (!s.practise.length) {
    const { inPlay, current } = data.snapshot
    return (
      <p className="note">
        {!inPlay.length
          ? 'אין עכשיו מילים במשחק. בוחרים סטים ב"כרטיסיות".'
          : current.length
            ? 'יש מילים שעוד לא הופיעו במשחק. מתחילים איתן ב"הכרות".'
            : 'כל המילים שבמשחק כבר מוכרות. זה זמן טוב להוסיף סט חדש.'}
      </p>
    )
  }
  return (
    <>
      <p className="note">קודם הקשות, ואחריהן מילים שעוד אין עליהן מספיק תשובות. כדאי לומר אותן גם באמצע היום.</p>
      <div className="tiles">
        {s.practise.map((info) => (
          <WordTile
            key={info.word.id}
            info={info}
            badge={<span className="badge">{info.n ? `${Math.round(info.accuracy * info.n)} מתוך ${info.n}` : 'רק הוצגה'}</span>}
            onClick={() => nav.open({ name: 'word', id: info.word.id })}
          />
        ))}
      </div>
    </>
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
      {log.sessions.map(({ session, results, ms }) => {
        const judged = results.filter((r) => r.right !== undefined)
        const story = session.story && data.snapshot.stories.find((s) => s.id === session.story?.setId)?.name
        const minutes = Math.max(1, Math.round(ms / 60_000))
        return (
          <div key={session.id} className="day-game">
            <div className="day-game-head">
              <p>
                <b>
                  {GAME_NAMES[session.game]}
                  {story && `: ${story}`}
                </b>{' '}
                <small>
                  {countMinutes(minutes)}
                  {session.story?.told && ` · ${session.story.told === 'alone' ? 'סופר לבד' : 'סופר ביחד'}`}
                  {judged.length > 0 && !session.story && ` · ${judged.filter((r) => r.right).length} מתוך ${judged.length} נכון בפעם הראשונה`}
                </small>
              </p>
              <ConfirmButton
                label={`למחוק מהיומן את המשחק "${GAME_NAMES[session.game]}"`}
                question="למחוק את המשחק? התשובות שלו לא ייספרו בהתקדמות. מדבקות נשארות."
                confirm="כן, למחוק"
                onConfirm={() => nav.attempt(() => deleteGame(session.id))}
              >
                <TrashIcon />
              </ConfirmButton>
            </div>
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
