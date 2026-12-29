import Dexie, { type EntityTable, type Table } from 'dexie'
import type {
  CardSet,
  Child,
  DayRecap,
  Meta,
  NamingEvent,
  Session,
  SpontaneousUse,
  StickerAward,
  StoredBlob,
  Trial,
  Word,
  WordImage,
} from './types'

/** Also written into backups. A change to the stored data adds a Dexie version and a backup migration. */
export const SCHEMA_VERSION = 1

export class PitputimDb extends Dexie {
  children!: EntityTable<Child, 'id'>
  sets!: EntityTable<CardSet, 'id'>
  words!: EntityTable<Word, 'id'>
  images!: EntityTable<WordImage, 'id'>
  blobs!: EntityTable<StoredBlob, 'id'>
  sessions!: EntityTable<Session, 'id'>
  trials!: EntityTable<Trial, 'id'>
  namings!: EntityTable<NamingEvent, 'id'>
  recaps!: EntityTable<DayRecap, 'dayKey'>
  uses!: EntityTable<SpontaneousUse, 'id'>
  stickers!: EntityTable<StickerAward, 'id'>
  meta!: Table<Meta, Meta['key']>

  constructor(name = 'pitputim') {
    super(name)
    this.version(SCHEMA_VERSION).stores({
      children: 'id',
      sets: 'id, createdAt',
      words: 'id',
      images: 'id, wordId, libraryId',
      blobs: 'id',
      sessions: 'id, dayKey, game, startedAt',
      trials: 'id, wordId, [wordId+ts], sessionId, dayKey, ts',
      namings: 'id, wordId, dayKey',
      recaps: 'dayKey',
      uses: 'id, wordId',
      stickers: 'id, ts',
      meta: 'key',
    })
  }
}

export const db = new PitputimDb()

export const newId = (): string => crypto.randomUUID()
