import { FromAbove, Shine, Vehicle, Wheel } from './frame'
import type { RacerProps } from './paint'

/** The other vehicles. Like the truck, they face left. In the race, whatever has wheels or wings is seen from above. */

export const Helicopter = (props: RacerProps) => (
  <Vehicle
    {...props}
    shadow={false}
    draw={(c, url, pane) => (
      <>
        <path d="M112 186L100 216M206 186L216 216" stroke="#59636d" strokeWidth="8" strokeLinecap="round" />
        <path d="M56 206Q58 218 74 218H252" stroke="#3b434a" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M344 104L358 62Q361 54 370 54H382Q391 54 389 63L376 116Z" fill={url('rear')} />
        <path d="M38 140C38 94 82 66 140 66H200C234 66 250 86 256 106L362 98Q376 97 376 110V114Q376 124 364 127L254 154C242 180 216 190 182 190H104C62 190 38 170 38 140Z" fill={url('body')} />
        <path d="M40 150H258L254 156C240 181 216 190 182 190H104C68 190 44 174 40 150Z" fill={c.dark} opacity="0.4" />
        <Shine d="M150 74H196Q222 75 236 92" width={6} opacity={0.45} />
        {pane('M52 138C52 104 84 80 124 80Q132 80 132 88V134Q132 142 124 142H56Q52 142 52 138Z', [58, 76, 78])}
        <rect x="146" y="80" width="58" height="62" rx="12" fill={url('glass')} />
        {!props.driver && <Shine d="M74 126Q80 104 100 96" />}
        <Shine d="M160 122L178 94" />
        <path d="M212 78V150M139 78V150" stroke={c.dark} strokeWidth="3" opacity="0.35" />
        <rect x="190" y="156" width="16" height="5" rx="2.500" fill="#fff" opacity="0.8" />
        <path d="M140 68L150 48H184L194 68Z" fill={url('metal')} />
        <rect x="161" y="30" width="12" height="20" fill="#59636d" />
        <g className="rotor">
          <rect x="16" y="24" width="302" height="11" rx="5.500" fill="#3b434a" />
          <path d="M22 29.500H66M268 29.500H312" stroke="#ffd75e" strokeWidth="11" strokeLinecap="round" />
        </g>
        <circle cx="167" cy="29" r="11" fill="#59636d" />
        <g transform="translate(366 86) scale(0.85)">
          <path className="wheel" d="M0 -30V30M-30 0H30" stroke="#3b434a" strokeWidth="7" strokeLinecap="round" transform="rotate(28)" />
          <circle r="7" fill="#8b96a0" />
        </g>
        <circle cx="50" cy="166" r="8" fill="#ffd75e" stroke="#fff" strokeWidth="3" />
      </>
    )}
  />
)

export const Plane = (props: RacerProps) => (
  <Vehicle
    {...props}
    shadow={false}
    draw={(c, url, pane) => (
      <>
        <path d="M238 104L262 58Q265 52 272 52H292Q299 52 298 60L292 108Z" fill={c.dark} />
        <path d="M294 98L334 34Q338 28 346 28H372Q381 28 379 38L366 108Z" fill={url('rear')} />
        <Shine d="M318 82L344 42" width={6} opacity={0.4} />
        <path d="M22 142C26 110 78 90 140 90H308L366 98Q382 100 379 114C372 152 318 176 240 176H122C62 176 18 166 22 142Z" fill={url('white')} />
        <path d="M24 148C60 156 330 158 372 130C356 160 306 176 240 176H122C68 176 26 168 24 148Z" fill={c.mid} />
        {props.driver ? (
          pane('M54 128C66 102 96 82 126 82Q138 82 138 92V124Q138 134 128 134H60Q50 135 54 128Z', [72, 76, 62])
        ) : (
          <>
            {pane('M58 124C72 106 94 100 114 100Q120 100 120 106V122Q120 128 114 128H62Q54 129 58 124Z')}
            <Shine d="M80 120L92 107" />
          </>
        )}
        {[158, 190, 222, 254, 286].map((x) => (
          <circle key={x} cx={x} cy="118" r="11" fill={url('glass')} stroke="#c3ced5" strokeWidth="3" />
        ))}
        <path d="M320 106H374L394 124Q398 131 389 131H352Z" fill={c.mid} />
        <path d="M144 146H232L306 208Q312 216 301 216H266Q258 216 251 212Z" fill={url('body')} />
        <Shine d="M164 152L262 210" opacity={0.45} />
        <rect x="166" y="178" width="62" height="28" rx="14" fill={url('metal')} />
        <ellipse cx="172" cy="192" rx="7" ry="13" fill="#2c3136" />
        <Shine d="M34 152Q42 160 56 158" width={4} opacity={0.8} />
      </>
    )}
  />
)

