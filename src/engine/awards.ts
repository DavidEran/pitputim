import type { CardSet, EndReason, GameId, StickerReason, Trial } from '../db/types'
import type { Snapshot } from './snapshot'

/** Stickers are earned (spec §12): for a game without mistakes, a won race, or a completed set. */

/** Games with right and wrong answers. The race has its own prize. */
const JUDGED: GameId[] = ['find', 'light', 'bubbles', 'truefalse', 'missing', 'sort']
const MIN_ANSWERS = 5
const MIN_SET = 3

export interface Award {
  reason: StickerReason
  set?: CardSet
}

/** Every answer right at the first try, in a game that was played to its end. */
export function isPerfect(game: GameId, trials: Trial[], ended: EndReason): boolean {
  const answers = trials.filter((t) => t.kind !== 'activity')
  return (
    JUDGED.includes(game) &&
    ended === 'completed' &&
    answers.length >= MIN_ANSWERS &&
    answers.every((t) => t.firstTryCorrect)
  )
}

/**
 * Sets whose last word became known in this game. A set that was completed by a
 * parent's marks earns nothing, and neither does one that was completed before.
 */
export function completedSets(sets: CardSet[], before: Snapshot, after: Snapshot, rewarded: Set<string>): CardSet[] {
  const played = new Set(before.inPlay.map((w) => w.word.id))
  const known = (s: Snapshot, set: CardSet) => {
    const words = set.wordIds.filter((id) => played.has(id))
    return words.length >= MIN_SET && words.every((id) => s.info.get(id)!.stage > 0)
  }
  return sets.filter((set) => !rewarded.has(set.id) && !known(before, set) && known(after, set))
}
