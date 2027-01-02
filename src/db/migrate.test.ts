import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { strToU8, zipSync } from 'fflate'
import { expect, test } from 'vitest'
import { readBackup, restoreBackup } from '../backup/backup'
import { buildSnapshot } from '../engine/snapshot'
import { PitputimDb } from './db'
import { renameWho, settingsOf, type TablesV1 } from './migrate'
import * as store from './store'
import { WORLD_IDS } from './types'

/** Data as version 1.0 stored it. */
const DAY1 = new Date(2026, 0, 19, 12).getTime()
const day = (n: number) => `2026-01-${n}`
const V1: TablesV1 & { namings: object[] } = {
  children: [
    {
      id: 'c',
      name: 'Test',
      createdAt: 1,
      settings: { findOptions: 4, findWordsPerRun: 12, raceSquares: 8, puzzlePieces: 'auto', practiceScope: { mode: 'auto' } },
    },
  ],
  sets: [
    { id: 'old', name: 'old', createdAt: 1, wordIds: ['dog'], pinned: false, archived: true },
    { id: 'new', name: 'new', createdAt: 2, wordIds: ['dog2', 'eat', 'photo'], pinned: true, archived: false },
  ],
  words: [
    { id: 'dog', label: 'כלב', category: 'noun', hidden: false, createdAt: 1, audioClipId: 'clip' },
    { id: 'dog2', label: 'חתול', category: 'noun', hidden: false, createdAt: 2, knownSince: 5 },
    { id: 'eat', label: 'אוכלת', category: 'verb', hidden: false, createdAt: 3 },
    { id: 'photo', label: 'סבון', category: 'noun', hidden: false, createdAt: 4 },
  ],
  images: [
    { id: 'i1', wordId: 'dog', source: 'library', libraryId: 'dog', role: 'practice', createdAt: 1 },
    { id: 'i2', wordId: 'dog2', source: 'library', libraryId: 'cat', role: 'practice', createdAt: 1 },
    { id: 'i3', wordId: 'eat', source: 'library', libraryId: 'eat', role: 'practice', createdAt: 1 },
    { id: 'i3b', wordId: 'eat', source: 'photo', blobId: 'jpg2', role: 'practice', createdAt: 2 },
    { id: 'i4', wordId: 'photo', source: 'photo', blobId: 'jpg', role: 'practice', createdAt: 1 },
  ],
  sessions: [{ id: 's', childId: 'c', dayKey: day(19), game: 'find', startedAt: DAY1, endedAt: DAY1 + 1, appVersion: '1' }],
  trials: [
    {
      id: 't',
      sessionId: 's',
      dayKey: day(19),
      game: 'find',
      kind: 'selection',
      wordId: 'eat',
      imageId: 'i3',
      probe: false,
      firstTryCorrect: true,
      ts: DAY1,
    },
  ],
  recaps: [
    { dayKey: day(18), saidWordIds: ['eat', 'dog'], ts: 1 },
    { dayKey: day(19), saidWordIds: ['eat'], ts: 2 },
  ],
  uses: [{ id: 'u', wordId: 'eat', ts: DAY1, note: 'lunch' }],
  stickers: [{ id: 'st', sessionId: 's', sticker: '🚛', ts: 3 }],
  namings: [{ id: 'n', sessionId: 's', dayKey: day(19), wordId: 'eat', ts: 1, skippedByParent: false }],
}
const BLOBS = [
  { id: 'clip', kind: 'audio', text: 'sound', type: 'audio/wav' },
  { id: 'jpg', kind: 'image', text: 'photo', type: 'image/jpeg' },
] as const

async function check(db: PitputimDb) {
  const child = (await db.children.toArray())[0]
  expect(child).toEqual({
    id: 'c',
    name: 'Test',
    createdAt: 1,
    worlds: ['vehicles'],
    setsOff: ['old'],
    settings: {
      verbForms: 'both',
      readyVoice: true,
      teachSays: 'tap',
      length: 14,
      findOptions: 4,
      raceSide: 'right',
      memoryPairs: 3,
      playAnyway: [],
      racers: [],
      puzzlePieces: 4,
      puzzleGhost: true,
    },
  })
  expect(await db.words.get('eat')).toMatchObject({ label: 'ילדה אוכלת', form: 'f', verb: 'eat' })
  expect(await db.words.get('dog')).toMatchObject({ audioClipId: 'clip' })
  expect(await db.marks.toArray()).toEqual([{ childId: 'c', wordId: 'dog2', knownSince: 5 }])
  expect(await db.trials.toArray()).toEqual([{ ...V1.trials[0], childId: 'c' }])
  expect(await db.sessions.toArray()).toEqual(V1.sessions)
  expect(await db.stickers.toArray()).toEqual([{ ...V1.stickers[0], childId: 'c', reason: 'gift' }])
  const said = await db.said.toArray()
  expect(said.map((x) => [x.dayKey, x.wordId, x.outside ?? false]).sort()).toEqual([
    [day(18), 'dog', false],
    [day(18), 'eat', false],
    [day(19), 'eat', false],
    [day(19), 'eat', true],
  ])
  const texts = await Promise.all((await db.blobs.toArray()).map(async (b) => [b.id, await b.data.text(), b.data.type]))
  expect(texts).toEqual(BLOBS.map((b) => [b.id, b.text, b.type]))
}

