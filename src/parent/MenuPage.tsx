import type { ReactNode } from 'react'
import {
  BackupIcon,
  CardsIcon,
  ChartIcon,
  HomeIcon,
  MicIcon,
  ParentIcon,
  SettingsIcon,
  SignpostIcon,
  StoryIcon,
} from '../ui/icons'
import { chooseChild } from '../db/store'
import { DAYS_TO_CHECK, daysPlayed, startOf, wordBook } from '../engine/start'
import { UpdateBanner } from '../ui/UpdateBanner'
import { allWords, countCards, withoutRecording } from './data'
import type { Page, PageProps } from './nav'
import { Choice } from './parts'
import { GOALS } from './startText'

export function MenuPage({ data, nav, needRefresh, update }: PageProps & { needRefresh: boolean; update: () => void }) {
  const { child, children, sets, backupDue } = data
  // Who chose to say the words in the games knows that there is no recording.
  const silent = child.settings.readyVoice ? withoutRecording(allWords(data)) : []
  const { plan, checks } = startOf(child)
  const planDays = plan ? daysPlayed(data.snapshot, plan, wordBook(data.snapshot)) : 0
  const checked = plan !== undefined && (checks.at(-1)?.ts ?? 0) >= plan.madeAt
  const planNote = !plan
    ? 'אילו מילים לתרגל, ובאיזה משחק להתחיל כל אחת'
    : checked
      ? 'הבדיקה נעשתה. אפשר להכין את התוכנית הבאה'
      : planDays >= DAYS_TO_CHECK
        ? 'הגיע הזמן לבדוק מה נלמד'
        : `${GOALS[plan.goal]} · ${planDays} מתוך ${DAYS_TO_CHECK} ימי משחק עד הבדיקה`
  const item = (icon: ReactNode, title: string, note: string, page: Page) => (
    <button type="button" className="menu-item" onClick={() => nav.open(page)}>
      <span className="menu-icon">{icon}</span>
      <span>
        <b>{title}</b>
        <small>{note}</small>
      </span>
    </button>
  )
  return (
    <main className="page">
      <header className="page-head">
        <h1>אזור ההורים</h1>
        <div className="page-actions">
          <button type="button" className="button primary" onClick={nav.exit}>
            <HomeIcon /> למסך המשחקים
          </button>
        </div>
      </header>
      <div className="page-body">
        <UpdateBanner needRefresh={needRefresh} update={update} />
        {silent.length > 0 && (
          <div className="banner">
            <span>
              {silent.length === 1 ? 'לכרטיסייה אחת אין הקלטה' : `ל-${silent.length} כרטיסיות אין הקלטה`}. בלי הקלטה, אתם
              אומרים אותה במשחק.
            </span>
            <button
              type="button"
              className="button"
              onClick={() => nav.open({ name: 'record', wordIds: silent.map((w) => w.word.id) })}
            >
              <MicIcon /> להקליט
            </button>
          </div>
        )}
        {backupDue && (
          <div className="banner">
            <span>הגיע הזמן לשמור גיבוי. הכרטיסיות וההקלטות נמצאות רק במכשיר הזה.</span>
            <button type="button" className="button" onClick={() => nav.open({ name: 'backup' })}>
              <BackupIcon /> לגיבוי
            </button>
          </div>
        )}
        {plan && !checked && planDays >= DAYS_TO_CHECK && (
          <div className="banner">
            <span>שיחקתם {planDays} ימים במילים של התוכנית. הגיע הזמן לבדוק מה נלמד.</span>
            <button type="button" className="button" onClick={() => nav.open({ name: 'start', step: 'overview' })}>
              <SignpostIcon /> לבדיקה
            </button>
          </div>
        )}
        {children.length > 1 && (
          <div className="toolbar">
            <span>ההתקדמות וההגדרות של:</span>
            <Choice
              label="מי משחק"
              value={child.id}
              options={children.map((c) => ({ value: c.id, text: c.name || 'בלי שם' }))}
              onChange={(id) => nav.attempt(() => chooseChild(id))}
            />
          </div>
        )}
        <nav className="menu">
          {item(
            <CardsIcon />,
            'כרטיסיות',
            sets.length ? `${sets.length === 1 ? 'סט אחד' : `${sets.length} סטים`} · ${countCards(allWords(data).map((w) => w.word))}` : 'ציורים מוכנים או צילום',
            sets.length ? { name: 'sets' } : { name: 'library' },
          )}
          {item(<StoryIcon />, 'סיפורים', 'שלוש תמונות ברצף: שומעים, מסדרים ומספרים. אפשר גם מהתמונות שלכם', { name: 'stories' })}
          {item(<SignpostIcon />, 'מאיפה מתחילים?', planNote, { name: 'start', step: plan ? 'overview' : 'intro' })}
          {item(<ChartIcon />, 'התקדמות', 'מה כבר מזוהה היטב, מה לתרגל עכשיו, ויומן של כל המשחקים', { name: 'progress' })}
          {item(<ParentIcon />, 'ילדים', 'שם, ומה אוהבים: מכוניות, חלל, חיות… אפשר גם כמה ילדים', { name: 'children' })}
          {item(<SettingsIcon />, 'הגדרות', 'זכר או נקבה, ואורך המשחקים', { name: 'settings' })}
          {item(<BackupIcon />, 'גיבוי ושחזור', 'שמירת הכול בקובץ', { name: 'backup' })}
        </nav>
      </div>
    </main>
  )
}
