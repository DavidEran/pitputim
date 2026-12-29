import type { GameId } from '../db/types'
import { apart } from './label'
import type { Snapshot, WordInfo } from './snapshot'
import { basketPairs } from './sort'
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
/** Games about the word that was said. The one that asks for a word from memory comes early. */
const LISTENING: GameId[] = ['find', 'missing', 'race', 'light', 'bubbles', 'truefalse']
/** Teach is one of them: a word that was heard before gets a moment to be remembered. */
const WORD_GAMES: GameId[] = ['teach', ...LISTENING]
/** What is fun in between. */
const REWARDS: GameId[] = ['puzzle', 'memory', 'peek', 'sort']

/** Never shown, and not marked as known. */
export const needsTeaching = (w: WordInfo): boolean => w.trials.length === 0 && w.stage === 0

/** Right at the first try the last `count` times, and not all of them on one day if `days` says so. */
const rightInARow = (w: WordInfo, count: number, days = 1): boolean => {
  const last = w.trials.filter(isSelection).slice(-count)
  return last.length === count && last.every((t) => t.firstTryCorrect) && new Set(last.map((t) => t.dayKey)).size >= days
}

/** The words in play that the child seems to understand: enough to remember which one is missing. */
export const knownWords = (s: Snapshot): WordInfo[] => s.inPlay.filter((w) => w.stage >= 1 || rightInARow(w, 2))

/** True or False also says wrong names, and a word that got in by luck could be learned wrong. */
export const sureWords = (s: Snapshot): WordInfo[] => s.inPlay.filter((w) => w.stage >= 1 || rightInARow(w, 3, 2))

/** What a game needs before it opens (spec §5.1). */
const NEEDS: Record<GameId, { words: number; known?: number; sure?: number; baskets?: boolean }> = {
  teach: { words: 1 },
  find: { words: 2 },
  race: { words: 3 },
  puzzle: { words: 1 },
  memory: { words: 3 },
  light: { words: 5 },
  bubbles: { words: 3 },
  peek: { words: 3 },
  sort: { words: 1, baskets: true },
  truefalse: { words: 3, sure: 3 },
  missing: { words: 5, known: 3 },
}

export type GameLock =
  | { need: 'words' | 'known' | 'sure'; count: number; have: number }
  /** Two kinds with enough words, that can stand side by side. */
  | { need: 'baskets' }

/** Why a game can't be played yet, or undefined if it can. */
export function lockOf(s: Snapshot, game: GameId): GameLock | undefined {
  const { words, known = 0, sure = 0, baskets } = NEEDS[game]
  // Words that can't be told apart don't make a question.
  const playing = apart(s.inPlay).length
  if (playing < words) return { need: 'words', count: words, have: playing }
  const has = { known: apart(knownWords(s)).length, sure: apart(sureWords(s)).length }
  if (has.known < known) return { need: 'known', count: known, have: has.known }
  if (has.sure < sure) return { need: 'sure', count: sure, have: has.sure }
  return baskets && !basketPairs(s.inPlay).length ? { need: 'baskets' } : undefined
}

export const availableGames = (s: Snapshot): GameId[] => GAMES.filter((g) => !lockOf(s, g))

/** The game that glows (spec §5.1). The child can still pick any other. */
export function recommendGame(s: Snapshot): GameId | undefined {
  const available = availableGames(s)
  if (!available.length) return undefined
  if (s.inPlay.some(needsTeaching)) return 'teach'

  const sessions = [...s.sessions].sort((a, b) => a.startedAt - b.startedAt)
  const today = sessions.filter((x) => x.dayKey === s.today)
  const open = (games: GameId[]) => games.filter((g) => available.includes(g))
  const listening = open(LISTENING)
  const runs = (g: GameId) => today.filter((x) => x.game === g).length
  if (listening.includes('find') && !LISTENING.some((g) => runs(g) > 0)) return 'find'

  const lastRun = (g: GameId) => sessions.findLast((x) => x.game === g)?.startedAt ?? 0
  const longestAgo = (games: GameId[]) => games.reduce((best, g) => (lastRun(g) < lastRun(best) ? g : best))

  // Rewards and word games take turns, also from one day to the next. The first game of
  // a day is left out: with two games a day, every second one would be a reward.
  const last = sessions.filter((x, i) => x.dayKey === sessions[i - 1]?.dayKey).at(-1)
  if (!listening.length || !last || WORD_GAMES.some((g) => g === last.game)) return longestAgo(open(REWARDS))
  const next = open(WORD_GAMES)
  const fewest = Math.min(...next.map(runs))
  return longestAgo(next.filter((g) => runs(g) === fewest))
}
