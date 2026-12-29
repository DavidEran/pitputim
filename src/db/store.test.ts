import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, test } from 'vitest'
import { strToU8, unzipSync, zipSync } from 'fflate'
import { buildBackup, needsBackup, readBackup, restoreBackup } from '../backup/backup'
import { trial } from '../engine/testData'
import { LIBRARY } from '../library/library'
import { db } from './db'
import * as store from './store'

const card = (id: string) => LIBRARY.find((c) => c.id === id)!
const clip = (text: string) => new Blob([text], { type: 'audio/wav' })
const words = async () => (await db.words.toArray()).sort((a, b) => a.createdAt - b.createdAt)

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('cards', () => {
  test('library cards become words, in the order they were picked, with opposites linked', async () => {
    const set = await store.createSet('first')
    await store.addLibraryCards(set.id, [card('dog'), card('big'), card('small')])
    const [dog, big, small] = await words()
    expect([dog.label, big.label, small.label]).toEqual(['כלב', 'גדול', 'קטן'])
    expect(big.oppositeWordId).toBe(small.id)
    expect(small.oppositeWordId).toBe(big.id)
    expect((await db.sets.get(set.id))!.wordIds).toEqual([dog.id, big.id, small.id])
  })

  test('adding a drawing again keeps its word, even after it was hidden', async () => {
    const a = await store.createSet('a')
    const [dog] = await store.addLibraryCards(a.id, [card('dog')])
    await db.trials.add(trial(dog))
    await store.deleteWord(dog)
    expect(await db.words.get(dog)).toMatchObject({ hidden: true })
    const b = await store.createSet('b')
    expect(await store.addLibraryCards(b.id, [card('dog')])).toEqual([dog])
    expect(await db.words.get(dog)).toMatchObject({ hidden: false })
    expect(await db.images.count()).toBe(1)
  })

  test('photos are stored without a name, as separate words', async () => {
    const set = await store.createSet('a')
    const ids = await store.addPhotos(set.id, [new Blob(['x']), new Blob(['y'])])
    expect((await db.sets.get(set.id))!.wordIds).toEqual(ids)
    expect((await db.words.bulkGet(ids)).map((w) => w!.label)).toEqual(['', ''])
    expect(await store.findByLabel('')).toBeUndefined()
  })

  test('a photo joins a word that is already there, with its recording', async () => {
    const [a, b] = [await store.createSet('a'), await store.createSet('b')]
    const [dog] = await store.addLibraryCards(a.id, [card('dog')])
    const [one, two] = await store.addPhotos(b.id, [new Blob(['x']), new Blob(['y'])])
    await store.setRecording(one, clip('first'))
    await store.setRecording(two, clip('second'))
    await store.joinWord(one, dog)
    await store.joinWord(two, dog)
    expect((await db.words.toArray()).map((w) => w.id)).toEqual([dog])
    expect((await db.sets.get(b.id))!.wordIds).toEqual([dog])
    expect(await db.images.where('wordId').equals(dog).count()).toBe(3)
    // The first recording stays, and nothing is left behind.
    const kept = (await db.words.get(dog))!.audioClipId!
    expect(await (await db.blobs.get(kept))!.data.text()).toBe('first')
    expect(await db.blobs.count()).toBe(3)
  })

  test('a cropped photo takes the place of the first one', async () => {
    const set = await store.createSet('a')
    const [id] = await store.addPhotos(set.id, [new Blob(['x'])])
    const [image] = await db.images.where('wordId').equals(id).toArray()
    await store.replacePhoto(image.id, new Blob(['cropped']))
    const { blobId } = (await db.images.get(image.id))!
    expect(blobId).not.toBe(image.blobId)
    expect(await (await db.blobs.get(blobId!))!.data.text()).toBe('cropped')
    expect(await db.blobs.count()).toBe(1)
  })

  test('a drawing joins a photographed word with the same label', async () => {
    const set = await store.createSet('a')
    const [id] = await store.addPhotos(set.id, [new Blob(['x'])])
    await store.updateWord(id, { label: ' כֶּלֶב ' })
    expect(await store.addLibraryCards(set.id, [card('dog'), card('cat')])).toContain(id)
    expect(await db.words.count()).toBe(2)
    expect(await db.images.where('wordId').equals(id).count()).toBe(2)
  })

  test('a new set joins the ones chosen for practice, and a deleted one leaves them', async () => {
    const child = await store.createChild({ name: '', gender: 'boy', teachByDefault: true })
    const chosen = async () => (await store.getChild())!.settings.practiceScope
    const a = await store.createSet('a')
    expect(await chosen()).toEqual({ mode: 'auto' })
    await store.updateSettings(child, { practiceScope: { mode: 'custom', setIds: [a.id], categories: [] } })
    const b = await store.createSet('b')
    expect(await chosen()).toMatchObject({ setIds: [a.id, b.id] })
    await store.deleteSet(a.id)
    expect(await chosen()).toMatchObject({ setIds: [b.id] })
  })

  test('a word has one opposite, linked both ways', async () => {
    const set = await store.createSet('סט')
    const [big, small, open, closed] = await store.addLibraryCards(set.id, ['big', 'small', 'open', 'closed'].map(card))
    const opposites = async () => Object.fromEntries((await words()).map((w) => [w.id, w.oppositeWordId]))
    expect(await opposites()).toEqual({ [big]: small, [small]: big, [open]: closed, [closed]: open })
    await store.setOpposite(big, open)
    expect(await opposites()).toEqual({ [big]: open, [open]: big, [small]: undefined, [closed]: undefined })
    await store.setOpposite(open, undefined)
    expect(Object.values(await opposites())).toEqual([undefined, undefined, undefined, undefined])
  })

  test('a new recording replaces the old one', async () => {
    const set = await store.createSet('a')
    const [dog] = await store.addLibraryCards(set.id, [card('dog')])
    await store.setRecording(dog, clip('one'))
    await store.setRecording(dog, clip('two'))
    const [blob, ...rest] = await db.blobs.toArray()
    expect(rest).toEqual([])
    expect(await blob.data.text()).toBe('two')
    expect((await db.words.get(dog))!.audioClipId).toBe(blob.id)
  })

  test('deleting a set keeps words that another set uses, and leaves no files behind', async () => {
    const a = await store.createSet('a')
    const [dog, cat, fish] = await store.addLibraryCards(a.id, [card('dog'), card('cat'), card('fish')])
    await store.setRecording(cat, clip('cat'))
    await db.trials.add(trial(fish))
    const b = await store.createSet('b')
    await store.addLibraryCards(b.id, [card('dog')])
    await store.deleteSet(a.id)
    expect(await db.words.get(dog)).toMatchObject({ hidden: false })
    expect(await db.words.get(cat)).toBeUndefined()
    expect(await db.words.get(fish)).toMatchObject({ hidden: true })
    expect(await db.blobs.count()).toBe(0)
  })
})

