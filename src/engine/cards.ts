import type { WordImage } from '../db/types'
import { apart, tooClose } from './label'
import { pickOne, sortByKeys, type Rng } from './random'
import { differsIn, distance, inPicture, isCompany, isSentence } from './shown'
import type { WordInfo } from './snapshot'
import { isSelection, THRESHOLDS } from './stages'

/** A word and the picture that stands for it in this trial. */
export interface Card {
  wordId: string
  imageId: string
}

export function cardFor(w: WordInfo, rng: Rng): Card {
  const images: WordImage[] = w.images.filter((i) => i.role === 'practice')
  return { wordId: w.word.id, imageId: pickOne(images, rng).id }
}

/**
 * The wrong cards next to a target (spec §8.4). A new word gets easy company: words
 * it was never confused with, known ones, or another category. But one of them is
 * another new word, or the answer would be the only card the child can't name. A known
 * word gets the word it's most often confused with, since that is what's left to learn.
 * A card that shows the target too comes last (see `inPicture`). Next to "a boy sleeps"
 * stand other boys first: if he were the only one, "a boy" would be enough to find him.
 * A sentence stands next to sentences (see `besideSentence`).
 */
export function pickDistractors(target: WordInfo, pool: WordInfo[], count: number, rng: Rng): WordInfo[] {
  const others = pool.filter((w) => w.word.id !== target.word.id && !tooClose(w.word, target.word))
  const alsoShown = (w: WordInfo) => (inPicture(w, target) ? 1 : 0)
  if (isSentence(target.word)) {
    return besideSentence(target, sortByKeys(apart(others), (w) => [alsoShown(w), isSentence(w.word) ? 0 : 1], rng), count, wasRight(target))
  }
  const company = new Set(others.filter((w) => isCompany(target, w)))
  const elsewhere = (w: WordInfo) => (company.size && !company.has(w) ? 1 : 0)
  let order: WordInfo[]
  if (target.stage === 0) {
    order = sortByKeys(
      others,
      (w) => [
        alsoShown(w),
        target.confusedWith.has(w.word.id) ? 1 : 0,
        target.word.oppositeWordId === w.word.id ? 1 : 0,
        elsewhere(w),
        w.stage >= 1 || w.word.category !== target.word.category ? 0 : 1,
      ],
      rng,
    )
  } else {
    const [partner] = [...target.confusedWith]
      .filter(([id, n]) => n >= THRESHOLDS.confusionMin && others.some((w) => w.word.id === id))
      .sort((a, b) => b[1] - a[1])
    order = sortByKeys(others, (w) => [alsoShown(w), partner && w.word.id === partner[0] ? 0 : 1, elsewhere(w)], rng)
  }
  const alsoNew =
    target.stage === 0 && order.find((w) => w.stage === 0 && w.word.id !== target.word.oppositeWordId && !alsoShown(w) && (count > 1 || !elsewhere(w)))
  if (alsoNew) order = [alsoNew, ...order.filter((w) => w !== alsoNew)]
  // The wrong cards must not be too close to each other either.
  return apart(order).slice(0, count)
}

/** Once a sentence was right at the first try, the pictures next to it come close. They never move away again. */
const wasRight = ({ stage, trials }: WordInfo): boolean => stage > 0 || trials.some((t) => isSelection(t) && t.firstTryCorrect === true)

/**
 * The wrong cards next to a sentence: others that differ from it in one part only, and
 * each in another part. Next to "the boy eats an apple" stand the girl with an apple and
 * the boy with a banana, so hearing one word of it is not enough. Without `near` the
 * others are as different as they get. `others` come in the order to take them in.
 */
export function besideSentence(target: WordInfo, others: WordInfo[], count: number, near: boolean): WordInfo[] {
  const changed = (w: WordInfo) => differsIn(target.word, w.word).join()
  const rest = others.filter((w) => isSentence(w.word) && !inPicture(w, target))
  const picked: WordInfo[] = []
  while (picked.length < count && rest.length) {
    const cost = (w: WordInfo) => (near ? 10 : -10) * distance(target.word, w.word) + picked.filter((p) => changed(p) === changed(w)).length
    const next = rest.reduce((best, w) => (cost(w) < cost(best) ? w : best))
    picked.push(...rest.splice(rest.indexOf(next), 1))
  }
  return [...picked, ...others.filter((w) => !picked.includes(w))].slice(0, count)
}

/** Where the right card goes: random, but never the same place three times in a row. */
export function nextPosition(previous: number[], count: number, rng: Rng): number {
  const [a, b] = previous.slice(-2)
  const places = Array.from({ length: count }, (_, i) => i).filter((i) => !(a === b && i === a))
  return pickOne(places.length ? places : [0], rng)
}

/** The target at `position`, with the others around it. */
export function layOut<T>(target: T, others: T[], position: number): T[] {
  return [...others.slice(0, position), target, ...others.slice(position)]
}

/** The cards of one question: the target among `size` cards, in a place that `places` remembers. */
export function deal(
  target: WordInfo,
  pool: WordInfo[],
  size: number,
  places: number[],
  rng: Rng,
): { card: Card; cards: Card[] } {
  const card = cardFor(target, rng)
  const others = pickDistractors(target, pool, size - 1, rng).map((w) => cardFor(w, rng))
  const place = nextPosition(places, others.length + 1, rng)
  places.push(place)
  return { card, cards: layOut(card, others, place) }
}
