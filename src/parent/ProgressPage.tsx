import { useState } from 'react'
import { gameSummaries, progressRows, type ProgressRow } from '../engine/progress'
import { GAME_NAMES } from '../ui/GameArt'
import { agoText, labelOf, stageName } from './data'
import type { PageProps } from './nav'
import { Choice, PageFrame, WordPicture } from './parts'

type Order = 'weakest' | 'word' | 'stage' | 'seen'

const TREND = { up: '▲ משתפר', down: '▼ יורד', same: '' }

function sortRows(rows: ProgressRow[], order: Order): ProgressRow[] {
  const by: Record<Order, (a: ProgressRow, b: ProgressRow) => number> = {
    weakest: () => 0,
    word: (a, b) => labelOf(a.info).localeCompare(labelOf(b.info), 'he'),
    stage: (a, b) => b.info.stage - a.info.stage,
    seen: (a, b) => b.info.lastSeen - a.info.lastSeen,
  }
  return [...rows].sort(by[order])
}

/** How each word is going, and which games are played (spec §11.1). */
export function ProgressPage({ data, nav }: PageProps) {
  const [order, setOrder] = useState<Order>('weakest')
  const now = Date.now()
  const rows = sortRows(progressRows(data.snapshot), order)
  const games = gameSummaries(data.snapshot, now)
  const { gender } = data.child
  const known = rows.filter((r) => r.info.stage > 0).length
  return (
    <PageFrame nav={nav} title="התקדמות">
      <div className="toolbar">
        <Choice<Order>
          label="סדר"
          value={order}
          options={[
            { value: 'weakest', text: 'הכי קשות קודם' },
            { value: 'stage', text: 'לפי שלב' },
            { value: 'seen', text: 'לפי זמן' },
            { value: 'word', text: 'א-ב' },
          ]}
          onChange={setOrder}
        />
        <span className="foot-note">
          {known} מתוך {rows.length} מוכרות
        </span>
      </div>
      <table className="progress">
        <thead>
          <tr>
            <th colSpan={2}>מילה</th>
            <th>שלב</th>
            <th>נכון בפעם הראשונה</th>
            <th>במשחק</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ info, accuracy, trend }) => (
            <tr key={info.word.id} onClick={() => nav.open({ name: 'word', id: info.word.id })}>
              <td className="cell-picture">
                <WordPicture info={info} />
              </td>
              <td>
                <button type="button" className="row-link">
                  {labelOf(info)}
                </button>
              </td>
              <td>
                <span className={`badge stage-${info.stage}`}>{stageName(info.stage, gender)}</span>
                {info.stage === 1 && info.word.knownSince !== undefined && <small> סימנתם כמוכרת</small>}
              </td>
              <td>
                {accuracy === undefined ? (
                  <small>{info.n ? 'אין עדיין מספיק נתונים' : 'עוד אין נתונים'}</small>
                ) : (
                  <span className="accuracy">
                    <span className="bar" aria-hidden="true">
                      <span style={{ width: `${accuracy * 100}%` }} />
                    </span>
                    <span>
                      {Math.round(accuracy * info.n)} מתוך {info.n}
                    </span>
                    {trend && trend !== 'same' && <small className={`trend ${trend}`}>{TREND[trend]}</small>}
                  </span>
                )}
              </td>
              <td>
                <small>{info.lastSeen ? agoText(info.lastSeen, now) : 'עוד לא'}</small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="note">
        נספרות עד 10 הפעמים האחרונות של כל מילה ב"מצא", "מירוץ" ו"מה חסר?". מילה הופכת למוכרת אחרי 8 נכונות מתוך 10,
        לאורך יומיים לפחות. אלה כללי אצבע ולא אבחון.
      </p>
      <section className="panel">
        <h2>המשחקים בשבועיים האחרונים</h2>
        {games.length ? (
          <ul className="game-summary">
            {games.map((g) => (
              <li key={g.game}>
                <b>{GAME_NAMES[g.game]}</b>
                <span>{g.runs === 1 ? 'פעם אחת' : `${g.runs} פעמים`}</span>
                <span>{g.minutes < 1 ? 'פחות מדקה' : g.minutes === 1 ? 'דקה' : `${g.minutes} דקות`}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-note">עוד לא שיחקתם.</p>
        )}
      </section>
    </PageFrame>
  )
}
