import type { SVGProps } from 'react'
import type { AvatarLook, Cloth } from '../db/types'

/** The figure of the child (spec §12): large flat shapes and a small face, so it is clear in the window of a truck too. */

type Shades = { name: string; mid: string; dark: string }

export const SKINS: Record<AvatarLook['skin'], Shades> = {
  light: { name: 'בהיר', mid: '#f8d5b8', dark: '#eab38c' },
  tan: { name: 'שזוף', mid: '#eab98f', dark: '#d2956a' },
  brown: { name: 'חום', mid: '#c98d5f', dark: '#ab7045' },
  dark: { name: 'כהה', mid: '#8a5836', dark: '#6b4127' },
}

/** `dark` is the shine here: hair is darker than its shine. */
export const HAIR_COLORS: Record<AvatarLook['hairColor'], Shades> = {
  black: { name: 'שחור', mid: '#2b2422', dark: '#4d413c' },
  brown: { name: 'חום', mid: '#6a4126', dark: '#875a3a' },
  blond: { name: 'בלונדיני', mid: '#e3ad4c', dark: '#f2cb7c' },
  red: { name: 'ג׳ינג׳י', mid: '#c25a28', dark: '#de7f45' },
}

export const CLOTHS: Record<Cloth, Shades> = {
  red: { name: 'אדום', mid: '#e5635a', dark: '#c44a42' },
  orange: { name: 'כתום', mid: '#f39b3a', dark: '#d67d1e' },
  yellow: { name: 'צהוב', mid: '#f7c948', dark: '#dca82b' },
  green: { name: 'ירוק', mid: '#57b06a', dark: '#3f9152' },
  teal: { name: 'טורקיז', mid: '#43b3ac', dark: '#2f928c' },
  blue: { name: 'כחול', mid: '#4c95d9', dark: '#3577b8' },
  purple: { name: 'סגול', mid: '#9a78cf', dark: '#7b59b1' },
  pink: { name: 'ורוד', mid: '#f08bb0', dark: '#d2658f' },
}

export const FIRST_AVATAR: AvatarLook = {
  skin: 'tan',
  hair: 'short',
  hairColor: 'brown',
  glasses: 'none',
  glassesColor: 'blue',
  hat: 'none',
  hatColor: 'red',
  shirt: 'plain',
  shirtColor: 'green',
}

/** On the head. A hat goes over it. */
const TOP = 'M48 100C36 48 64 24 100 24S164 48 152 100C152 88 150 78 142 70C116 80 82 76 66 62C56 72 50 84 48 100Z'

/** What is behind the head, and what is on it. Under a hat, nothing sticks out at the top. */
function hairOf(hair: AvatarLook['hair'], { mid, dark: shine }: Shades, hidden: boolean) {
  const line = (d: string, width = 7) => <path d={d} stroke={shine} strokeWidth={width} strokeLinecap="round" fill="none" />
  const plain = (
    <>
      <path d={TOP} fill={mid} />
      {line('M62 48C74 36 92 32 108 34')}
    </>
  )
  switch (hair) {
    case 'short':
      return { top: plain }
    case 'spiky':
      return {
        top: hidden ? (
          plain
        ) : (
          <>
            <path
              d="M47 100C40 84 38 72 42 58L30 50L46 42L40 22L62 28L66 8L84 20L98 4L110 20L130 8L136 27L158 22L154 42L170 50L158 58C162 72 160 84 153 100C152 88 150 80 144 72L128 78L116 68L100 80L84 68L72 78L58 70C52 80 49 88 47 100Z"
              fill={mid}
              stroke={mid}
              strokeWidth="6"
              strokeLinejoin="round"
            />
            {line('M62 46C72 36 82 32 94 31')}
          </>
        ),
      }
    case 'curls': {
      const all = [[52, 78, 17], [50, 56, 18], [64, 38, 19], [86, 28, 20], [110, 27, 20], [133, 37, 19], [149, 55, 18], [148, 78, 17], [76, 50, 18], [100, 46, 18], [124, 50, 18]]
      return {
        top: (
          <>
            {(hidden ? [[46, 90, 15], [50, 76, 17], [150, 76, 17], [154, 90, 15]] : all).map(([x, y, r]) => (
              <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={mid} />
            ))}
            {!hidden && line('M58 50a10 10 0 0 1 12 -10M96 32a10 10 0 0 1 12 -4M132 48a10 10 0 0 1 10 -4', 5)}
          </>
        ),
      }
    }
    case 'long':
      return {
        back: <path d="M40 92C34 44 62 22 100 22S166 44 160 92L166 158Q168 170 154 170H46Q32 170 34 158Z" fill={mid} />,
        top: (
          <>
            <path d="M46 96C42 52 66 28 100 28S158 52 154 96C146 84 136 66 128 56C108 74 74 80 58 78C52 84 48 90 46 96Z" fill={mid} />
            {line('M66 48C78 38 92 34 106 36')}
          </>
        ),
      }
    case 'pony':
      return {
        back: (
          <g transform={hidden ? 'translate(4 26)' : undefined}>
            <path d="M146 44C182 30 194 72 184 104C180 120 164 122 166 108C170 88 162 72 144 66Z" fill={mid} />
            <circle cx="150" cy="52" r="9" fill={CLOTHS.red.mid} />
          </g>
        ),
        top: plain,
      }
    case 'buns':
      return {
        back: (
          <g transform={hidden ? 'translate(0 54)' : undefined}>
            <circle cx={hidden ? 36 : 50} cy="40" r="21" fill={mid} />
            <circle cx={hidden ? 164 : 150} cy="40" r="21" fill={mid} />
            {!hidden && line('M40 34Q46 26 54 28M140 34Q146 26 154 28', 6)}
          </g>
        ),
        top: (
          <>
            <path d="M46 98C40 50 66 26 100 26S160 50 154 98C150 76 128 62 100 58C72 62 50 76 46 98Z" fill={mid} />
            {line('M100 30V54', 3)}
          </>
        ),
      }
  }
}

