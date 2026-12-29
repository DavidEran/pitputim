import type { CardSet, GameId, PracticeScope, Session, Trial, Word } from '../db/types'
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

export const word = (id: string, over: Partial<Word> = {}): Word => ({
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
  pinned: false,
  archived: false,
  ...over,
})

export function trial(wordId: string, over: Partial<Trial> = {}): Trial {
  const ts = over.ts ?? NOW
  return {
    id: `t${serial++}`,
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

export function snapshot(
  data: Partial<GameData>,
  scope: PracticeScope = { mode: 'auto' },
  now = NOW,
): Snapshot {
  const words = data.words ?? []
  return buildSnapshot(
    {
      sets: [cardSet('set', words.map((w) => w.id))],
      images: words.map((w) => ({ id: `${w.id}-image`, wordId: w.id, source: 'library', role: 'practice', createdAt: 0 })),
      trials: [],
      sessions: [],
      recaps: [],
      uses: [],
      ...data,
      words,
    },
    scope,
    now,
  )
}

export const ids = (words: { word: Word }[]): string[] => words.map((w) => w.word.id)
