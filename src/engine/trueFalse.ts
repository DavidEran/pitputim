import { shuffle, sortByKeys, type Rng } from './random'
import { distance, isAlone, isSentence, wrongAbout } from './shown'
import type { WordInfo } from './snapshot'

export interface TrueFalseTrial {
  card: WordInfo
  spoken: WordInfo
  expected: boolean
}

const threeInARow = (answers: boolean[]) => answers.some((a, i) => i >= 2 && a === answers[i - 1] && a === answers[i - 2])

/** Half yes and half no, and never the same answer more than twice in a row. */
export function answerSequence(count: number, rng: Rng): boolean[] {
  const extra = rng() < 0.5 // Which answer gets one more when the count is odd.
  const alternating = Array.from({ length: count }, (_, i) => (i % 2 === 0) === extra)
  for (let i = 0; i < 100; i++) {
    const answers = shuffle(alternating, rng)
    if (!threeInARow(answers)) return answers
  }
  return alternating
}

/** Best with known words only, for the card and for what is said: a wrong label on a new picture could teach it wrong. */
export function trueFalseTrials(known: WordInfo[], count: number, rng: Rng): TrueFalseTrial[] {
  const cards: WordInfo[] = []
  while (cards.length < count) {
    const next = shuffle(known, rng)
    if (cards.length && next[0] === cards[cards.length - 1]) next.push(next.shift()!)
    cards.push(...next)
  }
  // The same wrong word again and again would give the answer away.
  const used = new Map<WordInfo, number>()
  return answerSequence(count, rng).map((wanted, i) => {
    const card = cards[i]
    const others = wanted ? [] : known.filter((w) => wrongAbout(card, w) !== null)
    // A wrong sentence is one that is almost right.
    const far = (w: WordInfo) => (isSentence(card.word) && isSentence(w.word) ? distance(card.word, w.word) : 9)
    // "A boy sleeps" about a picture without a boy is too easy. It may come when the better ones were used.
    const easy = (w: WordInfo) => (isAlone(w, [card]) ? 1 : 0)
    const [spoken] = sortByKeys(others, (w) => [wrongAbout(card, w)!, far(w), (used.get(w) ?? 0) + easy(w), easy(w)], rng)
    // Without a word that is wrong here, the answer is yes.
    if (!spoken) return { card, expected: true, spoken: card }
    used.set(spoken, (used.get(spoken) ?? 0) + 1)
    return { card, expected: false, spoken }
  })
}
