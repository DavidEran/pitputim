import { LongPressButton } from '../ui/LongPressButton'
import { PARENT_HOLD_MS } from '../ui/longPress'

/** The child's main screen (spec §5.1). Phase 0 has no cards yet, so it shows the empty state. */
export function MainScreen({ onOpenParent }: { onOpenParent: () => void }) {
  return (
    <main className="main-screen">
      <LongPressButton
        ms={PARENT_HOLD_MS}
        onLongPress={onOpenParent}
        label="אזור ההורים"
        className="parent-button pulse"
      >
        🔒
      </LongPressButton>
      <div className="empty-state">
        <div className="empty-art" aria-hidden="true">
          🚛
        </div>
        <p className="parent-hint">הוסיפו כרטיסיות באזור ההורים</p>
      </div>
    </main>
  )
}
