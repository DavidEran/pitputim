import type { Said, Session } from '../db/types'
import { dayKey } from './days'
import { progressRows } from './progress'
import { sortByKeys } from './random'
import { confusionOf, type Snapshot, type WordInfo } from './snapshot'
import { stageOf, THRESHOLDS } from './stages'

/** The whole progress at a glance (spec §11.2). */

const WEEKS = 8
const PRACTISE = 5
const PAIRS = 3
/** Words that were mixed up longer ago may be clear by now. */
const PAIR_DAYS = 28

export interface Played {
  days: number
  minutes: number
}

export interface Pair {
  words: [WordInfo, WordInfo]
  count: number
}

export interface Summary {
  thisWeek: Played
  lastWeek: Played
  /** Became known in the games, or by being said on enough days. */
  learned: number
  /** Marked by a parent as known. They say nothing about learning. */
  marked: number
  /** Met in a game, and not known yet. */
  learning: number
  /** Not met yet. */
  waiting: number
  /** How many words were learned by the end of each week, oldest first. The last one is this week. */
  weeks: { start: number; learned: number }[]
  practise: WordInfo[]
  pairs: Pair[]
}

/** The start of the week that `ts` is in, or of one `back` weeks earlier. A week starts on Sunday. */
export function weekStart(ts: number, back = 0): number {
  const d = new Date(ts)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay() - 7 * back).getTime()
}

function played(sessions: Session[], from: number, to: number): Played {
  const own = sessions.filter((s) => s.startedAt >= from && s.startedAt < to)
  const ms = own.reduce((sum, s) => sum + (s.activeMs ?? 0), 0)
  return { days: new Set(own.map((s) => s.dayKey)).size, minutes: own.length ? Math.max(1, Math.round(ms / 60_000)) : 0 }
}

/** Every rule of §7, with only what had happened before `end`. */
function knownBy(info: WordInfo, said: Said[], end: number): boolean {
  const before = said.filter((x) => x.dayKey < dayKey(end))
  const days = (list: Said[]) => new Set(list.map((x) => x.dayKey)).size
  return stageOf({ trials: info.trials.filter((t) => t.ts < end), saidDays: days(before), useDays: days(before.filter((x) => x.outside)) }) > 0
}

export function summary(s: Snapshot, said: Said[], now: number): Summary {
  const words = progressRows(s).map((r) => r.info)
  const own = words.filter((w) => w.knownSince === undefined)
  const learned = own.filter((w) => w.stage > 0).length
  const met = (w: WordInfo) => w.trials.length > 0 || w.saidDays > 0

  const saidOf = new Map(own.map((w) => [w.word.id, said.filter((x) => x.wordId === w.word.id && x.how !== 'repeat')]))
  const first = Math.min(now, ...s.sessions.map((x) => x.startedAt))
  const weeks: Summary['weeks'] = [{ start: weekStart(now), learned }]
  while (weeks.length < WEEKS && weeks[0].start > first) {
    const end = weeks[0].start
    weeks.unshift({ start: weekStart(now, weeks.length), learned: own.filter((w) => knownBy(w, saidOf.get(w.word.id)!, end)).length })
  }

  return {
    thisWeek: played(s.sessions, weekStart(now), Infinity),
    lastWeek: played(s.sessions, weekStart(now, 1), weekStart(now)),
    learned,
    marked: words.filter((w) => w.stage > 0).length - learned,
    learning: words.filter((w) => w.stage === 0 && met(w)).length,
    waiting: words.filter((w) => w.stage === 0 && !met(w)).length,
    weeks,
    practise: toPractise(s),
    pairs: mixedUp(s, now),
  }
}

/** Words in play that were met and aren't known: the hard ones, then those with few answers, then those that are nearly there. */
function toPractise(s: Snapshot): WordInfo[] {
  const group = (w: WordInfo) => (w.n < THRESHOLDS.minTrialsForPercent ? 1 : w.accuracy < THRESHOLDS.accuracy ? 0 : 2)
  const words = s.current.filter((w) => w.trials.length > 0)
  // Without chance, so the page shows the same words every time.
  return sortByKeys(words, (w) => [group(w), group(w) === 0 ? w.accuracy : 0, w.lastSeen], () => 0).slice(0, PRACTISE)
}

/** Pairs of words in play that were taken for each other lately, in either direction. */
function mixedUp(s: Snapshot, now: number): Pair[] {
  const playing = new Map(s.inPlay.map((w) => [w.word.id, w]))
  const since = now - PAIR_DAYS * 24 * 60 * 60 * 1000
  const pairs = new Map<string, Pair>()
  for (const t of s.trials) {
    const c = t.ts >= since ? confusionOf(t) : undefined
    const [a, b] = [playing.get(c?.target ?? ''), playing.get(c?.chosen ?? '')]
    // Two known words are clear by now.
    if (!a || !b || (a.stage > 0 && b.stage > 0)) continue
    const key = [a.word.id, b.word.id].sort().join()
    const pair = pairs.get(key) ?? { words: [a, b], count: 0 }
    pair.count++
    pairs.set(key, pair)
  }
  return [...pairs.values()]
    .filter((p) => p.count >= THRESHOLDS.confusionMin)
    .sort((a, b) => b.count - a.count)
    .slice(0, PAIRS)
}
