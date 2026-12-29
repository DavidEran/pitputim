import type { GameId } from '../db/types'
import { GAMES } from './menu'
import { weakness } from './pick'
import type { Snapshot, WordInfo } from './snapshot'
import { isSelection, THRESHOLDS } from './stages'

export interface ProgressRow {
  info: WordInfo
  /** Undefined under 5 trials: too little to say. */
  accuracy?: number
  /** The last 10 trials against the 10 before them. */
  trend?: 'up' | 'down' | 'same'
}

const TREND_STEP = 0.1

/** Every word in the app that isn't hidden, weakest first (spec §11.1). */
export function progressRows(s: Snapshot): ProgressRow[] {
  const share = (trials: { firstTryCorrect?: boolean }[]) =>
    trials.filter((t) => t.firstTryCorrect).length / trials.length
  return [...s.info.values()]
    .filter((w) => !w.word.hidden)
    .sort((a, b) => {
      const [x, y] = [weakness(a), weakness(b)]
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
    })
    .map((info) => {
      const trials = info.trials.filter(isSelection)
      const last = trials.slice(-10)
      const before = trials.slice(-20, -10)
      const min = THRESHOLDS.minTrialsForPercent
      const row: ProgressRow = { info }
      if (last.length >= min) row.accuracy = share(last)
      if (last.length >= min && before.length >= min) {
        const change = share(last) - share(before)
        row.trend = change >= TREND_STEP ? 'up' : change <= -TREND_STEP ? 'down' : 'same'
      }
      return row
    })
}

export interface GameSummary {
  game: GameId
  runs: number
  minutes: number
}

/** Runs and minutes of each game in the last 14 days, most played first. */
export function gameSummaries(s: Snapshot, now: number): GameSummary[] {
  const since = now - 14 * 24 * 60 * 60 * 1000
  const recent = s.sessions.filter((x) => x.startedAt >= since)
  return GAMES.map((game) => {
    const own = recent.filter((x) => x.game === game)
    return { game, runs: own.length, minutes: Math.round(own.reduce((m, x) => m + (x.activeMs ?? 0), 0) / 60000) }
  })
    .filter((g) => g.runs > 0)
    .sort((a, b) => b.runs - a.runs)
}

/** The words that were a target on a day, for the recap: in the order they came up. */
export function wordsPracticedOn(s: Snapshot, day: string): WordInfo[] {
  const ids = new Set(s.trials.filter((t) => t.dayKey === day).map((t) => t.wordId))
  return [...ids].map((id) => s.info.get(id)).filter((w): w is WordInfo => w !== undefined && !w.word.hidden)
}
