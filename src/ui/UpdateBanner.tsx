/** Spec §4: the update prompt appears only in the parent area, never during play. */
export function UpdateBanner({ needRefresh, update }: { needRefresh: boolean; update: () => void }) {
  if (!needRefresh) return null
  return (
    <div className="update-banner" role="status">
      <span>יש גרסה חדשה</span>
      <button type="button" className="button" onClick={update}>
        עדכון
      </button>
    </div>
  )
}
