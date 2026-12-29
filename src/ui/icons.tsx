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
export const HelpIcon = () => (
  <Icon>
    <path d="M12 4a5.500 5.500 0 0 0-3 10c.7.500 1 1.200 1 2h4c0-.8.300-1.500 1-2a5.500 5.500 0 0 0-3-10zM10.500 19.500h3" />
  </Icon>
)
export const StarIcon = () => (
  <Icon>
    <path d="m12 4 2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.700L7 19l1.100-5.500L4 9.700 9.600 9z" fill="currentColor" />
  </Icon>
)
