/** Spec §4: covers the app in portrait. Shown by CSS only on touch screens. */
export function PortraitOverlay() {
  return (
    <div className="portrait-overlay" role="alert">
      <div className="portrait-art" aria-hidden="true">
        🔄
      </div>
      <p>סובבו את האייפד</p>
    </div>
  )
}
