/** The sticker album, as a button picture and as the place the new sticker flies to. */
export function AlbumArt() {
  return (
    <svg viewBox="0 0 120 100" className="art" aria-hidden="true">
      <path d="M60 20C44 8 24 8 8 14V86C24 80 44 80 60 92C76 80 96 80 112 86V14C96 8 76 8 60 20Z" fill="#fff" stroke="#e5578c" strokeWidth="6" strokeLinejoin="round" />
      <path d="M60 22V90" stroke="#e5578c" strokeWidth="5" />
      <path d="m33 30 5.500 11 12 1.700-8.700 8.500 2 12L33 57.500 22.200 63.200l2-12-8.700-8.500 12-1.700z" fill="#ffc53d" transform="translate(1 -1)" />
      <circle cx="87" cy="38" r="12" fill="#5bb8e8" />
      <path d="M87 78C74 69 74 58 81 58Q86 58 87 63Q88 58 93 58C100 58 100 69 87 78Z" fill="#f2574b" />
    </svg>
  )
}
