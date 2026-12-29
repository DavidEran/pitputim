/** The stored data (spec §6). IDs are UUIDs, times are epoch milliseconds, and days are local dates. */

export type Gender = 'boy' | 'girl'
export type Category = 'verb' | 'noun' | 'adjective' | 'other'
export type GameId = 'teach' | 'find' | 'race' | 'puzzle' | 'reveal' | 'truefalse' | 'missing'

export type PracticeScope = { mode: 'auto' } | { mode: 'custom'; setIds: string[]; categories: Category[] }

export interface Settings {
  /** Whether Teach is recommended for new words. */
  teachByDefault: boolean
  /** The "what is this?" moment: the card grows, waits, and then the word is said. */
  namingPrompt: boolean
  namingPauseMs: number
  findWordsPerRun: number
  findOptions: 2 | 3 | 4
  raceSquares: number
  puzzlePieces: 'auto' | 4 | 6 | 9
  puzzleGhost: boolean
  practiceScope: PracticeScope
}

export const DEFAULT_SETTINGS: Settings = {
  teachByDefault: true,
  namingPrompt: true,
  namingPauseMs: 3000,
  findWordsPerRun: 10,
  findOptions: 3,
  raceSquares: 6,
  puzzlePieces: 'auto',
  puzzleGhost: true,
  practiceScope: { mode: 'auto' },
}

/** One per install. */
export interface Child {
  id: string
  name: string
  gender: Gender
  themeId: string
  createdAt: number
  settings: Settings
}

export interface CardSet {
  id: string
  name: string
  createdAt: number
  wordIds: string[]
  /** Counts as current even when it isn't the newest set. */
  pinned: boolean
  /** Out of play. */
  archived: boolean
}

export interface Word {
  id: string
  label: string
  category: Category
  /** A StoredBlob id. A word without a recording is silent, and the parent says it. */
  audioClipId?: string
  oppositeWordId?: string
  /** When a parent marked the word as already known. */
  knownSince?: number
  /** Out of play, but kept for its history. */
  hidden: boolean
  createdAt: number
}

export interface WordImage {
  id: string
  wordId: string
  source: 'photo' | 'library'
  /** Photos. */
  blobId?: string
  /** Library drawings: an id in art/cards.json, which is never removed or reused. */
  libraryId?: string
  role: 'practice' | 'probe'
  createdAt: number
}

export interface StoredBlob {
  id: string
  kind: 'image' | 'audio'
  data: Blob
}

export type EndReason = 'completed' | 'time' | 'parent' | 'abandoned'

/** One run of a mini-game. */
export interface Session {
  id: string
  childId: string
  dayKey: string
  game: GameId
  startedAt: number
  endedAt?: number
  activeMs?: number
  endedReason?: EndReason
  appVersion: string
}

export interface TrialOption {
  wordId: string
  imageId: string
  position: number
}

/** One thing the child did. The parent's turns in Race are not stored. */
export interface Trial {
  id: string
  sessionId: string
  dayKey: string
  game: GameId
  kind: 'selection' | 'judgment' | 'activity'
  round?: 1 | 2
  /** The target. */
  wordId: string
  imageId: string
  probe: boolean
  options?: TrialOption[]
  chosenWordId?: string
  chosenPosition?: number
  firstTryCorrect?: boolean
  attempts?: number
  /** From the end of the most recent play of the word to the first tap. */
  responseMs?: number
  audioSource?: 'clip' | 'silent'
  replays?: number
  tf?: { cardWordId: string; audioWordId: string; expected: boolean; answered: boolean }
  puzzle?: { pieces: number; durationMs: number; helpsUsed: number; completed: boolean }
  reveal?: { durationMs: number; completed: boolean }
  ts: number
}

/** Every "what is this?" moment. */
export interface NamingEvent {
  id: string
  sessionId: string
  dayKey: string
  wordId: string
  ts: number
  skippedByParent: boolean
}

/** The optional daily recap: the words the child said that day. */
export interface DayRecap {
  dayKey: string
  saidWordIds: string[]
  ts: number
}

/** The optional "heard it" log: a word used in daily life. */
export interface SpontaneousUse {
  id: string
  wordId: string
  ts: number
  note?: string
}

export interface StickerAward {
  id: string
  sessionId: string
  /** An emoji from the theme's list. */
  sticker: string
  ts: number
}

export interface Meta {
  key: 'lastBackupAt' | 'persistGranted'
  value: number | boolean
}
