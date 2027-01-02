import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { audio } from '../audio/audio'
import { saveShowed } from '../db/store'
import type { StartAnswers } from '../db/types'
import {
  answered,
  CHECK,
  checkOf,
  daysPlayed,
  picturesFor,
  questionsLeft,
  shownBy,
  startCheck,
  startOf,
  wordBook,
  wordsToCheck,
  wordsToFind,
  type Book,
  type StartWord,
} from '../engine/start'
import { loadClips } from '../game/media'
import { paintsOf } from '../game/players'
import { PAINT } from '../theme/paint'
import { askAbout, thing, wordItself } from '../ui/ask'
import { ChildRacer } from '../ui/ChildRacer'
import { Confetti } from '../game/Confetti'
import { EarIcon } from '../ui/icons'
import type { ParentData } from './data'
import { useWork, type PageProps } from './nav'
import { PageFrame, WordPicture } from './parts'
import { Dots, LongestChoice } from './startParts'

/** A tap this soon after the pictures changed was meant for the ones before. */
const TOO_SOON_MS = 350
/** How long the chosen picture is marked before the next question. */
const CHOSEN_MS = 550

type Showed = Record<string, boolean>

/** The check before a plan. */
export function FirstCheckPage({ data, nav }: PageProps) {
  const [{ book, words }] = useState(() => {
    const book = wordBook(data.snapshot)
    return { book, words: wordsToCheck(startOf(data.child), book, data.child.settings.verbForms) }
  })
  const [showed, setShowed] = useState<Showed | null>(null)
  const done = (found: Showed) => {
    setShowed(found)
    nav.attempt(() => saveShowed(data.child.id, found))
  }
  if (showed) {
    const found = Object.values(showed).filter(Boolean).length
    return (
      <PageFrame
        nav={nav}
        title="בודקים יחד"
        actions={<Dots step="check" />}
        footer={
          <button type="button" className="button primary wide" onClick={() => nav.swap({ name: 'start', step: 'plan' })}>
            לתוכנית
          </button>
        }
      >
        <WellDone data={data} text={found === 0 ? '' : found === 1 ? 'מילה אחת זוהתה פעמיים. ' : `${found} מילים זוהו פעמיים. `} />
      </PageFrame>
    )
  }
  return <FindWords data={data} nav={nav} book={book} words={words} onDone={done} first />
}

const WellDone = ({ data, text }: { data: ParentData; text: string }) => (
  <div className="start-well-done">
    <Confetti emoji={['⭐', '🎉']} />
    <span>
      <ChildRacer child={data.child} />
    </span>
    <h2>כל הכבוד!</h2>
    <p>{text}לפי זה נקבע איפה כל מילה מתחילה.</p>
  </div>
)

