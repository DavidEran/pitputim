import type { GameId } from '../db/types'
import { apart } from './label'
import type { Snapshot, WordInfo } from './snapshot'
import { basketPairs, fullKinds } from './sort'
import { isSelection } from './stages'

/** The order of the buttons on the main screen. */
export const GAMES: GameId[] = [
  'teach',
  'find',
  'race',
  'memory',
  'light',
  'bubbles',
  'peek',
  'sort',
  'puzzle',
  'truefalse',
  'missing',
]
/** Games about the word that was said. */
const LISTENING: GameId[] = ['find', 'race', 'light', 'bubbles', 'truefalse', 'missing']
/** What is fun in between. */
const REWARDS: GameId[] = ['puzzle', 'memory', 'peek', 'sort']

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
const NEEDS: Record<GameId, { words: number; known?: number; kinds?: number }> = {
  teach: { words: 1 },
  find: { words: 2 },
  race: { words: 3 },
  puzzle: { words: 1 },
  memory: { words: 3 },
  light: { words: 5 },
  bubbles: { words: 3 },
  peek: { words: 3 },
  sort: { words: 1, kinds: 2 },
  truefalse: { words: 3, known: 3 },
  missing: { words: 5, known: 3 },
}

export interface GameLock {
  /** For 'kinds': how many of them have enough words. */
  need: 'words' | 'known' | 'kinds'
  count: number
  have: number
}

/** Why a game can't be played yet, or undefined if it can. */
export function lockOf(s: Snapshot, game: GameId): GameLock | undefined {
  const { words, known = 0, kinds = 0 } = NEEDS[game]
  // Words that can't be told apart don't make a question.
  const playing = apart(s.inPlay).length
  if (playing < words) return { need: 'words', count: words, have: playing }
  const have = apart(knownWords(s)).length
  if (have < known) return { need: 'known', count: known, have }
  // Two kinds that can't stand side by side are like one.
  if (kinds && !basketPairs(s.inPlay).length) return { need: 'kinds', count: kinds, have: Math.min(1, fullKinds(s.inPlay).length) }
  return undefined
}

export const availableGames = (s: Snapshot): GameId[] => GAMES.filter((g) => !lockOf(s, g))

/** The game that glows (spec §5.1). The child can still pick any other. */
export function recommendGame(s: Snapshot): GameId | undefined {
  const available = availableGames(s)
  if (!available.length) return undefined
  if (s.inPlay.some(needsTeaching)) return 'teach'

  const today = s.sessions.filter((x) => x.dayKey === s.today).sort((a, b) => a.startedAt - b.startedAt)
  const open = (games: GameId[]) => games.filter((g) => available.includes(g))
  const listening = open(LISTENING)
  const runs = (g: GameId) => today.filter((x) => x.game === g).length
  if (listening.includes('find') && !listening.some((g) => runs(g) > 0)) return 'find'

  const last = today.at(-1)
  if (!listening.length || LISTENING.some((g) => g === last?.game)) {
    const lastRun = (g: GameId) => Math.max(0, ...s.sessions.filter((x) => x.game === g).map((x) => x.startedAt))
    return open(REWARDS).reduce((best, g) => (lastRun(g) < lastRun(best) ? g : best))
  }
  return listening.reduce((best, g) => (runs(g) < runs(best) ? g : best))
}
