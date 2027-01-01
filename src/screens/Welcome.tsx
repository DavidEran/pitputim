import { useEffect, useState, type ReactNode } from 'react'
import { CONTACT } from '../contact'
import { ICON, LINK, NAME, TRIAL } from '../platform/address'
import { isInsideApp, isNotSafari, type DeviceKind } from '../platform/device'
import { copyText, shareLink } from '../platform/share'
import { AddStep, IconStep, ShareStep } from '../ui/InstallArt'

/** Opens the app. On a slow network that takes a moment. */
interface Enter {
  opening: boolean
  open: () => void
}

/** The first page for whoever got a link (spec §5.5): what this is, for whom, and what to do next on this device. */
export function Welcome({ device, onEnter }: { device: DeviceKind; onEnter: () => Promise<void> }) {
  const [opening, setOpening] = useState(false)
  const enter: Enter = {
    opening,
    open: () => {
      setOpening(true)
      void onEnter()
    },
  }
  return (
    <main className={`welcome on-${device}`}>
      <header className="welcome-top">
        <div className="welcome-name">
          <h1>
            <img src={ICON} alt="" width="76" height="76" />
            {NAME}
          </h1>
          <p className="welcome-lead">משחקי מילים בעברית, שמשחקים יחד</p>
          {TRIAL && <p className="welcome-notice">כאן מנסים גרסה חדשה לפני שהיא עולה לכולם. הנתונים כאן נפרדים מהאפליקציה הרגילה.</p>}
        </div>
        <figure className="welcome-pad">
          <Shot name="main" alt="המסך הראשי של פטפוטים, עם 12 משחקים" />
        </figure>
        <div className="welcome-about">
          <p>
            לילדים בגיל 3 עד 6 שצריכים עוד תרגול במילים ובמשפטים. מקליטים את המילים בקול שלכם, משחקים, ומדברים על מה שרואים.
          </p>
          <p className="welcome-free">בחינם, בלי פרסומות ובלי חשבון.</p>
          {device === 'other' && <Begin {...enter} />}
          {device === 'phone' && <Elsewhere {...enter} />}
        </div>
      </header>
      {device === 'ipad' && <Install {...enter} />}
      <section className="welcome-inside">
        <h2>מה יש בפנים</h2>
        <ul>
          <Inside name="record" title="בקול שלכם">
            מקליטים כל מילה פעם אחת, והאפליקציה משמיעה אתכם.
          </Inside>
          <Inside name="games" title="12 משחקים קצרים">
            מירוץ, זיכרון, פאזל, בועות ועוד. כמה דקות כל אחד.
          </Inside>
          <Inside name="story" title="סיפורים בשלוש תמונות">
            שומעים, מסדרים ומספרים.
          </Inside>
          <Inside name="album" title="אלבום מדבקות">
            מדביקים יחד, ושואלים: על הגג או ליד העץ?
          </Inside>
        </ul>
      </section>
      <section className="welcome-know">
        <h2>כדאי לדעת</h2>
        <ul>
          <li>
            <b>הכול נשאר אצלכם.</b> השמות, התמונות וההקלטות נשמרים רק במכשיר שלכם, ושום דבר לא נשלח לאף אחד.
          </li>
          <li>
            <b>משחקים עם הורה ליד.</b> האפליקציה אומרת את המילה, ואת כל השאר אומרים אתם.
          </li>
          <li>
            <b>זה תרגול לבית.</b> פטפוטים לא מאבחנת, ולא מחליפה קלינאית תקשורת.
          </li>
        </ul>
        <p className="welcome-more">
          {CONTACT && <a href={CONTACT.href}>{CONTACT.text}</a>}
          <a href="https://github.com/DavidEran/pitputim" target="_blank" rel="noreferrer">
            קוד פתוח ב-GitHub
          </a>
        </p>
      </section>
    </main>
  )
}

const OPENING = 'רק רגע…'

const Shot = ({ name, alt = '', lazy = false }: { name: string; alt?: string; lazy?: boolean }) => (
  <img src={`${import.meta.env.BASE_URL}welcome/${name}.webp`} alt={alt} width="1133" height="744" loading={lazy ? 'lazy' : undefined} />
)

const Inside = ({ name, title, children }: { name: string; title: string; children: ReactNode }) => (
  <li>
    <Shot name={name} lazy />
    <h3>{title}</h3>
    <p>{children}</p>
  </li>
)

