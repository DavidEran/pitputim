/** Labels are compared without vowel points and without extra spaces. */
export const normalizeLabel = (label: string): string =>
  label
    .replace(/[\u0591-\u05c7]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

export const sameLabel = (a: { label: string }, b: { label: string }): boolean => {
  const label = normalizeLabel(a.label)
  // Photos that nobody named yet are not the same word.
  return label !== '' && label === normalizeLabel(b.label)
}

/**
 * Two words that sound the same can't be told apart by ear, and "he sleeps" next to
 * "she sleeps" asks about more than the word. They never compete in one question.
 */
export const tooClose = (a: { label: string; verb?: string }, b: { label: string; verb?: string }): boolean =>
  sameLabel(a, b) || (a.verb !== undefined && a.verb === b.verb)

/** The words in this order, without any that is too close to one before it. */
export const apart = <T extends { word: { label: string; verb?: string } }>(words: T[]): T[] =>
  words.reduce<T[]>((kept, w) => (kept.some((k) => tooClose(k.word, w.word)) ? kept : [...kept, w]), [])
