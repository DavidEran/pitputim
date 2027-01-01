import type { Category } from '../db/types'

/** What to ask about a picture, by the kind of word. */
export const ASK: Record<Category, string> = {
  verb: 'מה עושים פה?',
  noun: 'מה זה?',
  adjective: 'איך זה?',
  other: 'מה זה?',
}
