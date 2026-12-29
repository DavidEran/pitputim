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

/**
 * The first word of every group that is too close. A photo named "ישנה" links the two
 * drawings of that verb, so all three are one group. The number of groups is the same
 * in any order: a game that opens for enough words always finds them.
 */
export function apart<T extends { word: { label: string; verb?: string } }>(words: T[]): T[] {
  const keysOf = ({ word }: T): string[] => {
    const label = normalizeLabel(word.label)
    return [...(label ? [`label ${label}`] : []), ...(word.verb ? [`verb ${word.verb}`] : [])]
  }
  const link = new Map<string, string>()
  const group = (key: string): string => {
    const next = link.get(key)
    return next === undefined ? key : group(next)
  }
  for (const w of words) {
    const [a, b] = keysOf(w).map(group)
    if (b !== undefined && a !== b) link.set(a, b)
  }
  const seen = new Set<string>()
  return [...new Set(words)].filter((w) => {
    const [key] = keysOf(w)
    // Nobody named it, so it is only like itself.
    if (key === undefined) return true
    const mine = group(key)
    return !seen.has(mine) && seen.add(mine)
  })
}
