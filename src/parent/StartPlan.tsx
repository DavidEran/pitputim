import { useState, type ReactNode } from 'react'
import { applyPlan, updateStart, type PlannedWord } from '../db/store'
import {
  CHECK,
  daysPlayed,
  DAYS_TO_CHECK,
  fewAtOnce,
  findings,
  isShort,
  lessonOf,
  propose,
  startOf,
  stateOf,
  storyFor,
  stuck,
  wordBook,
  type StartWord,
} from '../engine/start'
import type { SceneId, GoalId } from '../db/types'
import { shareText } from '../platform/share'
import { CheckIcon, ShareIcon, SwapIcon } from '../ui/icons'
import { Picture } from '../ui/Picture'
import { countCards, countWords, ofChild, withoutRecording, wordsById } from './data'
import { useWork, type PageProps } from './nav'
import { PageFrame, Switch, WordTile } from './parts'
import { Dots } from './startParts'
import { atHome, GOALS, LESSONS, sceneName, sheetOf, STORY_TIPS, whyGoal, wordsForToday } from './startText'

const Goal = ({ title, text }: { title: string; text: string }) => (
  <p className="start-goal">
    <b>{title}</b>
    <span>{text}</span>
  </p>
)

/** Where a word starts. */
const Begin = ({ recall }: { recall: boolean }) => <span className={`badge ${recall ? 'start-understood' : 'start-first'}`}>{recall ? 'נזכרים' : 'פוגשים'}</span>

