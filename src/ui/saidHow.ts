import type { SaidHow } from '../db/types'

/** How a word was said aloud, in the order of the buttons (spec §10.3). */
export const SAID_HOW: { value: SaidHow; text: string; about: string }[] = [
  { value: 'alone', text: 'לבד', about: 'בלי שמישהו אמר את המילה קודם' },
  { value: 'hint', text: 'אחרי רמז', about: 'למשל אחרי ששמעו את תחילת המילה' },
  { value: 'repeat', text: 'אחרי ההורה', about: 'חזרה על מילה שנשמעה עכשיו. נשמר ביומן, ולא נספר בהתקדמות' },
]

export const howText = (how: SaidHow | undefined): string => SAID_HOW.find((h) => h.value === how)?.text ?? ''
