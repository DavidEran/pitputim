import type { ReactNode } from 'react'
import type { GameId, PlayedGame, RacerId, WorldId } from '../db/types'
import { libraryUrl } from '../library/library'
import { RACERS, turned } from '../theme/worlds'

/** The names, for the parents. */
export const GAME_NAMES: Record<PlayedGame, string> = {
  teach: 'הכרות',
  find: 'מצא',
  race: 'מירוץ',
  memory: 'זיכרון',
  light: 'פנס בחושך',
  bubbles: 'בועות',
  peek: 'מי מסתתר?',
  sort: 'מה שייך לאן?',
  puzzle: 'פאזל',
  reveal: 'גרד וגלה',
  truefalse: 'נכון / לא נכון',
  missing: 'מה חסר?',
  story: 'סיפור',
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

/** A card that lies face down. */
const CardBack = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x="-26" y="-26" width="52" height="52" rx="8" fill="#8a5bc4" stroke="#fff" strokeWidth="4" />
    <text y="11" fill="#fff" fontSize="32" fontWeight="700" textAnchor="middle">
      ?
    </text>
  </g>
)

/** A picture in a soap bubble. */
const Soap = ({ x, y, size, card }: { x: number; y: number; size: number; card: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={size / 2} fill="#ffffff55" stroke="#fff" strokeWidth="3" />
    <Mini x={0} y={0} size={size * 0.68} card={card} />
    <path d={`M${-size * 0.4} ${-size * 0.13}A${size * 0.42} ${size * 0.42} 0 0 1 ${-size * 0.13} ${-size * 0.4}`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </g>
)

const Svg = ({ children }: { children: ReactNode }) => (
  <svg className="art" viewBox="0 0 160 110" aria-hidden="true">
    {children}
  </svg>
)

const PIECE = 'M4 14Q4 8 10 8H24Q29 8 28 3A9 9 0 1 1 44 3Q43 8 48 8H62Q68 8 68 14V28Q68 33 73 32A9 9 0 1 1 73 48Q68 47 68 52V66Q68 72 62 72H10Q4 72 4 66Z'

const LANE = { width: 50, height: 106 }
const SIDE = { green: '#4fa351', orange: '#f29a2e' }
const ROAD = ['#69737d', '#69737d']
/** The same skies as in the game (src/styles/games.css). */
const SKY: Partial<Record<WorldId, [string, string]>> = {
  space: ['#262a63', '#6a68b4'],
  heroes: ['#262a63', '#6a68b4'],
  sea: ['#8fd6f5', '#2f86cc'],
}

/** A lane of the race: a way up to the finish. The racer is `up` from the bottom, and what it passed is in its color. */
function RaceLane({ x, racer, paint, up }: { x: number; racer: RacerId; paint: 'green' | 'orange'; up: number }) {
  const { width, height } = LANE
  const character = RACERS[racer]
  const { Racer, Climber, moves, world } = character
  const [top, bottom] = moves === 'drive' ? ROAD : (SKY[world] ?? ['#93cdf2', '#def1fc'])
  const floor = height - 6 - up
  const middle = width / 2
  // Whoever hops stands on floors. The others follow marks in the middle, nose up.
  const mark = moves === 'drive' ? `M${middle} -4V-11` : moves === 'hop' ? `M7 0H${width - 7}` : `M${middle - 6} 0H${middle + 6}`
  return (
    <g transform={`translate(${x} 2)`}>
      <linearGradient id="race-way" x2="0" y2="1">
        <stop stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
      <clipPath id="race-lane">
        <rect width={width} height={height} rx="9" />
      </clipPath>
      <g clipPath="url(#race-lane)">
        <rect width={width} height={height} fill="url(#race-way)" />
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={(i % 10) * 5} y={Math.floor(i / 10) * 5} width="5" height="5" fill={(i + Math.floor(i / 10)) % 2 ? '#2c3136' : '#fff'} />
        ))}
      </g>
      {[0, 18, 36, 54, 72].map((at) => (
        <path key={at} d={mark} transform={`translate(0 ${height - 6 - at})`} stroke={at <= up ? SIDE[paint] : '#fff'} strokeWidth="4" strokeLinecap="round" />
      ))}
      <rect width={width} height={height} rx="9" fill="none" stroke={SIDE[paint]} strokeWidth="3" />
      {Climber ? (
        moves === 'drive' ? (
          <Climber paint={paint} x={middle - 16} y={floor - 51} width={32} height={51} />
        ) : (
          <Climber paint={paint} x={middle - 23} y={floor - 46} width={46} height={46} />
        )
      ) : !turned(character) ? (
        <Racer paint={paint} x={middle - 21} y={floor - 28} width={42} height={26} />
      ) : (
        <g transform={`rotate(90 ${middle} ${floor - 24})`}>
          <Racer paint={paint} x={middle - 24} y={floor - 39} width={48} height={30} />
        </g>
      )}
    </g>
  )
}

