import type { ReactNode } from 'react'
import {
  BackupIcon,
  CardsIcon,
  ChartIcon,
  HomeIcon,
  MicIcon,
  ParentIcon,
  SettingsIcon,
} from '../ui/icons'
import { chooseChild } from '../db/store'
import { UpdateBanner } from '../ui/UpdateBanner'
import { allWords, countWords, withoutRecording } from './data'
import type { Page, PageProps } from './nav'
import { Choice } from './parts'

export function MenuPage({ data, nav, needRefresh, update }: PageProps & { needRefresh: boolean; update: () => void }) {
  const { child, children, sets, backupDue } = data
  const silent = withoutRecording(allWords(data))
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
              {silent.length === 1 ? 'למילה אחת אין הקלטה' : `ל-${silent.length} מילים אין הקלטה`}. בלי הקלטה, אתם
              אומרים את המילה במשחק.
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
            <span>הגיע הזמן לשמור גיבוי. הכרטיסיות וההקלטות נמצאות רק באייפד הזה.</span>
            <button type="button" className="button" onClick={() => nav.open({ name: 'backup' })}>
              <BackupIcon /> לגיבוי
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
            sets.length ? `${sets.length === 1 ? 'סט אחד' : `${sets.length} סטים`} · ${countWords(allWords(data).length)}` : 'ציורים מוכנים או צילום',
            sets.length ? { name: 'sets' } : { name: 'library' },
          )}
          {item(<ChartIcon />, 'התקדמות', 'מה כבר מזוהה היטב, מה לתרגל עכשיו, ויומן של כל המשחקים', { name: 'progress' })}
          {item(<ParentIcon />, 'ילדים', 'שם, ומה אוהבים: מכוניות, חלל, חיות… אפשר גם כמה ילדים', { name: 'children' })}
          {item(<SettingsIcon />, 'הגדרות', 'פעלים בזכר או בנקבה, ואורך המשחקים', { name: 'settings' })}
          {item(<BackupIcon />, 'גיבוי ושחזור', 'שמירת הכול בקובץ', { name: 'backup' })}
        </nav>
      </div>
    </main>
  )
}
