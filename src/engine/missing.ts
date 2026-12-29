import { apart, tooClose } from './label'
import { shuffle, type Rng } from './random'
import type { WordInfo } from './snapshot'

export interface MissingRound {
  board: WordInfo[]
  /** The card that gets covered. It is on the board. */
  target: WordInfo
  /** Two words that are not on the board, or one if there are no more. */
  others: WordInfo[]
}

/**
 * One round of "what's missing?" (spec §9, G6). The board holds the words
 * that suit it best, `known`. The target is one that wasn't covered yet in this run, if there is one.
 */
export function missingRound(
  known: WordInfo[],
  inPlay: WordInfo[],
  boardSize: number,
  used: Set<string>,
  rng: Rng,
): MissingRound {
  const size = Math.min(boardSize, known.length, Math.max(2, apart(inPlay).length - 2))
  const target = shuffle(known, rng).sort((a, b) => Number(used.has(a.word.id)) - Number(used.has(b.word.id)))[0]
  const board = shuffle(apart([target, ...shuffle(known, rng)]).slice(0, size), rng)
  const others = apart(shuffle(inPlay.filter((w) => !board.includes(w) && !tooClose(w.word, target.word)), rng)).slice(0, 2)
  return { board, target, others }
}