export const PlaneFromAbove = (props: RacerProps) => (
  <FromAbove
    {...props}
    wide
    draw={(c, body) => (
      <>
        {/* the engines, under the wings */}
        {[104, 270].map((x) => (
          <g key={x}>
            <rect x={x} y="166" width="26" height="52" rx="12" fill="#59636d" />
            <rect x={x + 3} y="162" width="20" height="12" rx="6" fill="#2c3136" />
          </g>
        ))}
        <path d="M176 146L18 244Q8 251 8 262V272Q8 281 18 277L176 236ZM224 146L382 244Q392 251 392 262V272Q392 281 382 277L224 236Z" fill={body} />
        <path d="M20 262L176 214M380 262L224 214" stroke={c.dark} strokeWidth="7" opacity="0.4" />
        <path d="M184 316L112 358Q106 362 106 369V376Q106 383 113 381L186 366ZM216 316L288 358Q294 362 294 369V376Q294 383 287 381L214 366Z" fill={c.dark} />
        <path d="M200 10C226 32 234 66 234 108V282C234 328 218 366 200 392C182 366 166 328 166 282V108C166 66 174 32 200 10Z" fill="#f3f7f9" />
        <path d="M200 10C226 32 234 66 234 108V282C234 328 218 366 200 392Z" fill="#cfd9e0" opacity="0.55" />
        <path d="M178 62Q200 46 222 62L218 82Q200 72 182 82Z" fill="#8fc3de" />
        <Shine d="M190 62L188 71" width={4} opacity={0.8} />
        <path d="M200 286L210 322L205 392H195L190 322Z" fill={c.mid} />
        <path d="M166 128H234V144H166Z" fill={c.mid} />
      </>
    )}
  />
)

const LADDER = [122, 150, 178, 206, 234, 262, 290, 318, 346, 372].map((x) => `M${x} 52V74`).join('')

export const FireTruck = (props: RacerProps) => (
  <Vehicle
    {...props}
    draw={(c, url, pane) => (
      <>
        <rect x="26" y="182" width="350" height="18" rx="6" fill={url('metal')} />
        <g transform="rotate(-4 250 64)">
          <path d="M104 52H386M104 74H386" stroke="#c9d3d9" strokeWidth="8" strokeLinecap="round" />
          <path d={LADDER} stroke="#9fb0ba" strokeWidth="6" />
        </g>
        <rect x="300" y="66" width="34" height="26" rx="6" fill="#59636d" />
        <rect x="146" y="78" width="20" height="16" rx="4" fill="#59636d" />
        <path d="M128 100Q128 90 138 90H364Q376 90 376 102V188H128Z" fill={url('body')} />
        <Shine d="M138 97H362" opacity={0.45} />
        {[
          [142, 48],
          [200, 92],
          [304, 48],
        ].map(([x, w]) => (
          <g key={x}>
            <rect x={x} y="108" width={w} height="46" rx="5" fill="#dfe6ea" />
            <path d={[118, 127, 136, 145].map((y) => `M${x + 4} ${y}h${w - 8}`).join('')} stroke="#aebac2" strokeWidth="3" />
          </g>
        ))}
        <g transform="translate(246 131)" stroke="#c98a14" strokeWidth="3">
          <circle r="19" fill="#f7c948" />
          <circle r="11" fill="none" />
          <circle r="4" fill="#59636d" stroke="none" />
        </g>
        <path d="M128 160H376V172H128Z" fill="#ffd75e" />
        <rect x="362" y="174" width="14" height="12" rx="3" fill="#ffd75e" />
        <path d="M22 188V128Q22 118 26 109L44 74Q50 64 62 64H118Q128 64 128 74V188Z" fill={url('body')} />
        {props.driver ? (
          pane('M36 120L54 84Q57 79 63 79H110Q115 79 115 84V122H39Q34 122 36 120Z', [44, 71, 64])
        ) : (
          <>
            {pane('M36 120L54 84Q57 79 63 79H76V122H39Q34 122 36 120Z')}
            {pane('M86 79H110Q115 79 115 84V122H86Z')}
            <Shine d="M46 114L60 86M94 116L104 86" />
          </>
        )}
        <path d="M81 126V182" stroke={c.dark} strokeWidth="3" opacity="0.5" />
        <rect x="90" y="132" width="16" height="5" rx="2.500" fill="#fff" opacity="0.85" />
        <path d="M22 160H128V172H22Z" fill="#ffd75e" />
        <rect x="58" y="50" width="24" height="15" rx="7" fill="#3b8fd6" />
        <rect x="86" y="50" width="24" height="15" rx="7" fill="#7cc0f0" />
        <rect x="16" y="142" width="16" height="15" rx="6" fill="#fff3c4" stroke="#fff" strokeWidth="3" />
        <rect x="14" y="184" width="62" height="14" rx="6" fill="#59636d" />
        <path d="M23 98Q10 98 10 108V120" fill="none" stroke="#59636d" strokeWidth="5" strokeLinecap="round" />
        {[86, 256, 322].map((x) => (
          <g key={x}>
            <path d={`M${x - 36} 196A36 36 0 0 1 ${x + 36} 196Z`} fill="#3b434a" />
            <Wheel x={x} />
          </g>
        ))}
      </>
    )}
  />
)

