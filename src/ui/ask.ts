import type { Category, Word, WordImage, WordKind } from '../db/types'
import { libraryCard } from '../library/library'

/** What to ask about a picture, by the kind of word. */
const ASK: Record<Category, string> = {
  verb: 'מה עושים פה?',
  noun: 'מה זה?',
  adjective: 'איך זה?',
  sentence: 'מה קורה פה?',
  other: 'מה זה?',
}
const ASK_KIND: Partial<Record<WordKind, string>> = { people: 'מי זה?', places: 'איפה זה?', shapes: 'איזו צורה זאת?' }

/** What to ask about this picture. A drawing may have a question of its own: about the bear it is "where is it?". */
export const askAbout = ({ category, kind }: Word, image?: WordImage): string =>
  (image?.libraryId && libraryCard(image.libraryId)?.ask) || (category === 'noun' && kind && ASK_KIND[kind]) || ASK[category]

/** What to do together when the word is said. */
export function together({ category, form }: Word): string | undefined {
  if (category === 'verb') return 'עושים את התנועה ביחד, ואומרים את המילה.'
  if (category === 'sentence') return 'אומרים את המשפט ביחד, ומוסיפים עוד משהו שרואים.'
  // Only feelings are adjectives with two forms.
  if (category === 'adjective' && form) return 'עושים את הפרצוף ביחד, ואומרים את המילה.'
  return undefined
}

/** "המילה" or "המשפט". */
export const thing = ({ category }: Pick<Word, 'category'>): string => (category === 'sentence' ? 'המשפט' : 'המילה')
