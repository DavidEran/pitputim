import type { SaidHow } from '../db/types'

/** How a word was said aloud, in the order of the buttons (spec §10.3). */
export const SAID_HOW: { value: SaidHow; text: string }[] = [
  { value: 'alone', text: 'לבד' },
  { value: 'hint', text: 'אחרי רמז' },
  { value: 'repeat', text: 'אחרי ההורה' },
]

export const howText = (how: SaidHow | undefined): string => SAID_HOW.find((h) => h.value === how)?.text ?? ''