/** The plan before it is made: the parent can take words out, and others come in their place. */
export function PlanPage({ data, nav }: PageProps) {
  const [skip, setSkip] = useState<string[]>([])
  const [alone, setAlone] = useState(true)
  const [saving, work] = useWork(nav)
  const { child, sets, snapshot } = data
  const start = startOf(child)
  const { answers, plan: before } = start
  const { verbForms } = child.settings
  const book = wordBook(snapshot)
  const p = propose(start, book, verbForms, skip)
  const isNew = (w: StartWord) => stateOf(w, answers) === 'new'
  const unknown = p.fresh.filter(isNew).length
  const setId = before && before.scenes.join() === answers.scenes.join() ? before.setId : undefined
  const others = sets.filter((s) => s.id !== setId && !child.setsOff.includes(s.id))

  const planned = (w: StartWord): PlannedWord => ({
    key: w.key,
    card: w.card,
    wordId: w.card ? undefined : w.info.word.id,
    ...(isNew(w) ? { mark: 'new' } : w.info.stage === 0 && { mark: 'known' }),
  })
  const make = () =>
    work(async () => {
      const now = [...p.fresh, ...p.known].map((w) => w.key)
      const dropped = [...(before?.fresh ?? []), ...(before?.known ?? [])].filter((k) => !now.includes(k)).flatMap((k) => book.get(k)?.info.word.id ?? [])
      const names = sets.map((s) => s.name)
      let name = sceneName(answers)
      for (let i = 2; names.includes(name); i++) name = `${sceneName(answers)} ${i}`
      const { wordIds } = await applyPlan(child.id, {
        name,
        goal: p.goal,
        scenes: answers.scenes,
        recall: p.fresh.filter((w) => !isNew(w)).map((w) => w.key),
        known: p.known.map((w) => w.key),
        fresh: p.fresh.map(planned),
        others: p.known.map(planned),
        dropped,
        alone,
        easier: unknown * 2 >= p.fresh.length,
      })
      const silent = wordIds.filter((id) => !snapshot.info.get(id)?.word.audioClipId)
      nav.lead({ name: 'start', step: 'overview' }, silent.length ? { name: 'record', wordIds: silent } : { name: 'ready' })
    })

  const tile = (w: StartWord, badge?: ReactNode) => <WordTile key={w.key} info={w.info} badge={badge} onClick={() => setSkip([...skip, w.key])} />
  return (
    <PageFrame
      nav={nav}
      title="התוכנית שלכם"
      actions={<Dots step="plan" />}
      footer={
        <>
          <span className="foot-note">
            <SwapIcon /> לא מתאימה? הקשה על מילה מחליפה אותה.
          </span>
          {skip.length > 0 && (
            <button type="button" className="button" onClick={() => setSkip([])}>
              להחזיר את ההצעה
            </button>
          )}
          <button type="button" className="button primary wide" disabled={saving || !p.fresh.length} onClick={make}>
            להכין את הסט
          </button>
        </>
      }
    >
      <Goal title={`המטרה: ${GOALS[p.goal]}`} text={whyGoal(answers)} />
      {isShort(p, start) && (
        <p className="notice">
          נשארו כאן מעט מילים.{' '}
          <button type="button" className="button" onClick={() => nav.open({ name: 'start', step: 'scenes' })}>
            לבחור עוד סצנה
          </button>
        </p>
      )}
      <section className="group">
        <h2>{countCards(p.fresh.map((w) => w.info.word))} לתרגל</h2>
        <div className="tiles start-tiles">{p.fresh.map((w) => tile(w, <Begin recall={!isNew(w)} />))}</div>
      </section>
      {p.known.length > 0 && (
        <section className="group">
          <h2>ועוד {countWords(p.known.length)} {p.known.length === 1 ? 'שכבר ברורה' : 'שכבר ברורות'}, כדי להצליח</h2>
          <div className="tiles start-tiles">{p.known.map((w) => tile(w))}</div>
        </section>
      )}
      <div className="start-columns">
        <HowToPlay unknown={unknown} recall={p.fresh.length - unknown} easier={unknown * 2 >= p.fresh.length} />
        <section className="panel">
          <h2>בבית, בלי אייפד</h2>
          <p>{atHome(p.goal, answers, p.fresh, verbForms)}</p>
        </section>
        <section className="panel">
          <h2>בודקים שוב</h2>
          <p>אחרי {DAYS_TO_CHECK} ימי משחק, בערך שבועיים-שלושה.</p>
          {answers.therapist && <p>לפני שמתחילים, מראים את התוכנית לקלינאית.</p>}
        </section>
      </div>
      <PlanStory data={data} nav={nav} goal={p.goal} scenes={answers.scenes} />
      {others.length > 0 && (
        <section className="panel start-alone">
          <div>
            <h2>לשחק בינתיים רק במילים האלה?</h2>
            <p className="note">כשיש הרבה מילים במשחק, כל אחת חוזרת פחות. שאר הסטים נשמרים, ואפשר להחזיר אותם בכל רגע ב"כרטיסיות".</p>
          </div>
          <Switch label="רק הסט של התוכנית" on={alone} texts={['כן, רק אלה', 'לא, עם כל הסטים']} onChange={setAlone} />
        </section>
      )}
      {findings(answers).any && <SeeSomebody nav={nav} />}
    </PageFrame>
  )
}

const HowToPlay = ({ unknown, recall, easier }: { unknown: number; recall: number; easier: boolean }) => (
  <section className="panel">
    <h2>באייפד</h2>
    <p>2 או 3 משחקים קצרים, 3 או 4 ימים בשבוע.</p>
    {unknown > 0 && (
      <p>
        <Begin recall={false} /> "הכרות", ואחר כך "מצא"{easier && ' עם 2 תמונות'} או "פנס בחושך".
      </p>
    )}
    {recall > 0 && (
      <p>
        <Begin recall /> "מה חסר?" ו"מי מסתתר?", ומחכים שהמילה תיאמר.
      </p>
    )}
  </section>
)

