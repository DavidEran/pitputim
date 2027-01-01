import type { Said } from '../db/types'
import { playedMs } from './progress'
import { sortByKeys } from './random'
import type { Snapshot, WordInfo } from './snapshot'
import { isSelection, THRESHOLDS, understands } from './stages'

/** The whole progress at a glance (spec §11.1). It says what was seen in the games, and no more than that. */

const POINTS = 8
const PRACTISE = 5

export interface Played {
  days: number
  minutes: number
}

export interface Summary {
  /** The last seven days, with today. */
  lately: Played
  /** The seven days before them. */
  before: Played
  /** Known by the answers in the games. The child may have known some of them all along. */
  recognized: number
  /** Those of them that were hard to recognize at first: what the games can show about learning. */
  hardAtFirst: number
  /** Said aloud on enough days, whatever else is known about them. */
  said: number
  /** Marked by a parent as known. */
  marked: number
  /** In play, met in a game, and not known yet. */
  learning: number
  /** In play, and not met yet. */
  waiting: number
  /** How many words were recognized a week ago, two weeks ago and so on, oldest first. The last one is today. */
  points: { day: number; recognized: number }[]
  practise: WordInfo[]
}

/** The start of the day of `ts`, or of a day before it. */
export function dayStart(ts: number, daysBefore = 0): number {
  const d = new Date(ts)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - daysBefore).getTime()
}

function played(s: Snapshot, from: number, to: number): Played {
  const own = s.sessions.filter((x) => x.startedAt >= from && x.startedAt < to)
  const ms = own.reduce((sum, x) => sum + playedMs(x, s.trials.filter((t) => t.sessionId === x.id)), 0)
  return { days: new Set(own.map((x) => x.dayKey)).size, minutes: own.length ? Math.max(1, Math.round(ms / 60_000)) : 0 }
}

/** Under 4 of the first 5 answers were right. */
function startedHard({ trials }: WordInfo): boolean {
  const first = trials.filter(isSelection).slice(0, THRESHOLDS.minTrialsForPercent)
  return first.filter((t) => t.firstTryCorrect).length < THRESHOLDS.accuracy * first.length
}

export function summary(s: Snapshot, said: Said[], now: number): Summary {
  // Also words that were deleted since: that they were recognized stays true.
  const words = [...s.info.values()].filter((w) => !w.inStory)
  const unmarked = words.filter((w) => w.knownSince === undefined)
  const recognizedBy = (end: number) => unmarked.filter((w) => understands(w.trials.filter((t) => t.ts < end), undefined))
  const recognized = recognizedBy(Infinity)
  const met = (w: WordInfo) => w.trials.length > 0 || said.some((x) => x.wordId === w.word.id)

  const first = Math.min(now, ...s.sessions.map((x) => x.startedAt))
  const points: Summary['points'] = [{ day: dayStart(now), recognized: recognized.length }]
  while (points.length < POINTS) {
    const daysBefore = 7 * points.length
    const end = dayStart(now, daysBefore - 1)
    if (end <= first) break
    points.unshift({ day: dayStart(now, daysBefore), recognized: recognizedBy(end).length })
  }

  return {
    lately: played(s, dayStart(now, 6), Infinity),
    before: played(s, dayStart(now, 13), dayStart(now, 6)),
    recognized: recognized.length,
    hardAtFirst: recognized.filter(startedHard).length,
    said: words.filter((w) => w.stage >= 2).length,
    marked: words.filter((w) => w.knownSince !== undefined && w.stage > 0 && !w.word.hidden).length,
    learning: s.current.filter(met).length,
    waiting: s.current.filter((w) => !met(w)).length,
    points,
    practise: toPractise(s),
  }
}

/** Words in play that were met and aren't known: the hard ones, then those with few answers, then those that are nearly there. */
function toPractise(s: Snapshot): WordInfo[] {
  const group = (w: WordInfo) => (w.n < THRESHOLDS.minTrialsForPercent ? 1 : w.accuracy < THRESHOLDS.accuracy ? 0 : 2)
  // A word that was only shown says nothing yet: between a mistake and a right answer.
  const score = (w: WordInfo) => (w.n ? w.accuracy : 0.5)
  const words = s.current.filter((w) => w.trials.length > 0)
  // Without chance, so the page shows the same words every time.
  return sortByKeys(words, (w) => [group(w), score(w), w.lastSeen], () => 0).slice(0, PRACTISE)
}
