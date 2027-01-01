import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { buildBackup, readBackup, restoreBackup } from '../backup/backup'
import { db } from '../db/db'
import * as store from '../db/store'
import type { StickerAward, WorldId } from '../db/types'
import { isFull, onPage, waiting } from '../theme/album'
import { PAGE_STICKERS } from '../theme/places'
import { giveSticker, loadKit, openPage, stick, type Kit } from './kit'

/** The album as the app keeps it: in the kit at once, and stored in the background. */

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

const before = (childId: string, count: number): StickerAward[] =>
  Array.from({ length: count }, (_, i) => ({ id: `old${i}`, childId, sticker: i % 2 ? '🚒' : 'art:vehicles-green', reason: 'perfect', ts: i }))

const kit = async (): Promise<Kit> => (await loadKit())!

/** What is saved in the background is there after the next transaction on the same tables. */
const saved = () => db.transaction('rw', db.children, db.stickers, () => {})

test('a new child has an empty first page, from what they like', async () => {
  const child = await store.createChild({ name: '', worlds: ['sea'] })
  expect((await kit()).child.album).toEqual(['sea'])
  await saved()
  // Nothing was collected yet, so another choice of the parent counts.
  await store.updateChild(child.id, { worlds: ['space'] as WorldId[] })
  expect((await kit()).child.album).toEqual(['space'])
  await saved()
  giveSticker(await kit(), 'parent')
  await saved()
  await store.updateChild(child.id, { worlds: ['fairy'] as WorldId[] })
  expect((await kit()).child.album).toEqual(['space'])
})

test('stickers from before the pages get their places once, and then the child decides', async () => {
  const child = await store.createChild({ name: '', worlds: ['vehicles'] })
  await db.stickers.bulkAdd(before(child.id, PAGE_STICKERS + 1))
  const first = await kit()
  expect(first.child.album).toEqual(['city', 'build'])
  expect(onPage(first.stickers, 0)).toHaveLength(PAGE_STICKERS)
  await saved()

  const award = giveSticker(first, 'parent')
  expect(waiting(first.stickers)).toEqual([award])
  stick(first, 'old0', { page: 0, x: 0.2, y: 0.3 })
  stick(first, award.id, { page: 1, x: 0.5, y: 0.6 })
  expect(waiting(first.stickers)).toEqual([])
  openPage(first, 'sea')
  await saved()

  const again = await kit()
  expect(again.child.album).toEqual(['city', 'build', 'sea'])
  expect(again.stickers).toEqual(first.stickers)
  expect(again.stickers.find((s) => s.id === 'old0')!.at).toEqual({ page: 0, x: 0.2, y: 0.3 })
})

test('twelve stickers fill a page, and the next ones wait for another', async () => {
  await store.createChild({ name: '', worlds: ['animals'] })
  const one = await kit()
  for (let i = 0; i < PAGE_STICKERS; i++) stick(one, giveSticker(one, 'race').id, { page: 0, x: 0.5, y: 0.5 })
  expect(isFull(one.stickers, 0)).toBe(true)
  giveSticker(one, 'perfect')
  expect(waiting(one.stickers)).toHaveLength(1)
})

test('a backup keeps the album as it was', async () => {
  await store.createChild({ name: '', worlds: ['vehicles'] })
  const one = await kit()
  stick(one, giveSticker(one, 'parent').id, { page: 0, x: 0.4, y: 0.7 })
  giveSticker(one, 'parent')
  openPage(one, 'farm')
  await saved()
  const { file } = await buildBackup(Date.now())
  const read = readBackup(new Uint8Array(await file.arrayBuffer()))
  await Promise.all(db.tables.map((t) => t.clear()))
  expect(read.ok).toBe(true)
  if (read.ok) await restoreBackup(read.backup)
  const back = await kit()
  expect(back.child.album).toEqual(['city', 'farm'])
  expect(back.stickers).toEqual(one.stickers)
})
