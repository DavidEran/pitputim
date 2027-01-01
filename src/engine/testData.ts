import { DEFAULT_SETTINGS, type CardSet, type Child, type GameId, type Said, type Session, type Settings, type Trial, type Word } from '../db/types'
import { dayKey } from './days'
import type { Rng } from './random'
import { buildSnapshot, type GameData, type Snapshot } from './snapshot'

/** Made-up data for the engine's tests. */

export const DAY = 24 * 60 * 60 * 1000
/** Noon, so a few hours either way stay on the same local date. */
export const NOW = new Date(2026, 0, 20, 12).getTime()

export function seeded(seed = 1): Rng {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

let serial = 0

/** A word, with what a parent may have marked on it. */
export type TestWord = Word & { knownSince?: number; off?: boolean }

export const word = (id: string, over: Partial<TestWord> = {}): TestWord => ({
  id,
  label: id,
  category: 'noun',
  hidden: false,
  createdAt: 0,
  ...over,
})

export const cardSet = (id: string, wordIds: string[], over: Partial<CardSet> = {}): CardSet => ({
  id,
  name: id,
  wordIds,
  createdAt: 0,
  ...over,
})

export function trial(wordId: string, over: Partial<Trial> = {}): Trial {
  const ts = over.ts ?? NOW
  return {
    id: `t${serial++}`,
    childId: 'c',
    sessionId: 's',
    dayKey: dayKey(ts),
    game: 'find',
    kind: 'selection',
    wordId,
    imageId: `${wordId}-image`,
    probe: false,
    firstTryCorrect: true,
    ts,
    ...over,
  }
}

/** A ready-made story: its set, and its three pictures. */
export const storySet = (id: string, over: Partial<CardSet> = {}): CardSet => cardSet(`story-${id}`, [1, 2, 3].map((n) => `t_${id}_${n}`), { story: id, ...over })
export const storyWords = (id: string, over: Partial<TestWord> = {}): TestWord[] => [1, 2, 3].map((n) => word(`t_${id}_${n}`, { category: 'sentence', ...over }))

/** Selection trials from a string such as '++-+', one minute apart. */
export const trials = (wordId: string, results: string, from = NOW): Trial[] =>
  [...results].map((r, i) => trial(wordId, { firstTryCorrect: r === '+', ts: from + i * 60000 }))

export const session = (game: GameId, startedAt = NOW): Session => ({
  id: `s${serial++}`,
  childId: 'c',
  dayKey: dayKey(startedAt),
  game,
  startedAt,
  activeMs: 120000,
  appVersion: 'test',
})

export const said = (wordId: string, ts: number, over: Partial<Said> = {}): Said => ({
  id: `x${serial++}`,
  childId: 'c',
  wordId,
  dayKey: dayKey(ts),
  ts,
  ...over,
})

export const child = (over: Partial<Child> = {}, settings: Partial<Settings> = {}): Child => ({
  id: 'c',
  name: 'Test',
  worlds: ['vehicles'],
  setsOff: [],
  createdAt: 0,
  settings: { ...DEFAULT_SETTINGS, ...settings },
  ...over,
})

export function snapshot(
  data: Partial<GameData> & { words?: TestWord[] },
  who: Child = child(),
  now = NOW,
): Snapshot {
  const words: TestWord[] = data.words ?? []
  return buildSnapshot(
    {
      sets: [cardSet('set', words.map((w) => w.id))],
      images: words.map((w) => ({ id: `${w.id}-image`, wordId: w.id, source: 'library', libraryId: w.id, role: 'practice', createdAt: 0 })),
      trials: [],
      sessions: [],
      said: [],
      marks: words.map((w) => ({ childId: 'c', wordId: w.id, knownSince: w.knownSince, hidden: w.off })),
      ...data,
      words,
    },
    who,
    now,
  )
}

export const ids = (words: { word: Word }[]): string[] => words.map((w) => w.word.id)
