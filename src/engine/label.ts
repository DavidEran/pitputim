/** Labels are compared without vowel points and without extra spaces. */
export const normalizeLabel = (label: string): string =>
  label
    .replace(/[\u0591-\u05c7]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** Two words that sound the same can't be told apart by ear, so they never compete in one question. */
export const sameLabel = (a: { label: string }, b: { label: string }): boolean => {
  const label = normalizeLabel(a.label)
  // Photos that nobody named yet are not the same word.
  return label !== '' && label === normalizeLabel(b.label)
}
