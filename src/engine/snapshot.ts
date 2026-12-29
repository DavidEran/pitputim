import type {
  CardSet,
  Category,
  DayRecap,
  PracticeScope,
  Session,
  SpontaneousUse,
  Trial,
  Word,
  WordImage,
} from '../db/types'
import { dayKey } from './days'
import { isSelection, recentAccuracy, stageOf, type Stage } from './stages'

/** What the engine knows about a word at the start of a run. */
export interface WordInfo {
  word: Word
  images: WordImage[]
  trials: Trial[]
  stage: Stage
  /** Selection trials in the last 10, and how many were right on the first try. */
  n: number
  accuracy: number
  selectionsToday: number
  /** 0 if the word was never shown. */
  lastSeen: number
  /** How often another word was picked for this one. */
  confusedWith: Map<string, number>
}

export interface GameData {
  sets: CardSet[]
  words: Word[]
  images: WordImage[]
  trials: Trial[]
  sessions: Session[]
  recaps: DayRecap[]
  uses: SpontaneousUse[]
}

export interface Snapshot {
  today: string
  info: Map<string, WordInfo>
  /** Words of the newest set and the pinned sets, or of the chosen practice scope. */
  current: WordInfo[]
  /** Older words whose turn it is. */
  review: WordInfo[]
  /** current and review together. */
  inPlay: WordInfo[]
  sessions: Session[]
  trials: Trial[]
}

function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const group = groups.get(key(item))
    if (group) group.push(item)
    else groups.set(key(item), [item])
  }
  return groups
}

/** The word a wrong answer was confused with (spec §11.2), or undefined. */
export function confusionOf(t: Trial): { target: string; chosen: string } | undefined {
  if (t.probe || t.firstTryCorrect !== false) return undefined
  if (t.kind === 'selection' && t.chosenWordId && t.chosenWordId !== t.wordId) {
    return { target: t.wordId, chosen: t.chosenWordId }
  }
  // "Yes, that's it" about the wrong picture.
  if (t.tf && !t.tf.expected && t.tf.answered) return { target: t.tf.audioWordId, chosen: t.tf.cardWordId }
  return undefined
}

/** Play days a known word rests between reviews, by stage. */
const REST_DAYS: Record<Stage, number> = { 0: 0, 1: 0, 2: 1, 3: 3 }

export function buildSnapshot(data: GameData, scope: PracticeScope, now: number): Snapshot {
  const today = dayKey(now)
  const trials = [...data.trials].sort((a, b) => a.ts - b.ts)
  const byWord = groupBy(trials, (t) => t.wordId)
  const imagesByWord = groupBy(data.images, (i) => i.wordId)
  const usesByWord = groupBy(data.uses, (u) => u.wordId)
  const confusions = new Map<string, Map<string, number>>()
  for (const t of trials) {
    const c = confusionOf(t)
    if (!c) continue
    const counts = confusions.get(c.target) ?? new Map<string, number>()
    counts.set(c.chosen, (counts.get(c.chosen) ?? 0) + 1)
    confusions.set(c.target, counts)
  }

  const info = new Map<string, WordInfo>()
  for (const word of data.words) {
    const own = byWord.get(word.id) ?? []
    info.set(word.id, {
      word,
      images: imagesByWord.get(word.id) ?? [],
      trials: own,
      stage: stageOf({
        trials: own,
        knownSince: word.knownSince,
        saidDays: data.recaps.filter((r) => r.saidWordIds.includes(word.id)).length,
        useDays: new Set((usesByWord.get(word.id) ?? []).map((u) => dayKey(u.ts))).size,
      }),
      ...recentAccuracy(own),
      selectionsToday: own.filter((t) => isSelection(t) && t.dayKey === today).length,
      lastSeen: own.length ? own[own.length - 1].ts : 0,
      confusedWith: confusions.get(word.id) ?? new Map(),
    })
  }

  const { current, review } = wordsInPlay(data, info, scope, today)
  return { today, info, current, review, inPlay: [...current, ...review], sessions: data.sessions, trials }
}

/** A photo waits until it has a name or a recording: before that, nobody can tell what the word is. */
const playable = (w: WordInfo | undefined): w is WordInfo =>
  w !== undefined && !w.word.hidden && (w.word.label !== '' || w.word.audioClipId !== undefined) && w.images.some((i) => i.role === 'practice')

function wordsOf(sets: CardSet[], info: Map<string, WordInfo>): WordInfo[] {
  const ids = new Set(sets.flatMap((s) => s.wordIds))
  return [...ids].map((id) => info.get(id)).filter(playable)
}

/** Spec §8.1. */
function wordsInPlay(
  data: GameData,
  info: Map<string, WordInfo>,
  scope: PracticeScope,
  today: string,
): { current: WordInfo[]; review: WordInfo[] } {
  if (scope.mode === 'custom') {
    const chosen = data.sets.filter((s) => scope.setIds.includes(s.id))
    const sets = chosen.length ? chosen : data.sets.filter((s) => !s.archived)
    const fits = (c: Category) => scope.categories.length === 0 || scope.categories.includes(c)
    return { current: wordsOf(sets, info).filter((w) => fits(w.word.category)), review: [] }
  }
  const active = data.sets
    .filter((s) => !s.archived && wordsOf([s], info).length > 0)
    .sort((a, b) => b.createdAt - a.createdAt)
  const currentSets = active.filter((s, i) => i === 0 || s.pinned)
  const current = wordsOf(currentSets, info)
  const inCurrent = new Set(current.map((w) => w.word.id))

  const playDays = [...new Set(data.sessions.map((s) => s.dayKey))].filter((d) => d < today).sort()
  const review = wordsOf(active, info).filter((w) => {
    if (inCurrent.has(w.word.id)) return false
    const rest = REST_DAYS[w.stage]
    const recent = rest ? playDays.slice(-rest) : []
    return !w.trials.some((t) => recent.includes(t.dayKey))
  })
  return { current, review }
}
