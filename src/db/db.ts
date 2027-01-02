import Dexie, { type EntityTable, type Table } from 'dexie'
import { DB_NAME } from '../platform/address'
import { migrateV1, renameWho, type TablesV1 } from './migrate'
import type {
  CardSet,
  Child,
  Meta,
  Said,
  Session,
  StickerAward,
  StoredBlob,
  Trial,
  Word,
  WordImage,
  WordMark,
} from './types'

/** Also written into backups. A change to the stored data adds a Dexie version and a step in migrate.ts. */
export const SCHEMA_VERSION = 3

export class PitputimDb extends Dexie {
  children!: EntityTable<Child, 'id'>
  sets!: EntityTable<CardSet, 'id'>
  words!: EntityTable<Word, 'id'>
  images!: EntityTable<WordImage, 'id'>
  blobs!: EntityTable<StoredBlob, 'id'>
  sessions!: EntityTable<Session, 'id'>
  trials!: EntityTable<Trial, 'id'>
  marks!: Table<WordMark, [childId: string, wordId: string]>
  said!: EntityTable<Said, 'id'>
  stickers!: EntityTable<StickerAward, 'id'>
  meta!: Table<Meta, Meta['key']>

  constructor(name = DB_NAME) {
    super(name)
    this.version(1).stores({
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
    this.version(2)
      .stores({
        marks: '[childId+wordId]',
        trials: 'id, childId, wordId, sessionId',
        said: 'id, childId, wordId',
        stickers: 'id, childId',
        sessions: 'id, childId',
        namings: null,
        recaps: null,
        uses: null,
      })
      .upgrade(async (tx) => {
        const names = ['children', 'sets', 'words', 'images', 'sessions', 'trials', 'recaps', 'uses', 'stickers'] as const
        const old = Object.fromEntries(
          await Promise.all(names.map(async (name) => [name, await tx.table(name).toArray()] as const)),
        ) as unknown as TablesV1
        for (const [name, rows] of Object.entries(migrateV1(old))) {
          await tx.table(name).clear()
          await tx.table(name).bulkAdd(rows)
        }
      })
    this.version(3)
      .stores({})
      .upgrade(async (tx) => {
        await tx.table('words').bulkPut(renameWho(await tx.table('words').toArray(), await tx.table('images').toArray()))
      })
  }
}

export const db = new PitputimDb()

export const newId = (): string => crypto.randomUUID()