/** An iPad in a browser: three steps to the home screen, where the data is safe and the app fills the screen. */
function Install({ opening, open }: Enter) {
  return (
    <section className="welcome-install">
      <h2>מתחילים בשלושה צעדים</h2>
      {isNotSafari(navigator.userAgent) && (
        <p className="welcome-notice">
          <b>הכי פשוט ב-Safari.</b> מעתיקים את הקישור ופותחים אותו שם. <SendLink copy>העתקת הקישור</SendLink>
        </p>
      )}
      <ol>
        <li>
          <ShareStep />
          <h3>מקישים על כפתור השיתוף</h3>
          <p>הוא למעלה, בסרגל של Safari. לא רואים אותו? הוא בתוך שלוש הנקודות.</p>
        </li>
        <li>
          <AddStep />
          <h3>בוחרים "הוספה למסך הבית"</h3>
          <p>אם צריך, גוללים קצת למטה ברשימה. ואז מקישים "הוסף".</p>
        </li>
        <li>
          <IconStep />
          <h3>פותחים מהאייקון החדש</h3>
          <p>מעכשיו פטפוטים נפתחת כמו כל אפליקציה, גם בלי אינטרנט.</p>
        </li>
      </ol>
      <p className="welcome-try">
        <button type="button" className="link-button" disabled={opening} onClick={open}>
          {opening ? OPENING : 'לנסות קודם כאן, בלי להתקין'}
        </button>
        <small>מה שעושים כאן נשמר בנפרד, ולא עובר לאייקון.</small>
      </p>
    </section>
  )
}

interface InstallEvent extends Event {
  prompt(): Promise<unknown>
}

/** A tablet or a computer: it can start here. Some browsers also offer to install it with one tap. */
function Begin({ opening, open }: Enter) {
  const [install, setInstall] = useState<InstallEvent>()
  useEffect(() => {
    const offer = (e: Event) => {
      e.preventDefault()
      setInstall(e as InstallEvent)
    }
    const done = () => setInstall(undefined)
    window.addEventListener('beforeinstallprompt', offer)
    window.addEventListener('appinstalled', done)
    return () => {
      window.removeEventListener('beforeinstallprompt', offer)
      window.removeEventListener('appinstalled', done)
    }
  }, [])
  return (
    <div className="welcome-do">
      {isInsideApp(navigator.userAgent) && (
        <p className="welcome-notice">
          <b>כדי שההקלטות יישמרו, פותחים בדפדפן.</b> הדף פתוח עכשיו בתוך אפליקציה אחרת. <SendLink copy>העתקת הקישור</SendLink>
        </p>
      )}
      <button type="button" className="button primary wide" disabled={opening} onClick={open}>
        {opening ? OPENING : 'מתחילים'}
      </button>
      {install && (
        <button type="button" className="button" onClick={() => void install.prompt().finally(() => setInstall(undefined))}>
          להתקין במכשיר
        </button>
      )}
      <small>עובדת בכל טאבלט, וגם במחשב.</small>
    </div>
  )
}

/** A phone is too small for the games. It can send the link to where they fit, and whoever wants to can still look in. */
function Elsewhere({ opening, open }: Enter) {
  return (
    <div className="welcome-do panel">
      <h2>פותחים במסך גדול</h2>
      <p>המשחקים עובדים בכל טאבלט, וגם במחשב. בטלפון התמונות קטנות מדי.</p>
      <SendLink>לשלוח את הקישור</SendLink>
      <small>למשל אליכם בוואטסאפ או במייל, ומשם פותחים בטאבלט.</small>
      <button type="button" className="link-button" disabled={opening} onClick={open}>
        {opening ? OPENING : 'לפתוח בכל זאת בטלפון'}
      </button>
    </div>
  )
}

/** Opens the share sheet with the link, or only copies it. */
function SendLink({ copy = false, children }: { copy?: boolean; children: ReactNode }) {
  const [said, setSaid] = useState('')
  async function send() {
    const outcome = copy ? await copyText(LINK) : await shareLink('פטפוטים: משחקי מילים בעברית', LINK)
    setSaid(outcome === 'copied' ? 'הקישור הועתק.' : outcome === 'failed' ? `לא הצלחנו לשלוח. זו הכתובת: ${LINK}` : '')
  }
  return (
    <>
      <button type="button" className="button primary" onClick={() => void send()}>
        {children}
      </button>
      {said && (
        <span className="welcome-said" role="status">
          {said}
        </span>
      )}
    </>
  )
}
