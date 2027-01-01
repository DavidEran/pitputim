import type { ReactNode } from 'react'
import { markStart, updateStart } from '../db/store'
import type { SceneId, StartAnswers } from '../db/types'
import { findings, nextMark, ownWords, sceneWords, signsFor, startOf, stateOf, wordBook, wordsToCheck, type WordState } from '../engine/start'
import { libraryUrl } from '../library/library'
import { SCENES } from '../library/scenes'
import { CheckIcon } from '../ui/icons'
import { ofChild, toggled } from './data'
import type { PageProps, StartStep } from './nav'
import { Choice, PageFrame, WordPicture, WordTile } from './parts'
import { AgainPage, FirstCheckPage } from './StartCheck'
import { Dots, LongestChoice } from './startParts'
import { OverviewPage, PlanPage, ResultPage, SheetPage } from './StartPlan'
import { findingTexts, HEARS, SIGNS } from './startText'

/** "Where do we start?" (spec §10.6): a few questions, a check with the child, and a plan. Every answer is saved at once. */
export function StartPage({ step, ...props }: PageProps & { step: StartStep }) {
  switch (step) {
    case 'intro':
      return <IntroPage {...props} />
    case 'talk':
      return <TalkPage {...props} />
    case 'signs':
      return <SignsPage {...props} />
    case 'refer':
      return <ReferPage {...props} onTheWay />
    case 'where':
      return <ReferPage {...props} />
    case 'scenes':
      return <ScenesPage {...props} />
    case 'words':
      return <WordsPage {...props} />
    case 'check':
      return <FirstCheckPage {...props} />
    case 'plan':
      return <PlanPage {...props} />
    case 'overview':
      return <OverviewPage {...props} />
    case 'again':
      return <AgainPage {...props} />
    case 'result':
      return <ResultPage {...props} />
    case 'sheet':
      return <SheetPage {...props} />
  }
}

const Next = ({ disabled, onClick, children = 'המשך' }: { disabled?: boolean; onClick: () => void; children?: ReactNode }) => (
  <button type="button" className="button primary wide" disabled={disabled} onClick={onClick}>
    {children}
  </button>
)

const WHAT_COMES: [picture: string, text: string][] = [
  ['read_m', 'כמה שאלות'],
  ['apple', 'בוחרים מילים'],
  ['opening', 'בודקים יחד'],
  ['climb_m', 'תוכנית'],
]

function IntroPage({ data, nav }: PageProps) {
  const { answers } = startOf(data.child)
  return (
    <PageFrame
      nav={nav}
      title={ofChild(data, 'מאיפה מתחילים?')}
      about="עוזר לבחור אילו מילים לתרגל, ובאיזה משחק להתחיל כל אחת. זה לוקח כמה דקות, וצריך גם בדיקה קצרה ביחד."
      footer={<Next disabled={answers.therapist === undefined} onClick={() => nav.open({ name: 'start', step: 'talk' })}>מתחילים</Next>}
    >
      <ol className="start-comes">
        {WHAT_COMES.map(([picture, text]) => (
          <li key={picture}>
            <img src={libraryUrl(picture)} alt="" draggable={false} />
            {text}
          </li>
        ))}
      </ol>
      <p className="notice">
        <b>זה לא אבחון.</b> זה עוזר לבחור מילים ומשחקים. אם יש קושי, ומה לעשות איתו, קובעת קלינאית תקשורת. גם שאלון טוב להורים מפספס בערך
        4 מכל 10 ילדים עם קושי.
      </p>
      <div className="start-question">
        <h2>יש כבר טיפול אצל קלינאית תקשורת?</h2>
        <Choice
          label="טיפול אצל קלינאית תקשורת"
          value={answers.therapist}
          options={[
            { value: false, text: 'לא' },
            { value: true, text: 'כן' },
          ]}
          onChange={(therapist) => nav.attempt(() => updateStart(data.child.id, { therapist }))}
        />
        {answers.therapist && <p className="note">אז היא קובעת את המטרות. מראים לה את התוכנית לפני שמתחילים, ומשנים לפי מה שהיא אומרת.</p>}
      </div>
    </PageFrame>
  )
}