test('the stored data of version 1 is carried over', async () => {
  const old = new Dexie('upgrade')
  old.version(1).stores({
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
  for (const [name, rows] of Object.entries(V1)) await old.table(name).bulkAdd(rows)
  await old.table('blobs').bulkAdd(BLOBS.map((b) => ({ id: b.id, kind: b.kind, data: new Blob([b.text], { type: b.type }) })))
  await old.table('meta').put({ key: 'lastBackupAt', value: 7 })
  old.close()

  const db = new PitputimDb('upgrade')
  await check(db)
  expect(await db.meta.get('lastBackupAt')).toEqual({ key: 'lastBackupAt', value: 7 })
  expect(db.tables.map((t) => t.name)).not.toContain('recaps')
})

test('a backup of version 1 is restored in the new shape', async () => {
  const data = {
    app: 'pitputim',
    schemaVersion: 1,
    createdAt: 9,
    tables: V1,
    blobs: BLOBS.map(({ id, kind, type }) => ({ id, kind, type })),
  }
  const files = Object.fromEntries(BLOBS.map((b) => [`blobs/${b.id}`, strToU8(b.text)]))
  const read = readBackup(zipSync({ 'data.json': strToU8(JSON.stringify(data)), ...files }))
  if (!read.ok) throw new Error(read.error)
  await restoreBackup(read.backup)
  const { db } = await import('./db')
  await check(db)
  const child = (await store.getChild())!
  const s = buildSnapshot(await store.loadGameData(child.id), child, DAY1)
  expect(s.inPlay.map((w) => w.word.id)).toEqual(['dog2', 'eat', 'photo'])
})

test('since version 3 a verb says who it is about, unless the family recorded it or named it', () => {
  const words = [
    { id: 'plain', label: 'ישן' },
    { id: 'recorded', label: 'ישנה', audioClipId: 'clip' },
    { id: 'named', label: 'הולך לישון' },
    { id: 'ride', label: 'רוכב' },
    { id: 'dog', label: 'כלב' },
    { id: 'photo', label: 'ישן' },
  ].map((w) => ({ category: 'verb' as const, hidden: false, createdAt: 1, ...w }))
  const cards = { plain: 'sleep', recorded: 'sleep_f', named: 'sleep', ride: 'ride', dog: 'dog' }
  const images = Object.entries(cards).map(([wordId, libraryId]) => ({ id: wordId, wordId, libraryId, source: 'library' as const, role: 'practice' as const, createdAt: 1 }))
  expect(renameWho(words, images).map((w) => [w.id, w.label])).toEqual([
    ['plain', 'ילד ישן'],
    ['ride', 'ילד רוכב על אופניים'],
  ])
})

test('the new names arrive with an update from version 2, and from a backup of it', async () => {
  const tables = {
    children: [],
    sets: [{ id: 's', name: 's', createdAt: 1, wordIds: ['plain', 'recorded'] }],
    words: [
      { id: 'plain', label: 'ישן', category: 'verb', form: 'm', verb: 'sleep', hidden: false, createdAt: 1 },
      { id: 'recorded', label: 'ישנה', category: 'verb', form: 'f', verb: 'sleep', hidden: false, createdAt: 1, audioClipId: 'clip' },
    ],
    images: [
      { id: 'i1', wordId: 'plain', source: 'library', libraryId: 'sleep', role: 'practice', createdAt: 1 },
      { id: 'i2', wordId: 'recorded', source: 'library', libraryId: 'sleep_f', role: 'practice', createdAt: 1 },
    ],
    sessions: [],
    trials: [],
    marks: [],
    said: [],
    stickers: [],
  }
  const labels = async (db: PitputimDb) => (await db.words.toArray()).map((w) => [w.id, w.label])
  const renamed = [
    ['plain', 'ילד ישן'],
    ['recorded', 'ישנה'],
  ]

  const old = new Dexie('upgrade-2')
  old.version(2).stores({
    children: 'id',
    sets: 'id, createdAt',
    words: 'id',
    images: 'id, wordId, libraryId',
    blobs: 'id',
    sessions: 'id, childId',
    trials: 'id, childId, wordId, sessionId',
    marks: '[childId+wordId]',
    said: 'id, childId, wordId',
    stickers: 'id, childId',
    meta: 'key',
  })
  for (const [name, rows] of Object.entries(tables)) await old.table(name).bulkAdd(rows)
  old.close()
  expect(await labels(new PitputimDb('upgrade-2'))).toEqual(renamed)

  const data = { app: 'pitputim', schemaVersion: 2, createdAt: 9, tables, blobs: [{ id: 'clip', kind: 'audio', type: 'audio/wav' }] }
  const read = readBackup(zipSync({ 'data.json': strToU8(JSON.stringify(data)), 'blobs/clip': strToU8('sound') }))
  if (!read.ok) throw new Error(read.error)
  expect(read.backup.tables.words.map((w) => [w.id, w.label])).toEqual(renamed)
})

test('the racer of version 1.4 becomes a list', () => {
  expect(settingsOf({}).racers).toEqual([])
  expect(settingsOf({ racer: 'space' }).racers).toEqual(['space'])
  // A surprise in every game: the racers of all the worlds that the child likes.
  expect(settingsOf({ racer: 'surprise' }).racers).toEqual(WORLD_IDS)
  // What was chosen since then counts.
  expect(settingsOf({ racer: 'space', racers: ['plane'] }).racers).toEqual(['plane'])
  expect(settingsOf({ racer: 'space' })).not.toHaveProperty('racer')
})
