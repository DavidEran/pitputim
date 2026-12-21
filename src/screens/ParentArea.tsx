import { UpdateBanner } from '../ui/UpdateBanner'

/** The parent area (spec §5.4). Phase 0 has only the diagnostics; Phase 1 adds the rest of the menu. */
export function ParentArea({
  onBack,
  onOpenDiagnostics,
  needRefresh,
  update,
}: {
  onBack: () => void
  onOpenDiagnostics: () => void
  needRefresh: boolean
  update: () => void
}) {
  return (
    <main className="parent-screen">
      <header className="parent-header">
        <h1>אזור ההורים</h1>
        <p className="version">
          גרסה {__APP_VERSION__} ({__BUILD_SHA__})
        </p>
      </header>
      <UpdateBanner needRefresh={needRefresh} update={update} />
      <nav className="parent-menu">
        <button type="button" className="menu-item" onClick={onOpenDiagnostics}>
          בדיקת התאמה לאייפד
        </button>
        <button type="button" className="menu-item secondary" onClick={onBack}>
          חזרה למסך הראשי
        </button>
      </nav>
    </main>
  )
}
