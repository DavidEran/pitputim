import { CONTINUE_KEY } from '../platform/device'

/** Spec §4: shown on an iPad that isn't running from the home screen. */
export function InstallGuide({ onContinue }: { onContinue: () => void }) {
  function continueInBrowser() {
    sessionStorage.setItem(CONTINUE_KEY, '1')
    onContinue()
  }

  return (
    <main className="install-guide">
      <img className="install-icon" src={`${import.meta.env.BASE_URL}icon.svg`} alt="" />
      <h1>מוסיפים את פטפוטים למסך הבית</h1>
      <ol>
        <li>מקישים על כפתור השיתוף של Safari.</li>
        <li>בוחרים בהוספה למסך הבית.</li>
        <li>פותחים את פטפוטים מהאייקון החדש.</li>
      </ol>
      <p className="install-note">ב-Safari האפליקציה שומרת מידע בנפרד ומתחילה ריקה.</p>
      <button type="button" className="link-button" onClick={continueInBrowser}>
        להמשיך בכל זאת ב-Safari
      </button>
    </main>
  )
}
