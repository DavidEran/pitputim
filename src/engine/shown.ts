import cards from '../../art/cards.json'
import { normalizeLabel } from './label'
import type { WordInfo } from './snapshot'

const labels = new Map(cards.map((c) => [c.id, normalizeLabel(c.label)]))
const shown = new Map(cards.map((c) => [c.id, (c.shows ?? []).map((id) => labels.get(id)!)]))

const shows = (a: WordInfo, b: WordInfo): boolean =>
  a.images.some((i) => i.libraryId && shown.get(i.libraryId)?.includes(normalizeLabel(b.word.label)))

/**
 * Whether the drawing of one word clearly shows the other one. "Where is the ball?"
 * next to a child who kicks a ball has two right answers, so they stand side by side
 * only if there is nothing else.
 */
export const inPicture = (a: WordInfo, b: WordInfo): boolean => shows(a, b) || shows(b, a)

/** The first `count` words, without two of which one is in the picture of the other, as long as there are others. */
export function withoutDoubles(words: WordInfo[], count: number): WordInfo[] {
  const first: WordInfo[] = []
  for (const w of words) if (first.length < count && !first.some((f) => inPicture(f, w))) first.push(w)
  return [...first, ...words.filter((w) => !first.includes(w))].slice(0, count)
}
