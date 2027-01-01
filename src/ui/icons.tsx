import type { ReactNode } from 'react'

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

export const EarIcon = () => (
  <Icon>
    <path d="M7 9a5.500 5.500 0 0 1 11 0c0 4-3.500 4.500-3.500 8a3.500 3.500 0 0 1-6.300 2" />
    <path d="M10 9.500a2.500 2.500 0 1 1 4 2c-1 .8-1.500 1.200-1.500 2.500" />
    <path d="M4 6.500C3 8.500 3 11 4 13" />
  </Icon>
)
export const PauseIcon = () => (
  <Icon>
    <path d="M9 6v12M15 6v12" strokeWidth="3.4" />
  </Icon>
)
export const PlayIcon = () => (
  <Icon>
    <path d="M16.500 5.500v13L6 12z" fill="currentColor" />
  </Icon>
)
export const SoundIcon = () => (
  <Icon>
    <path d="M13 5v14l-5-4H4V9h4z" fill="currentColor" />
    <path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11" />
  </Icon>
)
export const HomeIcon = () => (
  <Icon>
    <path d="M4 11.500 12 5l8 6.500M6.500 10v9h11v-9M10.500 19v-5h3v5" />
  </Icon>
)
export const ParentIcon = () => (
  <Icon>
    <circle cx="9" cy="7.500" r="3.200" />
    <path d="M3.500 19.500c0-4 2.200-6.500 5.500-6.500s5.500 2.500 5.500 6.500" />
    <circle cx="17" cy="11.500" r="2.200" />
    <path d="M16.800 15.700c2.400 0 3.700 1.500 3.700 3.800" />
  </Icon>
)
export const CheckIcon = () => (
  <Icon>
    <path d="m5 12.500 5 5L19.500 7" strokeWidth="3.2" />
  </Icon>
)
export const CrossIcon = () => (
  <Icon>
    <path d="m6.500 6.500 11 11M17.500 6.500l-11 11" strokeWidth="3.2" />
  </Icon>
)
export const MicIcon = () => (
  <Icon>
    <rect x="9" y="3.500" width="6" height="11" rx="3" fill="currentColor" />
    <path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v2.500" />
  </Icon>
)
/** Points back, to the right in Hebrew. */
export const BackIcon = () => (
  <Icon>
    <path d="m9.500 5.500 6.500 6.500-6.500 6.500" />
  </Icon>
)
export const RotateIcon = () => (
  <Icon>
    <path d="M19 12a7 7 0 1 1-2.500-5.400M17 3v4h-4" />
  </Icon>
)
export const SwapIcon = () => (
  <Icon>
    <path d="M4 8.500h15M15 4.500l4 4-4 4M20 16H5M9 12l-4 4 4 4" />
  </Icon>
)
export const PencilIcon = () => (
  <Icon>
    <path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 0l.500.500a2.100 2.100 0 0 1 0 3L8.500 19ZM14.500 6l3.500 3.500" />
  </Icon>
)
export const EyeOffIcon = () => (
  <Icon>
    <path d="M3.500 12S7 6 12 6s8.500 6 8.500 6-3.500 6-8.500 6-8.500-6-8.500-6ZM4.500 4.500l15 15" />
    <circle cx="12" cy="12" r="2.500" />
  </Icon>
)
export const HelpIcon = () => (
  <Icon>
    <path d="M8 9a4 4 0 1 1 5.600 3.700c-1 .500-1.600 1.200-1.600 2.300v.500M12 19.500v.010" strokeWidth={2.6} />
  </Icon>
)
export const TipIcon = () => (
  <Icon>
    <path d="M12 4a5.500 5.500 0 0 0-3 10c.7.500 1 1.200 1 2h4c0-.8.300-1.500 1-2a5.500 5.500 0 0 0-3-10zM10.500 19.500h3" />
  </Icon>
)
export const StarIcon = () => (
  <Icon>
    <path d="m12 4 2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.700L7 19l1.100-5.500L4 9.700 9.600 9z" fill="currentColor" />
  </Icon>
)
export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" strokeWidth="2.800" />
  </Icon>
)
export const CameraIcon = () => (
  <Icon>
    <path d="M4 8.500h3.500L9 6h6l1.500 2.500H20v10H4z" />
    <circle cx="12" cy="13" r="3.200" />
  </Icon>
)
export const PhotoIcon = () => (
  <Icon>
    <rect x="3.500" y="5" width="17" height="14" rx="2.500" />
    <circle cx="8.500" cy="9.800" r="1.500" />
    <path d="m4 17 5-4.500 3.500 3 3-2.500 5 4.500" />
  </Icon>
)
export const PhotosIcon = () => (
  <Icon>
    <rect x="2.500" y="8" width="15" height="12" rx="2.300" />
    <path d="M6.500 8V6.300A2.300 2.300 0 0 1 8.800 4h10.400a2.300 2.300 0 0 1 2.300 2.300v7.400a2.300 2.300 0 0 1-2.300 2.300H17.500" />
    <path d="m3 18 4.300-4 3 2.500 2.500-2 4.500 3.700" />
  </Icon>
)
export const CropIcon = () => (
  <Icon>
    <path d="M7 2.500V17h14.500M2.500 7H17v14.500" />
  </Icon>
)
export const CardsIcon = () => (
  <Icon>
    <rect x="8" y="4" width="12" height="12" rx="2.500" />
    <path d="M16 20H6.500A2.500 2.500 0 0 1 4 17.500V8" />
  </Icon>
)
/** Three pictures, one after the other. */
export const StoryIcon = () => (
  <Icon>
    <path d="M2.500 7.500h5v9h-5zM9.500 7.500h5v9h-5zM16.500 7.500h5v9h-5z" />
  </Icon>
)
export const SearchIcon = () => (
  <Icon>
    <path d="M10.500 4.500a6 6 0 1 1 0 12a6 6 0 0 1 0-12zM15 15l5 5" />
  </Icon>
)
export const ChartIcon = () => (
  <Icon>
    <path d="M5 19.500V13M12 19.500V5M19 19.500V9.500" strokeWidth="3" />
  </Icon>
)
export const SpeechIcon = () => (
  <Icon>
    <path d="M12 4.500c4.700 0 8 2.800 8 6.500s-3.300 6.500-8 6.500c-.9 0-1.700-.1-2.500-.3L5 19.500l1.200-3.700C4.800 14.600 4 12.900 4 11c0-3.700 3.300-6.500 8-6.500z" />
  </Icon>
)
export const SettingsIcon = () => (
  <Icon>
    <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
    <circle cx="16" cy="7" r="2.600" />
    <circle cx="8" cy="17" r="2.600" />
  </Icon>
)
export const BackupIcon = () => (
  <Icon>
    <path d="M12 15V4.500M8 8l4-3.500L16 8M4.500 14v4.500h15V14" />
  </Icon>
)
export const TrashIcon = () => (
  <Icon>
    <path d="M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7M10.500 11v5M13.500 11v5" />
  </Icon>
)
/** A present: a sticker from the parent. */
export const GiftIcon = () => (
  <Icon>
    <path d="M4 9.500h16v4H4zM5.500 13.500v6h13v-6M12 9.500v10M12 9.500C9 9.500 7 8 7.500 6S11 4.500 12 9.500C13 4.500 16 4 16.500 6S15 9.500 12 9.500Z" />
  </Icon>
)
export const PaintIcon = () => (
  <Icon>
    <path d="M12 4a8 8 0 0 0 0 16c1.500 0 2-1 1.600-2.200-.5-1.400.3-2.500 1.700-2.500H17a3 3 0 0 0 3-3C20 7.500 16.500 4 12 4Z" />
    <path d="M8 12.500h.01M9.500 8.500h.01M14 8h.01" strokeWidth="3" />
  </Icon>
)
/** A signpost: where to begin, and where to go on. */
export const SignpostIcon = () => (
  <Icon>
    <path d="M12 3v18M8.500 21h7" />
    <path d="M5 5h11.500l2.500 2.500-2.500 2.500H5ZM19 12.500H8L5.500 14.800 8 17h11Z" fill="currentColor" fillOpacity="0.25" />
  </Icon>
)
export const ShareIcon = () => (
  <Icon>
    <path d="M12 15V4M8 7.500 12 3.500l4 4M6 11.500H5v9h14v-9h-1" />
  </Icon>
)