export const FireTruckFromAbove = (props: RacerProps) => (
  <FromAbove
    {...props}
    draw={(c, body) => (
      <>
        <rect x="46" y="22" width="172" height="372" rx="30" fill="#000" opacity="0.16" />
        {[58, 248, 304].flatMap((y) => [34, 194].map((x) => <rect key={`${x} ${y}`} x={x} y={y} width="22" height="44" rx="8" fill="#2c3136" />))}
        <path d="M50 62L26 52M200 62L224 52" stroke="#2c3136" strokeWidth="7" strokeLinecap="round" />
        <path d="M22 44V66M228 44V66" stroke="#2c3136" strokeWidth="12" strokeLinecap="round" />
        <rect x="58" y="10" width="134" height="24" rx="10" fill="#59636d" />
        <path d="M72 14H94M156 14H178" stroke="#ffd75e" strokeWidth="12" strokeLinecap="round" />
        {/* the cab, with the blue lights */}
        <path d="M50 124V50Q50 20 80 20H170Q200 20 200 50V124Z" fill={body} />
        <path d="M64 56Q125 28 186 56L176 84Q125 70 74 84Z" fill="#8fc3de" />
        <Shine d="M84 58L78 73M100 53L94 69" width={6} opacity={0.75} />
        <rect x="70" y="92" width="50" height="18" rx="9" fill="#3b8fd6" />
        <rect x="130" y="92" width="50" height="18" rx="9" fill="#7cc0f0" />
        <path d="M70 124H180V136H70Z" fill="#59636d" />
        {/* the body, with the ladder on it */}
        <rect x="42" y="134" width="166" height="256" rx="14" fill={body} />
        <path d="M58 140V384M192 140V384" stroke="#ffd75e" strokeWidth="10" />
        <path d="M46 380H204" stroke={c.dark} strokeWidth="10" opacity="0.5" />
        <rect x="88" y="306" width="74" height="58" rx="12" fill="#59636d" />
        <path d="M100 60V352M150 60V352" stroke="#c9d3d9" strokeWidth="11" strokeLinecap="round" />
        <path d={[88, 122, 156, 190, 224, 258, 292, 326].map((y) => `M100 ${y}H150`).join('')} stroke="#9fb0ba" strokeWidth="9" />
      </>
    )}
  />
)

/** A wheel with a profile that is seen from the side. */
const TractorWheel = ({ x, y, r, teeth }: { x: number; y: number; r: number; teeth: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="wheel">
      {Array.from({ length: teeth }, (_, i) => (
        <rect key={i} x={-r * 0.11} y={-r * 1.05} width={r * 0.22} height={r * 0.3} rx={r * 0.05} fill="#23272b" transform={`rotate(${(i * 360) / teeth})`} />
      ))}
      <circle r={r * 0.92} fill="#2c3136" />
      <circle r={r * 0.56} fill="#f7c948" />
      <circle r={r * 0.42} fill="#e3ad2f" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={r * 0.28 * Math.cos((a * Math.PI) / 180)} cy={r * 0.28 * Math.sin((a * Math.PI) / 180)} r={r * 0.05} fill="#8a6413" />
      ))}
      <circle r={r * 0.13} fill="#8a6413" />
    </g>
  </g>
)