/** A story that goes with the plan, for whoever is past single words. */
function PlanStory({ data, nav, goal, scenes }: PageProps & { goal: GoalId; scenes: SceneId[] }) {
  const tip = STORY_TIPS[goal]
  const story = tip && storyFor(scenes, data.snapshot.stories)
  if (!story) return null
  return (
    <section className="panel plan-story">
      <div>
        <h2>הסיפור של התוכנית: {story.name}</h2>
        <p>{tip}</p>
        {goal === 'tell' && <p className="note">גם ספרים ושיחה על מה שקרה היום עוזרים מאוד בשלב הזה.</p>}
      </div>
      <button type="button" className="plan-story-pictures" aria-label={`הסיפור ${story.name}`} onClick={() => nav.open({ name: 'story', id: story.id })}>
        {story.pictures.map((w) => (
          <Picture key={w.word.id} image={w.images.at(-1)} />
        ))}
      </button>
    </section>
  )
}

const SeeSomebody = ({ nav }: Pick<PageProps, 'nav'>) => (
  <p className="notice start-row">
    <span>
      <b>וחוץ מהתוכנית, כדאי לפנות לבדיקה.</b> לפי מה שעניתם, עדיף לא לחכות.
    </span>
    <button type="button" className="button" onClick={() => nav.open({ name: 'start', step: 'where' })}>
      לאן פונים?
    </button>
  </p>
)

/** The plan that is played now. */
export function OverviewPage({ data, nav }: PageProps) {
  const { child, snapshot, sets } = data
  const start = startOf(child)
  const { plan, answers, checks } = start
  if (!plan) return null
  const book = wordBook(snapshot)
  const get = (keys: string[]) => keys.flatMap((k) => book.get(k) ?? [])
  const fresh = get(plan.fresh)
  const days = daysPlayed(snapshot, plan, book)
  const due = days >= DAYS_TO_CHECK
  const set = sets.find((s) => s.id === plan.setId)
  const silent = set ? withoutRecording(wordsById(data, set.wordIds)) : []
  // A plan that a check has already closed waits for the next one.
  const closed = checks.length > 0 && checks.at(-1)!.ts >= plan.madeAt
  return (
    <PageFrame
      nav={nav}
      title={ofChild(data, 'התוכנית')}
      footer={
        <>
          <button type="button" className="button" onClick={() => nav.open({ name: 'start', step: 'talk' })}>
            לענות מחדש
          </button>
          <button type="button" className="button" onClick={() => nav.open({ name: 'start', step: 'sheet' })}>
            דף לקלינאית
          </button>
          <span className="foot-note" />
          {closed ? (
            <button type="button" className="button primary wide" onClick={() => nav.open({ name: 'start', step: 'result' })}>
              לתוכנית הבאה
            </button>
          ) : (
            <>
              <button type="button" className={`button wide ${due ? 'primary' : ''}`} onClick={() => nav.open({ name: 'start', step: 'again' })}>
                לבדוק מה נלמד
              </button>
              {!due && (
                <button type="button" className="button primary wide" onClick={nav.exit}>
                  לשחק
                </button>
              )}
            </>
          )}
        </>
      }
    >
      <Goal title={`המטרה: ${GOALS[plan.goal]}`} text={sceneName(plan)} />
      {!set && (
        <p className="notice start-row">
          <span>הסט של התוכנית נמחק.</span>
          <button type="button" className="button" onClick={() => nav.open({ name: 'start', step: 'plan' })}>
            להכין שוב
          </button>
        </p>
      )}
      {silent.length > 0 && (
        <p className="notice start-row">
          <span>{silent.length === 1 ? 'לכרטיסייה אחת אין הקלטה.' : `ל-${silent.length} כרטיסיות אין הקלטה.`} בלי הקלטה, אתם אומרים אותה במשחק.</span>
          <button type="button" className="button" onClick={() => nav.open({ name: 'record', wordIds: silent.map((w) => w.word.id), then: 'back' })}>
            להקליט
          </button>
        </p>
      )}
      <section className="panel">
        <h2>{closed ? 'הבדיקה נעשתה' : due ? 'הגיע הזמן לבדוק מה נלמד' : `עד הבדיקה: ${days} מתוך ${DAYS_TO_CHECK} ימי משחק`}</h2>
        <ol className="start-days" role="img" aria-label={`${days} מתוך ${DAYS_TO_CHECK} ימי משחק`}>
          {Array.from({ length: DAYS_TO_CHECK }, (_, i) => (
            <li key={i} className={i < days ? 'on' : ''}>
              {i < days && <CheckIcon />}
            </li>
          ))}
        </ol>
        {!due && !closed && <p className="note">סופרים ימים שבהם שיחקתם במילים האלה, ולא שבועות. אפשר לבדוק גם קודם, אבל אז עוד לא היו מספיק חזרות.</p>}
      </section>
      <div className="start-columns two">
        <section className="panel">
          <h2>בבית, בלי אייפד</h2>
          <p>{atHome(plan.goal, plan, fresh, child.settings.verbForms)}</p>
          {fresh.length > 0 && (
            <p>
              <b>3 מילים להיום:</b> {wordsForToday(fresh, Date.now())}
            </p>
          )}
        </section>
        <HowToPlay unknown={plan.fresh.length - plan.recall.length} recall={plan.recall.length} easier={child.settings.findOptions === 2} />
      </div>
      <PlanStory data={data} nav={nav} goal={plan.goal} scenes={plan.scenes} />
      <section className="group">
        <h2>הכרטיסיות של התוכנית</h2>
        <div className="tiles start-tiles">
          {fresh.map((w) => (
            <WordTile
              key={w.key}
              info={w.info}
              badge={<Begin recall={plan.recall.includes(w.key)} />}
              onClick={() => snapshot.info.has(w.info.word.id) && nav.open({ name: 'word', id: w.info.word.id })}
            />
          ))}
        </div>
      </section>
      {set && (
        <button type="button" className="button" onClick={() => nav.open({ name: 'set', id: set.id })}>
          לסט "{set.name}"
        </button>
      )}
      {findings(answers).any && <SeeSomebody nav={nav} />}
    </PageFrame>
  )
}

