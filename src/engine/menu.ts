import type { GameId } from '../db/types'
import { apart } from './label'
import type { Snapshot, WordInfo } from './snapshot'
import { isSelection } from './stages'

/** The order of the buttons on the main screen. */
export const GAMES: GameId[] = ['teach', 'find', 'race', 'puzzle', 'reveal', 'truefalse', 'missing']
const SELECTION_GAMES: GameId[] = ['find', 'race', 'truefalse', 'missing']

/** Never shown, and not marked as known. */
export const needsTeaching = (w: WordInfo): boolean => w.trials.length === 0 && w.stage === 0

/** Right at the first try the last two times: not known yet, but sure enough for a game that plays with wrong names. */
const looksKnown = (w: WordInfo): boolean => {
  const last = w.trials.filter(isSelection).slice(-2)
  return last.length === 2 && last.every((t) => t.firstTryCorrect)
}

/** The words in play that the child understands. */
export const knownWords = (s: Snapshot): WordInfo[] => s.inPlay.filter((w) => w.stage >= 1 || looksKnown(w))

/** What a game needs before it opens (spec §5.1). */
const NEEDS: Record<GameId, { words: number; known?: number }> = {
  teach: { words: 1 },
  find: { words: 2 },
  race: { words: 3 },
  puzzle: { words: 1 },
  reveal: { words: 1 },
  truefalse: { words: 3, known: 3 },
  missing: { words: 5, known: 3 },
}

export interface GameLock {
  need: 'words' | 'known'
  count: number
  have: number
}

/** Why a game can't be played yet, or undefined if it can. */
export function lockOf(s: Snapshot, game: GameId): GameLock | undefined {
  const { words, known = 0 } = NEEDS[game]
  // Words that can't be told apart don't make a question.
  const playing = apart(s.inPlay).length
  if (playing < words) return { need: 'words', count: words, have: playing }
  const have = apart(knownWords(s)).length
  return have < known ? { need: 'known', count: known, have } : undefined
}

export const availableGames = (s: Snapshot): GameId[] => GAMES.filter((g) => !lockOf(s, g))

/** The game that glows (spec §5.1). The child can still pick any other. */
export function recommendGame(s: Snapshot): GameId | undefined {
  const available = availableGames(s)
  if (!available.length) return undefined
  if (s.inPlay.some(needsTeaching)) return 'teach'

  const today = s.sessions.filter((x) => x.dayKey === s.today).sort((a, b) => a.startedAt - b.startedAt)
  const selection = SELECTION_GAMES.filter((g) => available.includes(g))
  const runs = (g: GameId) => today.filter((x) => x.game === g).length
  if (selection.includes('find') && !selection.some((g) => runs(g) > 0)) return 'find'

  const last = today.at(-1)
  if ((last && SELECTION_GAMES.includes(last.game)) || selection.length === 0) {
    const lastRun = (g: GameId) => Math.max(0, ...s.sessions.filter((x) => x.game === g).map((x) => x.startedAt))
    return lastRun('puzzle') <= lastRun('reveal') ? 'puzzle' : 'reveal'
  }
  return selection.reduce((best, g) => (runs(g) < runs(best) ? g : best))
}
