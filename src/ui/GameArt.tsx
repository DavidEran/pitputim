import type { ReactNode } from 'react'
import type { GameId, WorldId } from '../db/types'
import { libraryUrl } from '../library/library'
import { WorldRacer } from '../theme/worlds'

/** The names, for the parents. */
export const GAME_NAMES: Record<GameId, string> = {
  teach: 'הכרות',
  find: 'מצא',
  race: 'מירוץ',
  puzzle: 'פאזל',
  reveal: 'גרד וגלה',
  truefalse: 'נכון / לא נכון',
  missing: 'מה חסר?',
}

function Mini({ x, y, size, turn = 0, card, children }: { x: number; y: number; size: number; turn?: number; card?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.14} fill="#fff" stroke="#00000018" strokeWidth="1.5" />
      {card && (
        <svg x={-size * 0.43} y={-size * 0.43} width={size * 0.86} height={size * 0.86} viewBox="0 0 100 100">
          <clipPath id={`mini-${card}`}>
            <rect width="100" height="100" rx="11" />
          </clipPath>
          <image href={libraryUrl(card)} width="100" height="100" clipPath={`url(#mini-${card})`} />
        </svg>
      )}
      {children}
    </g>
  )
}

const Svg = ({ children }: { children: ReactNode }) => (
  <svg className="art" viewBox="0 0 160 110" aria-hidden="true">
    {children}
  </svg>
)

const PIECE = 'M4 14Q4 8 10 8H24Q29 8 28 3A9 9 0 1 1 44 3Q43 8 48 8H62Q68 8 68 14V28Q68 33 73 32A9 9 0 1 1 73 48Q68 47 68 52V66Q68 72 62 72H10Q4 72 4 66Z'

/** What each game's button shows. The child knows the games by these pictures. */
export function GameArt({ game, world }: { game: GameId; world: WorldId }) {
  switch (game) {
    case 'teach':
      return (
        <Svg>
          <Mini x={66} y={56} size={86} turn={-5} card="dog" />
          <g fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round">
            <path d="M122 42A20 20 0 0 1 122 70" />
            <path d="M136 30A38 38 0 0 1 136 82" />
          </g>
        </Svg>
      )
    case 'find':
      return (
        <Svg>
          <Mini x={42} y={48} size={58} turn={-8} card="ball" />
          <Mini x={114} y={48} size={58} turn={8} card="shoe" />
          <Mini x={78} y={52} size={64} card="apple" />
          <circle cx="82" cy="54" r="32" fill="#ffffff30" stroke="#34475a" strokeWidth="7" />
          <path d="M106 78L126 98" stroke="#34475a" strokeWidth="11" strokeLinecap="round" />
        </Svg>
      )
    case 'race':
      return (
        <Svg>
          <rect x="4" y="50" width="152" height="7" rx="3.500" fill="#5b6570" />
          <rect x="4" y="101" width="152" height="7" rx="3.500" fill="#5b6570" />
          <path d="M12 8V52" stroke="#5b6570" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(14 8)">
            <rect width="32" height="22" fill="#fff" />
            {[0, 1, 2, 3].flatMap((c) =>
              [0, 1, 2].map((r) =>
                (c + r) % 2 ? null : <rect key={`${c}${r}`} x={c * 8} y={r * 7.34} width="8" height="7.34" fill="#2c3136" />,
              ),
            )}
          </g>
          <WorldRacer world={world} paint="green" x={38} y={5} width={76} height={47.5} />
          <WorldRacer world={world} paint="orange" x={78} y={56} width={76} height={47.5} />
        </Svg>
      )
    case 'puzzle':
      return (
        <Svg>
          <g transform="translate(30 32) rotate(-6)">
            <path d={PIECE} fill="#ffc53d" stroke="#fff" strokeWidth="4" />
          </g>
          <g transform="translate(98 34) rotate(14) scale(.72)">
            <path d={PIECE} fill="#5bb8e8" stroke="#fff" strokeWidth="5" />
          </g>
        </Svg>
      )
    case 'reveal':
      return (
        <Svg>
          <Mini x={72} y={56} size={92} card="car" />
          <path d="M26 20Q24 10 36 11H108Q120 10 118 22L117 44Q106 40 102 50Q96 58 88 50Q78 42 72 54Q64 66 58 78Q50 92 56 101H36Q25 101 26 90Z" fill="#8a5a34" />
          <path d="M36 24Q50 18 62 26M38 44Q46 40 52 46M36 70Q42 66 46 72" stroke="#6c4323" strokeWidth="5" strokeLinecap="round" fill="none" />
          <g transform="translate(112 72) rotate(24)">
            <rect x="-22" y="-14" width="44" height="28" rx="8" fill="#ffd75e" />
            <rect x="-22" y="4" width="44" height="12" rx="6" fill="#4fa351" />
            <circle cx="-9" cy="-4" r="3" fill="#e8b430" />
            <circle cx="6" cy="-7" r="2.500" fill="#e8b430" />
            <circle cx="13" cy="0" r="3" fill="#e8b430" />
          </g>
        </Svg>
      )
    case 'truefalse':
      return (
        <Svg>
          <circle cx="112" cy="56" r="38" fill="#3f9a4a" stroke="#fff" strokeWidth="6" />
          <path d="M94 57L107 70L131 43" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="46" cy="56" r="31" fill="#e2503f" stroke="#fff" strokeWidth="6" />
          <path d="M34 44L58 68M58 44L34 68" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
        </Svg>
      )
    case 'missing':
      return (
        <Svg>
          <Mini x={34} y={56} size={50} turn={-4} card="cat" />
          <Mini x={126} y={56} size={50} turn={4} card="banana" />
          <rect x="53" y="29" width="54" height="54" rx="9" fill="#ffffff55" stroke="#fff" strokeWidth="4.500" strokeDasharray="9 7" />
          <path d="M71 49Q71 40 80 40Q89 40 89 48Q89 54 80 58V63" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          <circle cx="80" cy="73" r="4.300" fill="#fff" />
        </Svg>
      )
  }
}
