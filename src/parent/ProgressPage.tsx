import { useState } from 'react'
import { deleteGame, removeSaid } from '../db/store'
import type { Said } from '../db/types'
import { journal, progressRows, type DayLog, type ProgressRow } from '../engine/progress'
import { THRESHOLDS, type Stage } from '../engine/stages'
import { summary, type Played, type Summary as Sums } from '../engine/summary'
import { GAME_NAMES } from '../ui/GameArt'
import { CheckIcon, CrossIcon, PlusIcon, SpeechIcon, SwapIcon, TrashIcon } from '../ui/icons'
import { howText } from '../ui/saidHow'
import { countWords, dayText, labelOf, ofChild } from './data'
import type { PageProps, ProgressTab } from './nav'
import { Choice, ConfirmButton, PageFrame, WordPicture, WordTile } from './parts'

const ABOUT: Record<ProgressTab, string> = {
  summary: 'במבט אחד: כמה שיחקתם, מה כבר נלמד, ומה כדאי לתרגל עכשיו.',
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
  if (!data.snapshot.sessions.length && !s.learned && !s.marked) {
    return <p className="empty-note">עוד אין מה לסכם. אחרי המשחק הראשון רואים כאן איך הולך.</p>
  }
  const { accuracy, window, minDays, recapDays } = THRESHOLDS
  return (
    <>
      <div className="summary-top">
        <section className="panel">
          <h2>השבוע</h2>
          <div className="figures">
            <Figure value={s.thisWeek.days} label={s.thisWeek.days === 1 ? 'יום' : 'ימים'} />
            <Figure value={s.thisWeek.minutes} label={s.thisWeek.minutes === 1 ? 'דקה' : 'דקות'} />
          </div>
          <p className="note">בשבוע שעבר: {playedText(s.lastWeek)}.</p>
        </section>
        <section className="panel">
          <h2>מילים</h2>
          <div className="figures">
            <Figure value={s.learned} label="נלמדו" tint="learned" />
            <Figure value={s.learning} label="עוד לומדים" />
            <Figure value={s.marked} label="סומנו מראש כמוכרות" />
          </div>
          {s.waiting > 0 && <p className="note">עוד {countWords(s.waiting)} במשחק, שעוד לא הופיעו.</p>}
          <Weeks weeks={s.weeks} />
          <p className="note">
            נלמדו: {accuracy * window} נכונות מתוך {window}, ב-{minDays} ימים שונים לפחות, או נאמרו בקול ב-{recapDays} ימים.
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

const Figure = ({ value, label, tint = '' }: { value: number; label: string; tint?: string }) => (
  <p className={`figure ${tint}`}>
    <b>{value}</b> <span>{label}</span>
  </p>
)

const shortDate = (ts: number) => new Date(ts).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })

/** The learned words at the end of every week. One week, or weeks without a learned word, are no chart yet. */
function Weeks({ weeks }: Pick<Sums, 'weeks'>) {
  const most = Math.max(...weeks.map((w) => w.learned))
  if (weeks.length < 2 || !most) return null
  return (
    <figure className="weeks">
      <figcaption>כמה מילים נלמדו עד סוף כל שבוע</figcaption>
      <ol>
        {weeks.map(({ start, learned }, i) => {
          const now = i === weeks.length - 1
          return (
            <li key={start} aria-label={`${now ? 'השבוע' : `השבוע של ${shortDate(start)}`}: ${countWords(learned)}`}>
              <span>{learned}</span>
              <i style={{ height: `${(learned / most) * 100}%` }} />
              <small>{now ? 'השבוע' : shortDate(start)}</small>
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
      <p className="note">הקשות ביותר ראשונות, והמשחקים כבר מביאים אותן יותר. כדאי לומר אותן גם באמצע היום.</p>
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
      {s.pairs.length > 0 && (
        <>
          <h3>מתבלבלות זו בזו</h3>
          <ul className="pairs">
            {s.pairs.map(({ words: [a, b], count }) => (
              <li key={a.word.id + b.word.id}>
                <WordPicture info={a} />
                <SwapIcon />
                <WordPicture info={b} />
                <span>
                  <b>
                    {labelOf(a)} / {labelOf(b)}
                  </b>
                  <small>{count} פעמים בחודש האחרון</small>
                </span>
              </li>
            ))}
          </ul>
          <p className="note">אפשר לשים את שתי התמונות זו ליד זו, ולדבר על מה ששונה ביניהן.</p>
        </>
      )}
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
      {log.sessions.map(({ session, results }) => {
        const judged = results.filter((r) => r.right !== undefined)
        const minutes = Math.max(1, Math.round((session.activeMs ?? 0) / 60_000))
        return (
          <div key={session.id} className="day-game">
            <div className="day-game-head">
              <p>
                <b>{GAME_NAMES[session.game]}</b>{' '}
                <small>
                  {countMinutes(minutes)}
                  {judged.length > 0 && ` · ${judged.filter((r) => r.right).length} מתוך ${judged.length} נכון בפעם הראשונה`}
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
