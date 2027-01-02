import { dayKey } from '../engine/days'
import { normalizeLabel } from '../engine/label'
import { LENGTHS } from '../engine/length'
import { LIBRARY } from '../library/library'
import {
  DEFAULT_SETTINGS,
  WORLD_IDS,
  type CardSet,
  type Child,
  type Said,
  type Session,
  type Settings,
  type StickerAward,
  type Trial,
  type Word,
  type WordImage,
  type WordMark,
  type WorldId,
} from './types'

/** Settings that ended. */
interface OldSettings {
  /** Until 1.4: the length of Find in words, and of the race in steps. */
  findWordsPerRun?: number
  raceSquares?: number
  /** In 1.4: one racer, by its world. */
  racer?: WorldId | 'surprise'
}

/** The settings as any version stored them. What was added later gets its default. */
export function settingsOf({ findWordsPerRun = 0, raceSquares: _, racer, ...stored }: Partial<Settings> & OldSettings = {}): Settings {
  return {
    ...DEFAULT_SETTINGS,
    length: findWordsPerRun >= 12 ? LENGTHS.medium : LENGTHS.short,
    racers: racer === 'surprise' ? [...WORLD_IDS] : racer ? [racer] : [],
    ...stored,
  }
}

/**
 * Version 3: a verb and a feeling say who it is about, "ילד ישן" and not only "ישן". A word that
 * somebody recorded keeps its name, since that is what is heard, and so does one with a name of its own.
 * Returns only the words that change. Used by the database upgrade and for older backups.
 */
export function renameWho(words: Word[], images: WordImage[]): Word[] {
  const cards = new Map(LIBRARY.map((c) => [c.id, c]))
  const cardOf = new Map(images.flatMap((i) => (i.libraryId ? [[i.wordId, cards.get(i.libraryId)] as const] : [])))
  return words.flatMap((w) => {
    const card = cardOf.get(w.id)
    return card?.word && !w.audioClipId && normalizeLabel(w.label) === card.word ? [{ ...w, label: card.label }] : []
  })
}

/**
 * Version 1 of the stored data had one child, and kept what belongs to a child on
 * the words and sets. Used by the database upgrade and for backups of that version.
 */

interface ChildV1 {
  id: string
  name: string
  createdAt: number
  settings?: Partial<Omit<Settings, 'puzzlePieces'>> &
    OldSettings & {
      puzzlePieces?: number | 'auto'
      practiceScope?: { mode: 'auto' } | { mode: 'custom'; setIds: string[] }
    }
}
type SetV1 = CardSet & { pinned?: boolean; archived?: boolean }
type WordV1 = Word & { knownSince?: number }

export interface TablesV1 {
  children: ChildV1[]
  sets: SetV1[]
  words: WordV1[]
  images: WordImage[]
  sessions: Session[]
  trials: Omit<Trial, 'childId'>[]
  recaps: { dayKey: string; saidWordIds: string[]; ts: number }[]
  uses: { id: string; wordId: string; ts: number; note?: string }[]
  stickers: { id: string; sessionId: string; sticker: string; ts: number }[]
}

export interface TablesV2 {
  children: Child[]
  sets: CardSet[]
  words: Word[]
  marks: WordMark[]
  images: WordImage[]
  sessions: Session[]
  trials: Trial[]
  said: Said[]
  stickers: StickerAward[]
}

export function migrateV1(old: TablesV1): TablesV2 {
  const [first] = old.children
  const childId = first?.id ?? ''
  const scope = first?.settings?.practiceScope
  const chosen = scope?.mode === 'custom' && scope.setIds.length ? scope.setIds : undefined
  const isOff = (s: SetV1) => (chosen ? !chosen.includes(s.id) : s.archived === true)
  // A word can have a photo too, which says nothing about its form.
  const cardOf = new Map(old.images.flatMap((i) => (i.libraryId ? [[i.wordId, LIBRARY.find((c) => c.id === i.libraryId)]] : [])))

  return {
    children: old.children.map(({ id, name, createdAt, settings = {} }) => {
      const { puzzlePieces, findWordsPerRun, findOptions = 3, puzzleGhost = true } = settings
      return {
        id,
        name,
        createdAt,
        worlds: ['vehicles'],
        setsOff: old.sets.filter(isOff).map((s) => s.id),
        settings: settingsOf({
          // Recorded words must not disappear until the parent chooses.
          verbForms: 'both',
          findWordsPerRun,
          findOptions,
          puzzlePieces: puzzlePieces === 9 || puzzlePieces === 6 ? 9 : 4,
          puzzleGhost,
        }),
      }
    }),
    sets: old.sets.map(({ id, name, createdAt, wordIds }) => ({ id, name, createdAt, wordIds })),
    words: old.words.map(({ knownSince: _, ...word }) => {
      const card = cardOf.get(word.id)
      return { ...word, ...(card?.form ? { form: card.form, verb: card.verb } : {}) }
    }),
    marks: old.words.flatMap((w) =>
      w.knownSince === undefined ? [] : [{ childId, wordId: w.id, knownSince: w.knownSince }],
    ),
    images: old.images,
    sessions: old.sessions,
    trials: old.trials.map((t) => ({ ...t, childId })),
    said: [
      ...old.recaps.flatMap((r) =>
        r.saidWordIds.map((wordId) => ({ id: `${r.dayKey}-${wordId}`, childId, wordId, dayKey: r.dayKey, ts: r.ts })),
      ),
      ...old.uses.map((u) => ({ ...u, childId, dayKey: dayKey(u.ts), outside: true })),
    ],
    stickers: old.stickers.map((s) => ({ ...s, childId, reason: 'gift' as const })),
  }
}
