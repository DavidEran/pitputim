import type { ReactNode } from 'react'
import {
  BackupIcon,
  BookIcon,
  CalendarIcon,
  CardsIcon,
  ChartIcon,
  HomeIcon,
  MicIcon,
  SettingsIcon,
  SpeechIcon,
} from '../ui/icons'
import { UpdateBanner } from '../ui/UpdateBanner'
import { allWords, countWords, withoutRecording } from './data'
import type { Page, PageProps } from './nav'

export function MenuPage({ data, nav, needRefresh, update }: PageProps & { needRefresh: boolean; update: () => void }) {
  const { child, sets, backupDue } = data
  const silent = withoutRecording(allWords(data))
  const girl = child.gender === 'girl'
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
        <nav className="menu">
          {item(
            <CardsIcon />,
            'כרטיסיות',
            sets.length ? `${sets.length === 1 ? 'סט אחד' : `${sets.length} סטים`} · ${countWords(allWords(data).length)}` : 'ציורים מוכנים או צילום',
            sets.length ? { name: 'sets' } : { name: 'library' },
          )}
          {item(<ChartIcon />, 'התקדמות', 'מה כבר מוכר ומה עוד קשה', { name: 'progress' })}
          {item(<CalendarIcon />, 'סיכום היום', girl ? 'אילו מילים היא אמרה היום' : 'אילו מילים הוא אמר היום', { name: 'recap' })}
          {item(<SpeechIcon />, girl ? 'שמעתי אותה אומרת' : 'שמעתי אותו אומר', 'מילה שנאמרה מחוץ למשחק', { name: 'heard' })}
          {item(<SettingsIcon />, 'הגדרות', 'משחקים, מילים לתרגול, תקלות', { name: 'settings' })}
          {item(<BackupIcon />, 'גיבוי ושחזור', 'שמירת הכול בקובץ', { name: 'backup' })}
          {item(<BookIcon />, 'איך משחקים יחד', 'כמה עצות קצרות', { name: 'guide' })}
        </nav>
      </div>
    </main>
  )
}