const AGES: { value: NonNullable<StartAnswers['age']>; text: string }[] = [
  { value: 2, text: '2' },
  { value: 3, text: '3' },
  { value: 4, text: '4' },
  { value: 5, text: '5 ומעלה' },
]

function TalkPage({ data, nav }: PageProps) {
  const { answers } = startOf(data.child)
  const { age, hears, longest, therapist } = answers
  const save = (change: Partial<StartAnswers>) => nav.attempt(() => updateStart(data.child.id, change))
  const ready = age !== undefined && hears !== undefined && longest !== undefined
  return (
    <PageFrame
      nav={nav}
      title="איך מדברים היום?"
      actions={<Dots step="talk" />}
      footer={
        <>
          {!ready && <span className="foot-note">עונים על שלוש השאלות.</span>}
          <Next disabled={!ready} onClick={() => nav.open({ name: 'start', step: therapist ? 'scenes' : 'signs' })} />
        </>
      }
    >
      <div className="start-question">
        <h2>מה הגיל?</h2>
        <Choice label="גיל" value={age} options={AGES} onChange={(value) => save({ age: value })} />
        {age === 2 && <p className="note">בגיל הזה מילים מהמסך עוברות פחות לדברים אמיתיים. הכי חשוב לשחק באותן מילים גם עם הדבר עצמו.</p>}
      </div>
      <div className="start-question">
        <h2>בקשה פשוטה מובנת בלי שמצביעים? למשל "לשים את הכוס על השולחן"</h2>
        <Choice label="בקשה פשוטה" value={hears} options={HEARS} onChange={(value) => save({ hears: value })} />
      </div>
      <div className="start-question">
        <h2>כמה מילים היו במשפט הכי ארוך ששמעתם השבוע?</h2>
        <LongestChoice value={longest} onChange={(value) => save({ longest: value })} />
        <p className="note">מדברים בבית עוד שפה? גם משפט בשפה הזאת נחשב.</p>
      </div>
    </PageFrame>
  )
}

function SignsPage({ data, nav }: PageProps) {
  const { answers } = startOf(data.child)
  const { any } = findings(answers)
  return (
    <PageFrame
      nav={nav}
      title="כדאי שמישהו יבדוק?"
      about="מסמנים מה שנכון היום. סימן אחד מספיק, וגם דאגה לבדה."
      actions={<Dots step="signs" />}
      footer={
        <>
          <span className="foot-note">לא סימנתם כלום? זה בסדר, ממשיכים.</span>
          <Next onClick={() => nav.open({ name: 'start', step: any ? 'refer' : 'scenes' })} />
        </>
      }
    >
      <div className="start-signs">
        {signsFor(answers.age).map((sign) => (
          <button
            key={sign}
            type="button"
            role="checkbox"
            aria-checked={answers.signs.includes(sign)}
            onClick={() => nav.attempt(() => updateStart(data.child.id, { signs: toggled(answers.signs, sign) as StartAnswers['signs'] }))}
          >
            <span className="start-tick">{answers.signs.includes(sign) && <CheckIcon />}</span>
            {SIGNS[sign]}
          </button>
        ))}
      </div>
    </PageFrame>
  )
}