/** What each game's button shows. The child knows the games by these pictures. */
export function GameArt({ game, racer }: { game: GameId; racer: RacerId }) {
  switch (game) {
    case 'teach':
      return (
        <Svg>
          <Mini x={72} y={53} size={92} turn={-4} card="flower" />
          <g transform="translate(119 78)">
            <circle r="27" fill="#3a8fd6" stroke="#fff" strokeWidth="5" />
            <path d="M-15 -5H-8L1 -13V13L-8 5H-15Z" fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
            <path d="M7 -7A10 10 0 0 1 7 7M12 -13A19 19 0 0 1 12 13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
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
          <RaceLane x={24} racer={racer} paint="orange" up={0} />
          <RaceLane x={86} racer={racer} paint="green" up={36} />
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
    case 'memory':
      return (
        <Svg>
          <Mini x={52} y={36} size={52} turn={-5} card="cat" />
          <CardBack x={110} y={34} turn={4} />
          <CardBack x={50} y={82} turn={5} />
          <Mini x={110} y={80} size={52} turn={-4} card="cat" />
        </Svg>
      )
    case 'light':
      return (
        <Svg>
          <clipPath id="light-spot">
            <circle cx="62" cy="48" r="39" />
          </clipPath>
          <rect x="8" y="3" width="144" height="102" rx="16" fill="#1d2350" />
          <g clipPath="url(#light-spot)">
            <rect width="160" height="110" fill="#fff0b8" />
            <Mini x={62} y={48} size={62} turn={-5} card="fish" />
          </g>
          <circle cx="62" cy="48" r="39" fill="none" stroke="#ffe27a" strokeWidth="4" />
          <g transform="translate(116 80) rotate(33)">
            <path d="M-24 -13L-8 -8V8L-24 13Z" fill="#ffd75e" />
            <rect x="-9" y="-8" width="36" height="16" rx="5" fill="#e2503f" />
            <circle cx="6" cy="0" r="3.4" fill="#fff" />
          </g>
        </Svg>
      )
    case 'bubbles':
      return (
        <Svg>
          <Soap x={44} y={62} size={74} card="car" />
          <Soap x={112} y={38} size={62} card="banana" />
          <circle cx="98" cy="90" r="11" fill="#ffffff40" stroke="#fff" strokeWidth="3" />
          <circle cx="132" cy="90" r="7" fill="#ffffff40" stroke="#fff" strokeWidth="2.5" />
          <circle cx="76" cy="16" r="7" fill="#ffffff40" stroke="#fff" strokeWidth="2.5" />
        </Svg>
      )
    case 'peek':
      return (
        <Svg>
          <Mini x={80} y={55} size={100} card="dog" />
          {[0, 1, 2, 5, 6, 7, 8].map((i) => {
            const [x, y] = [38 + (i % 3) * 28.4, 13 + Math.floor(i / 3) * 28.4]
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect width="27" height="27" rx="6" fill={i % 2 ? '#ffc53d' : '#f29a2e'} stroke="#fff" strokeWidth="2" />
                <text x="13.5" y="20" fill="#fff" fontSize="18" fontWeight="700" textAnchor="middle">
                  ?
                </text>
              </g>
            )
          })}
        </Svg>
      )
    case 'sort':
      return (
        <Svg>
          <Mini x={44} y={30} size={48} turn={-8} card="apple" />
          <Mini x={116} y={30} size={48} turn={8} card="shirt" />
          {[44, 116].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M-29 62H29L23 98Q22 104 16 104H-16Q-22 104 -23 98Z" fill="#e0a55c" />
              <path d="M-26 74H26M-24 87H24M-12 64L-9 102M12 64L9 102" stroke="#b97c37" strokeWidth="3" strokeLinecap="round" />
              <rect x="-33" y="55" width="66" height="12" rx="6" fill="#c98a42" />
            </g>
          ))}
        </Svg>
      )
    case 'truefalse':
      return (
        <Svg>
          <circle cx="111" cy="56" r="35" fill="#3f9a4a" stroke="#fff" strokeWidth="6" />
          <path d="m95 57 11 11 21-23" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="47" cy="56" r="35" fill="#e0594d" stroke="#fff" strokeWidth="6" />
          <path d="m35 44 24 24M59 44 35 68" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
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
    case 'story':
      // First an egg, then a chick, and in the end a rooster: from right to left.
      return (
        <Svg>
          <rect x="2" y="24" width="156" height="62" rx="12" fill="#ffffff55" />
          <Mini x={131} y={55} size={48} card="egg" />
          <Mini x={80} y={55} size={48} card="chick" />
          <Mini x={29} y={55} size={48} card="rooster" />
          {[106, 55].map((x) => (
            <path key={x} d={`M${x + 4} 48L${x - 4} 55L${x + 4} 62`} fill="none" stroke="#fff" strokeWidth="5.500" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </Svg>
      )
  }
}