/** The words are found among four pictures, every one twice. No V and no X: nothing is taught here, and nobody is helped. */
function FindWords({ data, nav, book, words, onDone, first }: PageProps & { book: Book; words: StartWord[]; onDone: (showed: Showed) => void; first?: boolean }) {
  const [check, setCheck] = useState(() => startCheck(words, Math.random))
  const [begun, setBegun] = useState(false)
  const [chosen, setChosen] = useState<string | null>(null)
  const [clips, setClips] = useState<Map<string, Blob>>()
  const places = useRef<number[]>([])
  const shownAt = useRef(0)
  const waiting = useRef<number>(undefined)
  useEffect(() => {
    void loadClips(words.map((w) => w.info.word)).then(setClips, () => setClips(new Map()))
    return () => {
      window.clearTimeout(waiting.current)
      audio.stop()
    }
  }, [words])

  const target = check.queue[0] === undefined ? undefined : book.get(check.queue[0])
  const cards = useMemo(
    () => (target ? picturesFor(target, words, book, data.child.settings.verbForms, places.current, Math.random) : []),
    // Dealt once for every question.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [check],
  )
  const clip = target && clips?.get(target.info.word.id)
  const say = () => clip && void audio.playClip(clip)
  useEffect(() => {
    if (!begun) return
    shownAt.current = Date.now()
    say()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [begun, check])

  const silent = clips ? words.filter((w) => !clips.has(w.info.word.id)).length : 0
  const total = check.answered + questionsLeft(check)

  function answer(key: string | null) {
    if (chosen !== null || !target || (key && Date.now() - shownAt.current < TOO_SOON_MS)) return
    const next = answered(check, key === target.key, Math.random)
    setChosen(key ?? '')
    waiting.current = window.setTimeout(
      () => {
        setChosen(null)
        if (next.queue.length) setCheck(next)
        else onDone(shownBy(next))
      },
      key ? CHOSEN_MS : 0,
    )
  }

  if (!begun) {
    return (
      <PageFrame
        nav={nav}
        title="בודקים יחד"
        actions={first && <Dots step="check" />}
        footer={
          <button type="button" className="button primary wide" disabled={!clips} onClick={() => setBegun(true)}>
            מתחילים
          </button>
        }
      >
        <div className="start-how">
          <span className="start-how-picture">
            <ChildRacer child={data.child} />
          </span>
          <ul className="start-list">
            <li>
              <b>יושבים יחד.</b> בכל פעם יש {CHECK.pictures} תמונות ומילה אחת, ומקישים על התמונה המתאימה.
            </li>
            <li>
              <b>{silent === words.length ? 'אתם אומרים את המילה.' : silent ? 'ההקלטה אומרת את המילה, ואם אין הקלטה, אתם.' : 'ההקלטה אומרת את המילה.'}</b> היא כתובה למעלה,
              ואפשר לחזור עליה.
            </li>
            <li>
              <b>לא עוזרים ולא מתקנים.</b> גם האפליקציה לא מראה V או X. אחרת לא יודעים מה באמת ברור.
            </li>
            <li>
              <b>אין תשובה?</b> מקישים "לא יודעים" וממשיכים. זה בסדר גמור.
            </li>
          </ul>
        </div>
      </PageFrame>
    )
  }

  return (
    <PageFrame
      nav={nav}
      title={
        <span className="start-ask">
          {clip && (
            <button type="button" className="start-ear" aria-label="לשמוע שוב" onClick={say}>
              <EarIcon />
            </button>
          )}
          {!clip && <small>אומרים:</small>} {target?.info.word.label}
        </span>
      }
      footer={
        <>
          {/* The second check decides about the plan, so it is done to the end or not at all. */}
          {first && (
            <button type="button" className="button" onClick={() => onDone(shownBy(check))} disabled={!check.answered || chosen !== null}>
              מספיק להיום
            </button>
          )}
          <span className="foot-note" />
          <button type="button" className="button wide" disabled={chosen !== null} onClick={() => answer(null)}>
            לא יודעים
          </button>
        </>
      }
    >
      <div className="start-check">
        <div className="way start-way" role="img" aria-label={`${check.answered} מתוך ${total}`} style={{ '--at': check.answered / total, '--paint': PAINT[paintsOf(data.child.settings).child].mid } as CSSProperties}>
          <span className="way-flag" />
          <span className="way-racer">
            <ChildRacer child={data.child} />
          </span>
        </div>
        <div className="start-four" key={check.answered}>
          {cards.map((w, i) => (
            <button
              key={w.key}
              type="button"
              className={`card ${chosen === w.key ? 'start-chosen' : ''}`}
              data-key={w.key}
              aria-label={`תמונה ${i + 1}`}
              onPointerDown={() => answer(w.key)}
            >
              <span className="card-face">
                <WordPicture info={w.info} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </PageFrame>
  )
}

type Said = 'now' | 'home' | 'not'
const SAID: { value: Said; text: string }[] = [
  { value: 'now', text: 'נאמרה עכשיו' },
  { value: 'home', text: 'לא עכשיו, אבל נאמרת בבית' },
  { value: 'not', text: 'עוד לא' },
]

/** The check after some days of play: finding the words that were new, and then saying all of them. */
export function AgainPage({ data, nav }: PageProps) {
  // Everything as it was when the check began: what it saves must not change its own questions.
  const [{ start, book, toFind, toSay, days }] = useState(() => {
    const start = startOf(data.child)
    const book = wordBook(data.snapshot)
    const { fresh, earlier } = wordsToFind(start, book)
    return {
      start,
      book,
      toFind: [...fresh, ...earlier],
      toSay: (start.plan?.fresh ?? []).flatMap((k) => book.get(k) ?? []),
      days: start.plan ? daysPlayed(data.snapshot, start.plan, book) : 0,
    }
  })
  const [showed, setShowed] = useState<Showed | null>(toFind.length ? null : {})
  const [said, setSaid] = useState<{ key: string; how: Said }[]>([])
  const [longest, setLongest] = useState<StartAnswers['longest']>(start.answers.longest)
  const [saving, work] = useWork(nav)
  const { plan } = start
  if (!plan) return null
  if (!showed) return <FindWords data={data} nav={nav} book={book} words={toFind} onDone={setShowed} />

  const word = toSay[said.length]
  if (word) {
    return (
      <PageFrame
        nav={said.length ? { back: () => setSaid(said.slice(0, -1)) } : nav}
        title={`עכשיו אומרים · ${said.length + 1} מתוך ${toSay.length}`}
        about={`מראים את התמונה, שואלים "${askAbout(word.info.word, word.info.images.at(-1))}" ומחכים. לא אומרים את ${thing(word.info.word)} קודם.`}
      >
        <div className="start-say" key={word.key}>
          <span className="start-say-picture">
            <WordPicture info={word.info} />
          </span>
          <div className="start-say-side">
            <p className="note">
              {thing(word.info.word)}: {wordItself(word.info.word)}. גם אם זה יצא קצת אחרת, זה נחשב.
            </p>
            {SAID.map(({ value, text }) => (
              <button key={value} type="button" className="button wide" onClick={() => setSaid([...said, { key: word.key, how: value }])}>
                {text}
              </button>
            ))}
          </div>
        </div>
      </PageFrame>
    )
  }

  const spoken = said.filter((x) => x.how !== 'not').map((x) => x.key)
  return (
    <PageFrame
      nav={{ back: () => setSaid(said.slice(0, -1)) }}
      title="ושאלה אחרונה"
      footer={
        <button
          type="button"
          className="button primary wide"
          disabled={saving || longest === undefined}
          onClick={() =>
            work(async () => {
              await saveShowed(data.child.id, showed, checkOf(plan, showed, spoken, days, Date.now()), longest)
              nav.lead({ name: 'start', step: 'overview' }, { name: 'start', step: 'result' })
            })
          }
        >
          לראות מה יצא
        </button>
      }
    >
      <div className="start-question">
        <h2>כמה מילים היו במשפט הכי ארוך ששמעתם השבוע?</h2>
        <LongestChoice value={longest} onChange={setLongest} />
        <p className="note">לפי זה נקבעת המטרה של התוכנית הבאה.</p>
      </div>
    </PageFrame>
  )
}
