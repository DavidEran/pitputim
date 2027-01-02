import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { db, SCHEMA_VERSION } from '../db/db'
import { addReadyStories } from '../db/store'
import { migrateV1, renameWho, type TablesV1 } from '../db/migrate'
import type { StoredBlob, Word, WordImage } from '../db/types'
import { dayKey } from '../engine/days'

/**
 * Backup and restore (spec §13): a zip with data.json, which holds every table,
 * and blobs/<id>, which holds the photos and recordings.
 */

const APP = 'pitputim'
const DATA_JSON = 'data.json'
const TABLES = ['children', 'sets', 'words', 'marks', 'images', 'sessions', 'trials', 'said', 'stickers'] as const
const TABLES_V1 = ['children', 'sets', 'words', 'images', 'sessions', 'trials', 'recaps', 'uses', 'stickers'] as const
type TableName = (typeof TABLES)[number]

interface BlobEntry {
  id: string
  kind: StoredBlob['kind']
  type: string
}

interface BackupData {
  app: typeof APP
  schemaVersion: number
  createdAt: number
  tables: Record<TableName, { [field: string]: unknown }[]>
  blobs: BlobEntry[]
}

export interface BackupCounts {
  sets: number
  words: number
  photos: number
  recordings: number
  playDays: number
}

export interface Backup {
  createdAt: number
  counts: BackupCounts
  tables: BackupData['tables']
  blobs: StoredBlob[]
}

export type RestoreError = 'not-a-backup' | 'newer-version' | 'damaged'

function count(tables: BackupData['tables'], blobs: { kind: StoredBlob['kind'] }[]): BackupCounts {
  const inSets = tables.sets.filter((s) => !s.story)
  const inStories = new Set(tables.sets.filter((s) => s.story).flatMap((s) => s.wordIds as string[]))
  return {
    sets: inSets.length,
    words: tables.words.filter((w) => !w.hidden && !inStories.has(w.id as string)).length,
    photos: tables.images.filter((i) => i.source === 'photo').length,
    recordings: blobs.filter((b) => b.kind === 'audio').length,
    playDays: new Set(tables.sessions.map((s) => s.dayKey)).size,
  }
}

const backupFileName = (now: number): string => `pitputim-${dayKey(now)}.vocabbackup`

/** Everything stored, as one file. Media is already compressed, so the zip only stores it. */
export async function buildBackup(now: number): Promise<{ file: File; counts: BackupCounts }> {
  const { tables, blobs } = await db.transaction('r', db.tables, async () => ({
    tables: Object.fromEntries(
      await Promise.all(TABLES.map(async (name) => [name, await db.table(name).toArray()] as const)),
    ) as BackupData['tables'],
    blobs: await db.blobs.toArray(),
  }))
  const data: BackupData = {
    app: APP,
    schemaVersion: SCHEMA_VERSION,
    createdAt: now,
    tables,
    blobs: blobs.map((b) => ({ id: b.id, kind: b.kind, type: b.data.type })),
  }
  const files: Record<string, Uint8Array> = { [DATA_JSON]: strToU8(JSON.stringify(data)) }
  for (const b of blobs) files[`blobs/${b.id}`] = new Uint8Array(await b.data.arrayBuffer())
  const zip = zipSync(files, { level: 0 })
  return {
    file: new File([zip as Uint8Array<ArrayBuffer>], backupFileName(now), { type: 'application/octet-stream' }),
    counts: count(tables, blobs),
  }
}

function isBackupData(value: unknown): value is BackupData {
  const d = value as Partial<BackupData> | null
  return (
    typeof d === 'object' &&
    d !== null &&
    d.app === APP &&
    typeof d.schemaVersion === 'number' &&
    typeof d.createdAt === 'number' &&
    Array.isArray(d.blobs) &&
    typeof d.tables === 'object' &&
    (d.schemaVersion === 1 ? TABLES_V1 : TABLES).every((name) =>
      Array.isArray((d.tables as Record<string, unknown>)[name]),
    )
  )
}

/** Reads and checks a backup file without changing anything. */
export function readBackup(bytes: Uint8Array): { ok: true; backup: Backup } | { ok: false; error: RestoreError } {
  let files: Record<string, Uint8Array>
  let data: unknown
  try {
    files = unzipSync(bytes)
    data = JSON.parse(strFromU8(files[DATA_JSON]))
  } catch {
    return { ok: false, error: 'not-a-backup' }
  }
  const version = (data as { app?: unknown; schemaVersion?: unknown } | null) ?? {}
  if (version.app === APP && typeof version.schemaVersion === 'number' && version.schemaVersion > SCHEMA_VERSION) {
    return { ok: false, error: 'newer-version' }
  }
  if (!isBackupData(data)) return { ok: false, error: 'not-a-backup' }
  const blobs: StoredBlob[] = []
  for (const b of data.blobs) {
    const content = files[`blobs/${b.id}`]
    if (!content) return { ok: false, error: 'damaged' }
    blobs.push({ id: b.id, kind: b.kind, data: new Blob([content as Uint8Array<ArrayBuffer>], { type: b.type }) })
  }
  const tables =
    data.schemaVersion === 1
      ? (migrateV1(data.tables as unknown as TablesV1) as unknown as BackupData['tables'])
      : data.tables
  if (data.schemaVersion < 3) {
    const renamed = new Map(renameWho(tables.words as unknown as Word[], tables.images as unknown as WordImage[]).map((w) => [w.id, w]))
    tables.words = tables.words.map((w) => (renamed.get(w.id as string) as unknown as typeof w) ?? w)
  }
  return { ok: true, backup: { createdAt: data.createdAt, counts: count(tables, blobs), tables, blobs } }
}

/** Replaces everything stored with the backup, or changes nothing if any part fails. */
export async function restoreBackup(backup: Backup): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) if (table.name !== 'meta') await table.clear()
    for (const name of TABLES) await db.table(name).bulkAdd(backup.tables[name])
    await db.blobs.bulkAdd(backup.blobs)
    await db.meta.put({ key: 'lastBackupAt', value: backup.createdAt })
  })
  // A backup from before there were stories has none.
  await addReadyStories()
}

const DAY = 24 * 60 * 60 * 1000

/** Whether to remind the parents: a week after the last backup, or a day after the first cards. */
export async function needsBackup(now: number): Promise<boolean> {
  const words = await db.words.toArray()
  // A ready-made story has no date, and is nothing to lose until somebody records it.
  const own = words.filter((w) => w.createdAt > 0)
  if (!own.length && !words.some((w) => w.audioClipId)) return false
  const row = await db.meta.get('lastBackupAt')
  const last = row?.key === 'lastBackupAt' ? row.value : undefined
  return last === undefined ? !own.length || now - Math.min(...own.map((w) => w.createdAt)) > DAY : now - last > 7 * DAY
}