test('runs cut off by closing the app are closed, and empty ones are dropped', async () => {
  const base = { childId: 'c', dayKey: '2026-01-20', game: 'find' as const, appVersion: 'x' }
  await db.sessions.bulkAdd([
    { id: 'cut', startedAt: 1000, ...base },
    { id: 'empty', startedAt: 1000, ...base },
    { id: 'done', startedAt: 1, endedAt: 2, endedReason: 'completed', ...base },
  ])
  await db.trials.bulkAdd([trial('w', { sessionId: 'cut', ts: 5000 }), trial('w', { sessionId: 'cut', ts: 3000 })])
  await store.closeAbandonedRuns()
  expect(await db.sessions.get('cut')).toMatchObject({ endedAt: 5000, activeMs: 4000, endedReason: 'abandoned' })
  expect(await db.sessions.get('empty')).toBeUndefined()
  expect(await db.sessions.get('done')).toMatchObject({ endedReason: 'completed' })
})

describe('backup', () => {
  const dump = async () =>
    Object.fromEntries(
      await Promise.all(
        db.tables
          .filter((t) => t.name !== 'meta')
          .map(async (t) => {
            const rows: { data?: unknown }[] = await t.toArray()
            const plain = await Promise.all(
              rows.map(async (r) => (r.data instanceof Blob ? { ...r, data: await r.data.text(), type: r.data.type } : r)),
            )
            return [t.name, plain]
          }),
      ),
    )

  async function fill() {
    await store.createChild({ name: 'Test', gender: 'girl', teachByDefault: false })
    const set = await store.createSet('a')
    const [dog] = await store.addLibraryCards(set.id, [card('dog'), card('cat')])
    await store.setRecording(dog, clip('dog'))
    await store.addPhotos(set.id, [new Blob(['jpg'], { type: 'image/jpeg' })])
    await store.setKnown(dog, true)
    await db.trials.add(trial(dog))
    await store.saveRecap('2026-01-20', [dog])
    await store.addUse(dog, 'at lunch')
    await db.stickers.add({ id: 's', sessionId: 's', sticker: '🚛', ts: 1 })
  }

  test('restores exactly what was backed up', async () => {
    await fill()
    const before = await dump()
    const { file, counts } = await buildBackup(Date.now())
    expect(counts).toMatchObject({ sets: 1, words: 3, photos: 1, recordings: 1 })
    expect(file.name).toMatch(/^pitputim-\d{4}-\d\d-\d\d\.vocabbackup$/)

    await store.createSet('something else')
    const read = readBackup(new Uint8Array(await file.arrayBuffer()))
    if (!read.ok) throw new Error(read.error)
    expect(read.backup.counts).toEqual(counts)
    await restoreBackup(read.backup)
    expect(await dump()).toEqual(before)
    expect(await needsBackup(Date.now())).toBe(false)
  })

  test('refuses files it cannot restore, and changes nothing', async () => {
    await fill()
    const { file } = await buildBackup(Date.now())
    const files = unzipSync(new Uint8Array(await file.arrayBuffer()))
    const data = JSON.parse(new TextDecoder().decode(files['data.json']))
    const withData = (change: object) =>
      readBackup(zipSync({ ...files, 'data.json': strToU8(JSON.stringify({ ...data, ...change })) }))
    expect(readBackup(strToU8('hello'))).toEqual({ ok: false, error: 'not-a-backup' })
    expect(readBackup(zipSync({ 'a.txt': strToU8('hi') }))).toEqual({ ok: false, error: 'not-a-backup' })
    expect(withData({ schemaVersion: 99 })).toEqual({ ok: false, error: 'newer-version' })
    expect(withData({ tables: {} })).toEqual({ ok: false, error: 'not-a-backup' })
    expect(readBackup(zipSync({ 'data.json': files['data.json'] }))).toEqual({ ok: false, error: 'damaged' })

    const before = await dump()
    const good = readBackup(new Uint8Array(await file.arrayBuffer()))
    if (!good.ok) throw new Error(good.error)
    const twice = { ...good.backup, tables: { ...good.backup.tables, words: [...good.backup.tables.words, good.backup.tables.words[0]] } }
    await expect(restoreBackup(twice)).rejects.toThrow()
    expect(await dump()).toEqual(before)
  })

  test('is due with cards and no recent backup', async () => {
    expect(await needsBackup(Date.now())).toBe(false)
    await fill()
    expect(await needsBackup(Date.now())).toBe(false)
    expect(await needsBackup(Date.now() + 2 * 86400000)).toBe(true)
    await store.markBackedUp(0)
    expect(await needsBackup(6 * 86400000)).toBe(false)
    expect(await needsBackup(8 * 86400000)).toBe(true)
  })
})