/** Who to see, and what to bring. `onTheWay`: the plan comes next. */
function ReferPage({ data, nav, onTheWay }: PageProps & { onTheWay?: boolean }) {
  const { answers } = startOf(data.child)
  const found = findingTexts(answers)
  return (
    <PageFrame
      nav={nav}
      title="כדאי לפנות עכשיו"
      about="זה לא אומר שיש קושי. זה אומר שכדאי שמי שמבין בזה יבדוק, ועדיף לא לחכות."
      actions={onTheWay && <Dots step="signs" />}
      footer={
        onTheWay && (
          <>
            <span className="foot-note">אפשר לשחק בינתיים. זה לא במקום בדיקה.</span>
            <Next onClick={() => nav.open({ name: 'start', step: 'scenes' })}>להמשיך בינתיים</Next>
          </>
        )
      }
    >
      {answers.signs.includes('lost') && (
        <p className="notice start-alarm">
          <b>מילים או יכולות נעלמו?</b> פונים לרופא או לרופאה בהקדם, ולא מחכים לתור הרגיל.
        </p>
      )}
      <div className="start-columns">
        <section className="panel">
          <h2>רופא או רופאת ילדים</h2>
          <p>מספרים מה מדאיג, ומבקשים הפניה.</p>
        </section>
        <section className="panel">
          <h2>בדיקת שמיעה מלאה</h2>
          <p>לפי משרד הבריאות היא נדרשת לפני אבחון אצל קלינאית, ולכן כדאי לקבוע אותה קודם.</p>
        </section>
        <section className="panel">
          <h2>קלינאית תקשורת</h2>
          <p>היא זו שמאבחנת, ומחליטה אם צריך טיפול.</p>
        </section>
      </div>
      {found.length > 0 && (
        <section className="panel">
          <h2>מה לספר</h2>
          <ul className="start-list">
            {found.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </section>
      )}
    </PageFrame>
  )
}

/** With fewer cards of their own there is not much to pick from. */
const ENOUGH_OWN = 5

function ScenesPage({ data, nav }: PageProps) {
  const { answers } = startOf(data.child)
  const own = ownWords(wordBook(data.snapshot))
  const choose = (id: SceneId) => nav.attempt(() => updateStart(data.child.id, { scenes: (toggled(answers.scenes, id) as SceneId[]).slice(-2) }))
  const scene = (id: SceneId, name: string, picture: ReactNode) => (
    <button key={id} type="button" className={`start-scene ${answers.scenes.includes(id) ? 'selected' : ''}`} aria-pressed={answers.scenes.includes(id)} onClick={() => choose(id)}>
      <span className="tile-picture">
        {picture}
        {answers.scenes.includes(id) && (
          <span className="tile-check">
            <CheckIcon />
          </span>
        )}
      </span>
      <b>{name}</b>
    </button>
  )
  return (
    <PageFrame
      nav={nav}
      title="מה הכי חשוב ביום שלכם?"
      about="בוחרים אחת או שתיים. הכי טוב משהו שקורה כל יום, או משהו אהוב במיוחד."
      actions={<Dots step="scenes" />}
      footer={<Next disabled={!answers.scenes.length} onClick={() => nav.open({ name: 'start', step: 'words' })} />}
    >
      <div className="start-scenes">
        {SCENES.map((s) => scene(s.id, s.name, <img className="picture" src={libraryUrl(s.picture)} alt="" draggable={false} />))}
        {own.length >= ENOUGH_OWN && scene('own', 'הכרטיסיות שלכם', <WordPicture info={own[0].info} />)}
      </div>
    </PageFrame>
  )
}

export const STATES: Record<WordState, string> = { new: 'לא בטוח', understood: 'מובנת', said: 'גם נאמרת' }

function WordsPage({ data, nav }: PageProps) {
  const start = startOf(data.child)
  const { verbForms } = data.child.settings
  const book = wordBook(data.snapshot)
  const words = sceneWords(start.answers.scenes, book, verbForms)
  const toCheck = wordsToCheck(start, book, verbForms).length
  return (
    <PageFrame
      nav={nav}
      title="מה כבר ברור?"
      about={
        <>
          הקשה מחליפה: <State state="new" /> <State state="understood" /> <State state="said" /> לא מתלבטים, כי אחר כך בודקים ביחד.
        </>
      }
      actions={<Dots step="words" />}
      footer={
        <>
          <button type="button" className="button" onClick={() => nav.open({ name: 'start', step: 'plan' })}>
            {toCheck ? 'לדלג על הבדיקה' : 'לתוכנית'}
          </button>
          {toCheck > 0 && <Next onClick={() => nav.open({ name: 'start', step: 'check' })}>לבדוק ביחד</Next>}
        </>
      }
    >
      <div className="tiles">
        {words.map((w) => {
          const state = stateOf(w, start.answers)
          return <WordTile key={w.key} info={w.info} badge={<State state={state} />} onClick={() => nav.attempt(() => markStart(data.child.id, w.key, nextMark(state)))} />
        })}
      </div>
    </PageFrame>
  )
}

const State = ({ state }: { state: WordState }) => <span className={`badge start-${state}`}>{STATES[state]}</span>