function hatOf(hat: AvatarLook['hat'], { mid, dark }: Shades) {
  switch (hat) {
    case 'none':
      return null
    case 'cap':
      return (
        <>
          <path d="M44 78C42 38 68 18 100 18S158 38 156 78Z" fill={mid} />
          <path d="M34 80Q100 54 166 80Q170 92 158 90Q100 72 42 90Q30 92 34 80Z" fill={dark} />
          <circle cx="100" cy="18" r="6" fill={dark} />
        </>
      )
    case 'beanie':
      return (
        <>
          <circle cx="100" cy="17" r="16" fill={dark} />
          <path d="M44 74C42 36 68 20 100 20S158 36 156 74Z" fill={mid} />
          <rect x="38" y="62" width="124" height="24" rx="12" fill={dark} />
          <path d="M58 68V80M74 68V80M90 68V80M106 68V80M122 68V80M138 68V80" stroke={mid} strokeWidth="5" strokeLinecap="round" />
        </>
      )
    case 'helmet':
      return (
        <>
          <path d="M42 78C40 36 66 16 100 16S160 36 158 78Z" fill={mid} />
          <path d="M100 14V56M70 24Q64 42 64 66M130 24Q136 42 136 66" stroke={dark} strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M28 82Q30 70 46 70H154Q170 70 172 82Q174 92 160 90Q100 80 40 90Q26 92 28 82Z" fill={dark} />
          <path d="M100 32L122 40V56Q120 70 100 76Q80 70 78 56V40Z" fill="#f7c948" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
          <path d="M100 44C108 52 110 56 108 61A9 9 0 0 1 92 61C91 56 98 52 100 44Z" fill="#e5635a" />
        </>
      )
    case 'crown':
      return (
        <>
          <path d="M54 62L46 18L74 38L100 8L126 38L154 18L146 62Q100 50 54 62Z" fill="#f7c948" stroke="#f7c948" strokeWidth="6" strokeLinejoin="round" />
          <path d="M53 58Q100 45 147 58L145 70Q100 57 55 70Z" fill="#dca82b" />
          <circle cx="100" cy="36" r="7" fill={mid} />
          <circle cx="70" cy="46" r="5" fill={mid} />
          <circle cx="130" cy="46" r="5" fill={mid} />
        </>
      )
    case 'bow':
      return (
        <g transform="translate(132 36) rotate(16)">
          <path d="M0 0L-30 -19Q-37 -21 -36 -13V13Q-37 21 -30 19ZM0 0L30 -19Q37 -21 36 -13V13Q37 21 30 19Z" fill={mid} stroke={mid} strokeWidth="4" strokeLinejoin="round" />
          <path d="M-6 -3L-24 -9M-6 3L-24 9M6 -3L24 -9M6 3L24 9" stroke={dark} strokeWidth="4" strokeLinecap="round" />
          <rect x="-9" y="-11" width="18" height="22" rx="8" fill={dark} />
        </g>
      )
  }
}

function glassesOf(glasses: AvatarLook['glasses'], { dark }: Shades) {
  if (glasses === 'none') return null
  const sides = <path d="M62 98L50 95M138 98L150 95" fill="none" strokeLinecap="round" />
  return (
    <g fill="#fff" fillOpacity="0.22" stroke={dark} strokeWidth="5" strokeLinejoin="round">
      {glasses === 'round' ? (
        <>
          <circle cx="79" cy="101" r="17" />
          <circle cx="121" cy="101" r="17" />
          <path d="M96 99Q100 95 104 99" fill="none" />
        </>
      ) : glasses === 'square' ? (
        <>
          <rect x="61" y="87" width="35" height="28" rx="6" />
          <rect x="104" y="87" width="35" height="28" rx="6" />
          <path d="M96 97H104" fill="none" />
        </>
      ) : (
        <>
          <path d="M60 90H140L137 106Q134 117 122 117T105 101H95Q90 117 78 117T63 106Z" fill="#2f3640" fillOpacity="0.92" />
          <path d="M70 97L78 108M112 97L120 108" stroke="#fff" strokeWidth="4" strokeOpacity="0.55" strokeLinecap="round" />
        </>
      )}
      {sides}
    </g>
  )
}

