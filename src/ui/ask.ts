import type { Category, Word, WordImage, WordKind } from '../db/types'
import { withoutWho } from '../engine/label'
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

/** About a boy or a girl in a drawing. On a photo it may be anybody. */
const ASK_WHO = {
  verb: { m: 'מה הילד עושה?', f: 'מה הילדה עושה?' },
  adjective: { m: 'איך הילד מרגיש?', f: 'איך הילדה מרגישה?' },
}

/** What to ask about this picture. A drawing may have a question of its own: about the bear it is "where is it?". */
export function askAbout({ category, kind }: Word, image?: WordImage): string {
  const card = image?.libraryId ? libraryCard(image.libraryId) : undefined
  if (card?.form && (category === 'verb' || category === 'adjective')) return ASK_WHO[category][card.form]
  return card?.ask || (category === 'noun' && kind && ASK_KIND[kind]) || ASK[category]
}

/** What to do together when the word is said. */
export function together({ category, form }: Word): string | undefined {
  if (category === 'verb') return 'עושים את התנועה ביחד, ואומרים מה רואים.'
  if (category === 'sentence') return 'אומרים את המשפט ביחד, ומוסיפים עוד משהו שרואים.'
  // Only feelings are adjectives with two forms.
  if (category === 'adjective' && form) return 'עושים את הפרצוף ביחד, ואומרים מה רואים.'
  return undefined
}

/** The word to say, without who it is about: "a boy" would be no hint, and it isn't what was asked. */
export const wordItself = ({ label, verb }: Pick<Word, 'label' | 'verb'>): string => (verb ? withoutWho(label) : label)

/** "המילה" or "המשפט". */
export const thing = ({ category }: Pick<Word, 'category'>): string => (category === 'sentence' ? 'המשפט' : 'המילה')
