import type { Said, Session, Trial } from '../db/types'
import { weakness } from './pick'
import type { Snapshot, WordInfo } from './snapshot'
import { isSelection, recentAccuracy, THRESHOLDS } from './stages'

export interface ProgressRow {
  info: WordInfo
  /** Undefined under 5 trials: too little to say. */
  accuracy?: number
  /** The last 10 trials against the 10 before them. */
  trend?: 'up' | 'down' | 'same'
}

const TREND_STEP = 0.1

/** The words in play, and other words with something to show, weakest first (spec §11.1). */
export function progressRows(s: Snapshot): ProgressRow[] {
  const playing = new Set(s.inPlay)
  return [...s.info.values()]
    .filter((w) => playing.has(w) || (!w.word.hidden && !w.inStory && (w.trials.length > 0 || w.stage > 0)))
    .sort((a, b) => {
      const [x, y] = [weakness(a), weakness(b)]
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
    })
    .map((info) => {
      const before = recentAccuracy(info.trials.filter(isSelection).slice(0, -THRESHOLDS.window))
      const min = THRESHOLDS.minTrialsForPercent
      const row: ProgressRow = { info }
      if (info.n >= min) row.accuracy = info.accuracy
      if (info.n >= min && before.n >= min) {
        const change = info.accuracy - before.accuracy
        row.trend = change >= TREND_STEP ? 'up' : change <= -TREND_STEP ? 'down' : 'same'
      }
      return row
    })
}

/** What happened to one word in a game: right at the first try, or not, or undefined if there was nothing to get right. */
export interface WordResult {
  wordId: string
  imageId: string
  right?: boolean
}

/** One line per word, in the order they came up. The first answer counts. */
export function wordResults(trials: Trial[]): WordResult[] {
  const results = new Map<string, WordResult>()
  for (const { wordId, imageId, kind, firstTryCorrect } of trials) {
    const right = kind === 'activity' ? undefined : firstTryCorrect
    const known = results.get(wordId)
    if (!known) results.set(wordId, { wordId, imageId, right })
    else known.right ??= right
  }
  return [...results.values()]
}

/** A longer break between two answers means that the iPad was put down. */
const LONGEST_ANSWER_MS = 2 * 60_000

/**
 * How long a game was played. A game that was cut off has no clock of its own: it lasted
 * as long as its answers took, without the long breaks. `answers` are oldest first.
 */
export function playedMs(session: Pick<Session, 'startedAt' | 'activeMs' | 'endedReason'>, answers: Trial[]): number {
  if (session.activeMs !== undefined && session.endedReason !== 'abandoned') return session.activeMs
  let last = session.startedAt
  let ms = 0
  for (const { ts } of answers) {
    ms += Math.min(ts - last, LONGEST_ANSWER_MS)
    last = ts
  }
  return ms
}

export interface DayLog {
  dayKey: string
  sessions: { session: Session; results: WordResult[]; ms: number }[]
  said: Said[]
}

/** Every day with a game or a word that was said, newest first (spec §10.3). */
export function journal(s: Snapshot, said: Said[]): DayLog[] {
  const days = new Map<string, DayLog>()
  const day = (key: string) => {
    let log = days.get(key)
    if (!log) days.set(key, (log = { dayKey: key, sessions: [], said: [] }))
    return log
  }
  const bySession = new Map<string, Trial[]>()
  for (const t of s.trials) bySession.set(t.sessionId, [...(bySession.get(t.sessionId) ?? []), t])
  for (const session of [...s.sessions].sort((a, b) => b.startedAt - a.startedAt)) {
    const answers = bySession.get(session.id) ?? []
    day(session.dayKey).sessions.push({ session, results: wordResults(answers), ms: playedMs(session, answers) })
  }
  for (const x of [...said].sort((a, b) => a.ts - b.ts)) day(x.dayKey).said.push(x)
  return [...days.values()].sort((a, b) => (a.dayKey < b.dayKey ? 1 : -1))
}
