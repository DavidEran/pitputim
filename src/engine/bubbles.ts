import { tooClose } from './label'
import { pickBoard } from './pick'
import { sortByKeys, type Rng } from './random'
import { inPicture, isAlone } from './shown'
import type { Snapshot, WordInfo } from './snapshot'

/** Bubbles (spec §9, G8): the pictures that float at once. */
export const IN_THE_AIR = 4

/** The next word to say: one that was not asked yet if possible, not the bubble that has only just come up, and not the only boy. */
export function nextTarget(air: WordInfo[], newcomer: WordInfo | undefined, asked: Set<string>, rng: Rng): WordInfo {
  return sortByKeys(air, (w) => [w === newcomer ? 1 : 0, asked.has(w.word.id) ? 1 : 0, isAlone(w, air) ? 1 : 0], rng)[0]
}

/** The word that comes up instead of a popped one. `others` stay in the air. */
export function nextBubble(s: Snapshot, others: WordInfo[], asked: Set<string>, rng: Rng): WordInfo {
  const fits = (w: WordInfo) => others.every((o) => o !== w && !tooClose(o.word, w.word))
  const pick = (ok: (w: WordInfo) => boolean): WordInfo | undefined =>
    pickBoard({ current: s.current.filter(ok), review: s.review.filter(ok), inPlay: s.inPlay.filter(ok) }, 1, rng, asked)[0]
  return pick((w) => fits(w) && !others.some((o) => inPicture(o, w))) ?? pick(fits)!
}
