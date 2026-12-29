const FINGERS = ['M-21-8L-34-54', 'M-8-14L-14-70', 'M7-14L9-70', 'M21-8L31-56']

/** Somebody listens: a hand behind the ear, and sound on its way in. Now is the time to say the word (spec §8.5). */
export function Listener() {
  return (
    <svg className="listener" viewBox="40 44 380 292" aria-hidden="true">
      <g fill="none" stroke="#2f8fd8" strokeWidth="9" strokeLinecap="round">
        <path className="sound" d="M410 82Q376 128 410 174" />
        <path className="sound" d="M388 96Q364 128 388 160" />
        <path className="sound" d="M367 111Q354 128 367 145" />
      </g>
      <path d="M322 250L300 190" stroke="#f6d3ac" strokeWidth="31" />
      <path
        d="M76 306C82 262 122 236 175 236C222 236 256 256 270 288C290 300 300 270 298 232L341 226C350 290 330 334 284 334H102C84 334 74 324 76 306Z"
        fill="#45a79b"
      />
      <g transform="translate(303 172)rotate(8)" fill="none" strokeLinecap="round">
        {FINGERS.map((d) => (
          <path key={d} d={d} stroke="#d9a97c" strokeWidth="25" />
        ))}
        {FINGERS.map((d) => (
          <path key={d} d={d} stroke="#f6d3ac" strokeWidth="19" />
        ))}
        <path d="M-32-10C-32-30 32-30 32-10C34 18 20 34 0 34C-20 34-34 18-32-10Z" fill="#f6d3ac" />
      </g>
      <g transform="rotate(7 175 246)">
        <g fill="#9c683f">
          <circle cx="82" cy="162" r="33" />
          <circle cx="268" cy="162" r="37" />
          <path d="M175 60C236 60 268 102 268 154C268 214 230 246 175 246C120 246 82 214 82 154C82 102 114 60 175 60Z" />
        </g>
        <g fill="#f2bfa0">
          <circle cx="82" cy="162" r="19" />
          <circle cx="270" cy="162" r="22" />
        </g>
        <path
          d="M175 122C186 98 246 98 248 146C249 166 240 174 240 190C240 222 210 236 175 236C140 236 110 222 110 190C110 174 101 166 102 146C104 98 164 98 175 122Z"
          fill="#f6d3ac"
        />
        <g fill="#f3b196">
          <ellipse cx="124" cy="188" rx="14" ry="10" />
          <ellipse cx="226" cy="188" rx="14" ry="10" />
        </g>
        <g fill="#33231c">
          <ellipse cx="146" cy="150" rx="12" ry="15.5" />
          <ellipse cx="206" cy="150" rx="12" ry="15.5" />
        </g>
        <g fill="#fff">
          <circle cx="151" cy="144" r="4.8" />
          <circle cx="211" cy="144" r="4.8" />
        </g>
        <g fill="#8a5a3c">
          <ellipse cx="168" cy="181" rx="4" ry="3" />
          <ellipse cx="184" cy="181" rx="4" ry="3" />
        </g>
        <path d="M158 205Q176 218 194 205" fill="none" stroke="#8a4b3c" strokeWidth="5.5" strokeLinecap="round" />
      </g>
    </svg>
  )
}