/** What came out of a check, and what to do now. */
export function ResultPage({ data, nav }: PageProps) {
  const [saving, work] = useWork(nav)
  const { child, snapshot } = data
  const start = startOf(child)
  const check = start.checks.at(-1)
  if (!check) return null
  const book = wordBook(snapshot)
  const get = (keys: string[]) => keys.flatMap((k) => book.get(k) ?? [])
  const lesson = lessonOf(check)
  const { title, text } = LESSONS[lesson]
  const open = check.fresh.filter((k) => !check.learned.includes(k))
  const quiet = check.learned.filter((k) => !check.said.includes(k))
  const help = stuck(start.checks)
  const next = () =>
    work(async () => {
      if (lesson === 'next') await updateStart(child.id, { scenes: [] })
      const more = lesson === 'same' && isShort(propose(start, book, child.settings.verbForms), start)
      nav.open({ name: 'start', step: lesson === 'next' || more ? 'scenes' : 'plan' })
    })
  const tiles = (keys: string[]) => (
    <div className="tiles start-tiles">
      {get(keys).map((w) => (
        <WordTile key={w.key} info={w.info} badge={check.said.includes(w.key) && <span className="badge start-said">נאמרת</span>} onClick={() => snapshot.info.has(w.info.word.id) && nav.open({ name: 'word', id: w.info.word.id })} />
      ))}
    </div>
  )
  return (
    <PageFrame
      nav={nav}
      title="מה יצא"
      footer={
        <>
          <button type="button" className={`button ${help ? 'primary' : ''}`} onClick={() => nav.open({ name: 'start', step: 'sheet' })}>
            דף לקלינאית
          </button>
          <span className="foot-note" />
          <button type="button" className={`button wide ${help ? '' : 'primary'}`} disabled={saving} onClick={next}>
            {lesson === 'next' ? 'לבחור סצנה חדשה' : lesson === 'same' ? 'להחליף את מה שנלמד' : 'להמשיך עם מעט מילים'}
          </button>
        </>
      }
    >
      <Goal title={`${check.learned.length} מתוך ${check.fresh.length} נלמדו. ${title}`} text={text} />
      {help && (
        <p className="notice start-alarm">
          <b>כבר פעם שנייה שכמעט לא נלמדו מילים.</b>{' '}
          {start.answers.therapist ? 'מראים את הדף לקלינאית, כדי שתחליט מה לשנות.' : 'זה הזמן לפנות לקלינאית תקשורת, ולקחת את הדף.'}
        </p>
      )}
      {quiet.length > 0 && lesson !== 'fewer' && (
        <p className="notice">
          <b>{quiet.length === 1 ? 'מילה אחת כבר מזוהה, ועוד לא נאמרת.' : `${quiet.length} מילים כבר מזוהות, ועוד לא נאמרות.`}</b> הן ממשיכות ב"מה חסר?", ובבית נותנים לבחור
          ומחכים לתשובה.
        </p>
      )}
      {check.forgot.length > 0 && (
        <p className="notice">
          <b>נשכח בינתיים:</b> {get(check.forgot).map((w) => w.info.word.label).join(', ')}. זה רגיל, ואפשר ללמוד שוב.
        </p>
      )}
      {check.learned.length > 0 && (
        <section className="group">
          <h2>נלמדו</h2>
          {tiles(check.learned)}
        </section>
      )}
      {open.length > 0 && (
        <section className="group">
          <h2>עוד לא</h2>
          {tiles(open)}
        </section>
      )}
      <p className="note">מילה שהייתה חדשה נחשבת כשהיא מזוהה {CHECK.times} פעמים בין {CHECK.pictures} תמונות. מילה שכבר הייתה מובנת נחשבת כשהיא נאמרת.</p>
      {fewAtOnce(start) && lesson === 'fewer' && !help && <p className="note">מעט מילים בכל פעם נותנות לכל אחת יותר חזרות.</p>}
    </PageFrame>
  )
}