export const Tractor = (props: RacerProps) => (
  <Vehicle
    {...props}
    draw={(c, url, pane) => (
      <>
        <rect x="100" y="42" width="13" height="66" rx="5" fill={url('metal')} />
        <rect x="96" y="36" width="21" height="12" rx="6" fill="#3b434a" />
        <g fill="#cfd8dd" opacity="0.85">
          <circle cx="118" cy="22" r="9" />
          <circle cx="134" cy="13" r="7" />
        </g>
        <path d="M70 172H270V196H70Z" fill={url('metal')} />
        {pane('M196 116V46H312L330 124V150H196Z', [212, 50, 88])}
        <path d={`M200 116V46M312 46L332 132${props.driver ? '' : 'M256 46V120'}`} stroke={c.dark} strokeWidth="9" strokeLinecap="round" fill="none" />
        {!props.driver && <Shine d="M214 104L232 62M272 104L286 66" />}
        <path d="M184 34Q184 26 194 26H314Q326 26 328 36L330 46Q331 52 324 52H190Q184 52 184 46Z" fill={url('body')} />
        <Shine d="M198 33H306" opacity={0.45} />
        <path d="M42 128Q42 104 66 104H200Q210 104 210 114V182H62Q42 182 42 162Z" fill={url('body')} />
        <Shine d="M64 112H194" width={6} opacity={0.45} />
        <path d="M42 156H210V182H62Q42 182 42 162Z" fill={c.dark} opacity="0.35" />
        <path d="M122 124V148M138 124V148M154 124V148M170 124V148" stroke={c.dark} strokeWidth="6" strokeLinecap="round" opacity="0.55" />
        <path d="M44 122Q50 118 58 120V152H42V130Z" fill="#3b434a" />
        <circle cx="66" cy="126" r="9" fill="#ffd75e" stroke="#fff" strokeWidth="3" />
        <path d="M206 150C212 108 246 92 284 92C330 92 356 122 360 158L340 164C330 128 312 112 284 112S236 126 228 158Z" fill={url('rear')} />
        <TractorWheel x={290} y={170} r={64} teeth={18} />
        <TractorWheel x={96} y={198} r={36} teeth={14} />
      </>
    )}
  />
)

/** The profile of a wheel from above. */
const treads = (x: number, y: number, w: number, h: number, n: number) =>
  Array.from({ length: n }, (_, i) => `M${x} ${y + ((i + 0.5) * h) / n}h${w}`).join('')

export const TractorFromAbove = (props: RacerProps) => (
  <FromAbove
    {...props}
    draw={(c, body) => (
      <>
        <rect x="62" y="24" width="140" height="350" rx="26" fill="#000" opacity="0.14" />
        <path d="M46 96H204M30 300H220" stroke="#59636d" strokeWidth="16" />
        {[
          [34, 58, 34, 80, 5],
          [182, 58, 34, 80, 5],
          [10, 222, 52, 156, 8],
          [188, 222, 52, 156, 8],
        ].map(([x, y, w, h, n]) => (
          <g key={`${x} ${y}`}>
            <rect x={x} y={y} width={w} height={h} rx="12" fill="#2c3136" />
            <path d={treads(x + 5, y, w - 10, h, n)} stroke="#4b545c" strokeWidth="6" strokeLinecap="round" />
          </g>
        ))}
        {/* the hood */}
        <rect x="82" y="22" width="86" height="190" rx="18" fill={body} />
        <path d="M94 24H156" stroke="#3b434a" strokeWidth="12" strokeLinecap="round" />
        <path d="M88 40H94M156 40H162" stroke="#ffd75e" strokeWidth="14" strokeLinecap="round" />
        <path d="M108 66H142M108 84H142M108 102H142M108 120H142" stroke={c.dark} strokeWidth="7" strokeLinecap="round" opacity="0.5" />
        <circle cx="150" cy="156" r="12" fill="#3b434a" />
        <circle cx="150" cy="156" r="6" fill="#8b96a0" />
        {/* the cab, between the large wheels */}
        <path d="M66 206H184L190 226H60Z" fill="#8fc3de" />
        <path d="M60 236Q34 236 34 262V330H60ZM190 236Q216 236 216 262V330H190Z" fill={c.dark} />
        <rect x="56" y="220" width="138" height="140" rx="20" fill={body} />
        <Shine d="M76 238V338" width={9} opacity={0.45} />
        <path d="M72 352H84M166 352H178" stroke="#e2453c" strokeWidth="10" strokeLinecap="round" />
      </>
    )}
  />
)
