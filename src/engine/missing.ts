import { sameLabel } from './label'
import { shuffle, type Rng } from './random'
import type { WordInfo } from './snapshot'

export interface MissingRound {
  board: WordInfo[]
  /** The card that gets covered. It is on the board. */
  target: WordInfo
  /** Two words that are not on the board. */
  others: WordInfo[]
}

/**
 * One round of "what's missing?" (spec §9, G6). The board holds known words. The
 * target is one that wasn't covered yet in this run, if there is one.
 */
export function missingRound(
  known: WordInfo[],
  inPlay: WordInfo[],
  boardSize: number,
  used: Set<string>,
  rng: Rng,
): MissingRound {
  const size = Math.min(boardSize, known.length, Math.max(3, inPlay.length - 2))
  const target = shuffle(known, rng).sort((a, b) => Number(used.has(a.word.id)) - Number(used.has(b.word.id)))[0]
  const rest = shuffle(known.filter((w) => w !== target), rng).slice(0, size - 1)
  const board = shuffle([target, ...rest], rng)
  const others = shuffle(inPlay.filter((w) => !board.includes(w) && !sameLabel(w.word, target.word)), rng).slice(0, 2)
  return { board, target, others }
}