/** One page for the therapist, to show or to send. Only the parent sends it. */
export function SheetPage({ data, nav }: PageProps) {
  const [message, setMessage] = useState('')
  const start = startOf(data.child)
  const book = wordBook(data.snapshot)
  const now = Date.now()
  const rows = sheetOf(start, book, start.plan ? daysPlayed(data.snapshot, start.plan, book) : 0, now)
  const text = ['סיכום לקלינאית תקשורת', 'מילאו ההורים, בעזרת האפליקציה פטפוטים. זה לא אבחון.', '', ...rows.map(([title, value]) => `${title}: ${value}`)].join('\n')
  return (
    <PageFrame
      nav={nav}
      title="דף לקלינאית"
      about="אפשר להראות אותו, או לשלוח. אין בו שם, והאפליקציה לא שולחת אותו לבד לאף אחד."
      actions={
        <button
          type="button"
          className="button primary"
          onClick={async () => {
            const outcome = await shareText(text)
            setMessage(outcome === 'copied' ? 'הדף הועתק. אפשר להדביק אותו בהודעה.' : outcome === 'failed' ? 'השליחה לא הצליחה. אפשר לצלם את המסך.' : '')
          }}
        >
          <ShareIcon /> לשלוח
        </button>
      }
    >
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      <article className="start-sheet">
        <h2>סיכום לקלינאית תקשורת</h2>
        <p className="note">מילאו ההורים, בעזרת האפליקציה פטפוטים. זה לא אבחון.</p>
        <dl>
          {rows.map(([title, value]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div>
            <dt>המלצות</dt>
            <dd className="start-blank" />
          </div>
        </dl>
      </article>
    </PageFrame>
  )
}
