/** The child's main screen (spec §5.1). Phase 0 has no cards yet, so it shows the empty state. */
export function MainScreen({ onOpenParent }: { onOpenParent: () => void }) {
  return (
    <main className="main-screen">
      <button
        type="button"
        className="parent-button pulse"
        aria-label="אזור ההורים"
        onClick={onOpenParent}
      >
        🔒
      </button>
      <div className="empty-state">
        <div className="empty-art" aria-hidden="true">
          🚛
        </div>
        <p className="parent-hint">הוסיפו כרטיסיות באזור ההורים</p>
      </div>
    </main>
  )
}