const STAR = 'm100 165 5.500 11 12 1.700-8.700 8.500 2 12-10.800-5.700-10.800 5.700 2-12-8.700-8.500 12-1.700z'

function shirtOf(shirt: AvatarLook['shirt'], { mid }: Shades) {
  return (
    <>
      <path d="M24 202C24 164 52 152 76 149H124C148 152 176 164 176 202Z" fill={mid} />
      {shirt === 'stripes' && <path d="M34 176H166M29 194H171" stroke="#fff" strokeWidth="8" opacity="0.8" />}
      {shirt === 'star' && <path d={STAR} fill="#fff" />}
    </>
  )
}

/** With sleeves: the shoulders alone don't look like a shirt. */
function wholeShirt(shirt: AvatarLook['shirt'], { mid, dark }: Shades) {
  return (
    <>
      <path d="M42 8Q60 24 78 8L112 26L100 54L88 48V98H32V48L20 54L8 26Z" fill={mid} stroke={mid} strokeWidth="6" strokeLinejoin="round" />
      <path d="M42 8Q60 28 78 8" stroke={dark} strokeWidth="6" strokeLinecap="round" fill="none" />
      {shirt === 'stripes' && <path d="M32 56H88M32 76H88" stroke="#fff" strokeWidth="8" opacity="0.8" />}
      {shirt === 'star' && <path transform="translate(-40 -118)" d={STAR} fill="#fff" />}
    </>
  )
}

/** `happy`: with an open mouth, for a celebration. Whatever this version doesn't know is drawn as in the first figure. */
export function Avatar({
  look,
  happy,
  className = '',
  ...place
}: { look: AvatarLook; happy?: boolean; className?: string } & Pick<SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height'>) {
  const skin = SKINS[look.skin] ?? SKINS.tan
  const cloth = (color: Cloth) => CLOTHS[color] ?? CLOTHS.green
  const covered = ['cap', 'beanie', 'helmet'].includes(look.hat)
  const hair = hairOf(look.hair, HAIR_COLORS[look.hairColor] ?? HAIR_COLORS.brown, covered)
  return (
    <svg className={`avatar ${className}`} viewBox="0 0 200 200" aria-hidden="true" {...place}>
      {hair?.back}
      {shirtOf(look.shirt, cloth(look.shirtColor))}
      <path d="M84 128H116V150Q100 166 84 150Z" fill={skin.dark} />
      <circle cx="50" cy="100" r="11" fill={skin.mid} />
      <circle cx="150" cy="100" r="11" fill={skin.mid} />
      <rect x="50" y="42" width="100" height="104" rx="48" fill={skin.mid} />
      {[80, 120].map((x) => (
        <ellipse key={x} cx={x} cy="102" rx="5.200" ry="6.400" fill="#2d2320" />
      ))}
      {[68, 132].map((x) => (
        <ellipse key={x} cx={x} cy="119" rx="9" ry="6.500" fill="#ee7d6c" opacity="0.38" />
      ))}
      {happy ? (
        <>
          <path d="M84 117H116Q114 136 100 136T84 117Z" fill="#7d2d27" />
          <path d="M87 117H113V121Q100 124 87 121Z" fill="#fff" />
        </>
      ) : (
        <path d="M86 119Q100 133 114 119" stroke="#8a3f33" strokeWidth="4.500" strokeLinecap="round" fill="none" />
      )}
      {hair?.top}
      {hatOf(look.hat, cloth(look.hatColor))}
      {glassesOf(look.glasses, cloth(look.glassesColor))}
    </svg>
  )
}

/** One part alone, for its button. */
export function AvatarPart({ part, look }: { part: 'hair' | 'glasses' | 'hat' | 'shirt'; look: AvatarLook }) {
  const box = { hair: '24 0 152 130', glasses: '44 62 112 78', hat: '24 0 152 100', shirt: '0 0 120 104' }[part]
  return (
    <svg className="avatar-part" viewBox={box} aria-hidden="true">
      {part === 'hair' && hairOf(look.hair, HAIR_COLORS[look.hairColor] ?? HAIR_COLORS.brown, false)?.top}
      {part === 'glasses' && glassesOf(look.glasses === 'none' ? 'round' : look.glasses, CLOTHS[look.glassesColor] ?? CLOTHS.blue)}
      {part === 'hat' && hatOf(look.hat === 'none' ? 'cap' : look.hat, CLOTHS[look.hatColor] ?? CLOTHS.red)}
      {part === 'shirt' && wholeShirt(look.shirt, CLOTHS[look.shirtColor] ?? CLOTHS.green)}
    </svg>
  )
}
