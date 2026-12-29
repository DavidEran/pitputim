import type { GameId } from '../db/types'

/**
 * How long a game is (spec §5.2). One setting, the number of questions in a quick
 * game, and every other game follows it: a question about a covered card takes
 * much longer than one about a word that was just said.
 */
export const LENGTHS = { short: 8, medium: 14, long: 18 }
export const FEWEST = 4
export const MOST = 20

const AT = Object.values(LENGTHS)
const TEACH = [8, 10, 12]
const SLOW = [5, 8, 10]
/** Steps to the finish. The two players share the questions. */
const RACE = [5, 7, 9]

const PACE: Partial<Record<GameId, number[]>> = { teach: TEACH, missing: SLOW, peek: SLOW, race: RACE }

/** The questions, cards or steps of a game. A length between two of the named ones lies between them here too. */
export function lengthOf(game: GameId, length: number): number {
  const pace = PACE[game] ?? AT
  const last = AT.length - 1
  if (length <= AT[0]) return Math.max(1, Math.round((length * pace[0]) / AT[0]))
  if (length >= AT[last]) return Math.round((length * pace[last]) / AT[last])
  const i = AT.findIndex((n) => length <= n)
  const share = (length - AT[i - 1]) / (AT[i] - AT[i - 1])
  return Math.round(pace[i - 1] + share * (pace[i] - pace[i - 1]))
}

/** With only a few words a game is shorter: no word is asked more than twice. */
export const questionsOf = (game: GameId, length: number, words: number): number => Math.min(lengthOf(game, length), 2 * words)
