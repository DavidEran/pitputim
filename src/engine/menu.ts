import type { GameId } from '../db/types'
import type { Snapshot, WordInfo } from './snapshot'

/** The order of the buttons on the main screen. */
export const GAMES: GameId[] = ['teach', 'find', 'race', 'puzzle', 'reveal', 'truefalse', 'missing']
const SELECTION_GAMES: GameId[] = ['find', 'race', 'truefalse', 'missing']

/** Never shown, and not marked as known. */
export const needsTeaching = (w: WordInfo): boolean => w.trials.length === 0 && w.stage === 0

/** The words in play that the child understands. */
export const knownWords = (s: Snapshot): WordInfo[] => s.inPlay.filter((w) => w.stage >= 1)

/** The games with enough words to play (spec §5.1). */
export function availableGames(s: Snapshot): GameId[] {
  const words = s.inPlay.length
  const known = knownWords(s).length
  const enough: Record<GameId, boolean> = {
    teach: words >= 1,
    find: words >= 2,
    race: words >= 3,
    puzzle: words >= 1,
    reveal: words >= 1,
    truefalse: known >= 3,
    missing: known >= 3 && words >= 5,
  }
  return GAMES.filter((g) => enough[g])
}

/** The game that glows (spec §5.1). The child can still pick any other. */
export function recommendGame(s: Snapshot, teachByDefault: boolean): GameId | undefined {
  const available = availableGames(s)
  if (!available.length) return undefined
  if (teachByDefault && s.inPlay.some(needsTeaching)) return 'teach'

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
