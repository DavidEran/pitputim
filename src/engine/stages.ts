import type { Trial } from '../db/types'

/** How a word becomes known (spec §7). Defaults, until a speech-language pathologist has reviewed them. */
export const THRESHOLDS = {
  window: 10,
  accuracy: 0.8,
  minDays: 2,
  regressAccuracy: 0.6,
  recapDays: 3,
  useDays: 2,
  confusionMin: 3,
  minTrialsForPercent: 5,
}
export type Thresholds = typeof THRESHOLDS

/** 0 new, 1 understands, 2 says, 3 uses alone. */
export type Stage = 0 | 1 | 2 | 3

export const isSelection = (t: Trial): boolean => t.kind === 'selection' && !t.probe

/** First-try accuracy over the last `count` selection trials. `trials` are one word's, oldest first. */
export function recentAccuracy(trials: Trial[], count = THRESHOLDS.window): { n: number; accuracy: number } {
  const last = trials.filter(isSelection).slice(-count)
  return { n: last.length, accuracy: last.length ? last.filter((t) => t.firstTryCorrect).length / last.length : 0 }
}

/**
 * Whether the child understands the word now. The word's trials are replayed in
 * order: it becomes known by the rule or by the parent's mark, stops being known
 * when accuracy drops, and can become known again.
 */
export function understands(trials: Trial[], knownSince: number | undefined, th: Thresholds = THRESHOLDS): boolean {
  let known = false
  let marked = knownSince === undefined
  let last: Trial[] = []
  const mark = () => {
    marked = true
    known = true
    last = [] // What came before the mark is not held against it.
  }
  for (const t of trials) {
    if (!isSelection(t)) continue
    if (!marked && t.ts >= knownSince!) mark()
    last = [...last, t].slice(-th.window)
    if (last.length < th.window) continue
    const accuracy = last.filter((x) => x.firstTryCorrect).length / last.length
    if (known) known = accuracy >= th.regressAccuracy
    else known = accuracy >= th.accuracy && new Set(last.map((x) => x.dayKey)).size >= th.minDays
  }
  if (!marked) mark()
  return known
}

export interface WordEvidence {
  /** The word's trials, oldest first. */
  trials: Trial[]
  knownSince?: number
  /** Days on which the recap says the child said the word. */
  saidDays: number
  /** Days with a "heard it" log. */
  useDays: number
}

/** The highest stage whose rule is met. Hearing the child say a word is evidence that the child knows it. */
export function stageOf(e: WordEvidence, th: Thresholds = THRESHOLDS): Stage {
  if (e.useDays >= th.useDays) return 3
  if (e.saidDays >= th.recapDays) return 2
  return understands(e.trials, e.knownSince, th) ? 1 : 0
}
