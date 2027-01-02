import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { strToU8, unzipSync, zipSync } from 'fflate'
import { buildBackup, needsBackup, readBackup, restoreBackup } from '../backup/backup'
import { buildSnapshot } from '../engine/snapshot'
import { trial } from '../engine/testData'
import { LIBRARY } from '../library/library'
import { STORIES } from '../library/stories'
import { db } from './db'
import * as store from './store'

// The voice that comes with the app has said these so far.
vi.mock('../library/clips', () => ({ CLIPS: new Map(['dog', 'sleep'].map((id) => [id, `/${id}.mp3`])) }))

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
    const ids = await store.addPhotos(set.id, [{ photo: new Blob(['x']) }, { photo: new Blob(['y']) }])
    expect((await db.sets.get(set.id))!.wordIds).toEqual(ids)
    expect((await db.words.bulkGet(ids)).map((w) => w!.label)).toEqual(['', ''])
    expect(await store.findByLabel({ label: '' })).toBeUndefined()
  })

  test('a photo joins a word that is already there, with its recording', async () => {
    const [a, b] = [await store.createSet('a'), await store.createSet('b')]
    const [dog] = await store.addLibraryCards(a.id, [card('dog')])
    const [one, two] = await store.addPhotos(b.id, [{ photo: new Blob(['x']) }, { photo: new Blob(['y']) }])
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

  test('a joined photo brings what other children did with it', async () => {
    const set = await store.createSet('a')
    const [dog] = await store.addLibraryCards(set.id, [card('dog')])
    const [photo] = await store.addPhotos(set.id, [{ photo: new Blob(['x']) }])
    await db.trials.add(trial(photo, { id: 't', childId: 'other' }))
    await store.setKnown('other', photo, true)
    await store.joinWord(photo, dog)
    expect(await db.trials.get('t')).toMatchObject({ childId: 'other', wordId: dog })
    expect(await db.marks.count()).toBe(0)
  })

  test('a drawing knows what it belongs to, and for a photo the parent chooses', async () => {
    const child = await store.createChild({ name: '', worlds: ['vehicles'] })
    const set = await store.createSet('a')
    const [dog, sleep] = await store.addLibraryCards(set.id, [card('dog'), card('sleep')])
    const [cup, unknown] = await store.addPhotos(set.id, [{ photo: new Blob(['x']) }, { photo: new Blob(['y']) }])
    await store.updateWord(cup, { kind: 'dishes' })
    const kindOf = async (id: string) => (await store.loadGameData(child.id)).words.find((w) => w.id === id)!.kind
    expect(await Promise.all([dog, sleep, cup, unknown].map(kindOf))).toEqual(['animals', undefined, 'dishes', undefined])
    // Joined with another photo, the word keeps what was chosen.
    await store.joinWord(cup, unknown)
    expect(await kindOf(unknown)).toBe('dishes')
  })

  test('a cut photo takes the place of the first one, which is kept and can come back', async () => {
    const set = await store.createSet('a')
    const [id] = await store.addPhotos(set.id, [{ photo: new Blob(['table']) }])
    const stored = async () => {
      const [image] = await db.images.where('wordId').equals(id).toArray()
      const text = async (blobId?: string) => blobId && (await db.blobs.get(blobId))!.data.text()
      return { imageId: image.id, picture: await text(image.blobId), original: await text(image.originalBlobId), files: await db.blobs.count() }
    }
    const { imageId } = await stored()
    await store.turnedPhoto(imageId, new Blob(['table, turned']))
    expect(await stored()).toMatchObject({ picture: 'table, turned', original: undefined, files: 1 })
    await store.cutPhoto(imageId, new Blob(['card']))
    expect(await stored()).toMatchObject({ picture: 'card', original: 'table, turned', files: 2 })
    // Cut again and turned: the whole photo is still the first one.
    await store.cutPhoto(imageId, new Blob(['small card']))
    await store.turnedPhoto(imageId, new Blob(['small card, turned']))
    expect(await stored()).toMatchObject({ picture: 'small card, turned', original: 'table, turned', files: 2 })
    await store.uncutPhoto(imageId)
    expect(await stored()).toMatchObject({ picture: 'table, turned', original: undefined, files: 1 })
    await store.uncutPhoto(imageId)
    expect(await stored()).toMatchObject({ picture: 'table, turned', files: 1 })
  })

  test('a photo that was cut when it was added is deleted with its original', async () => {
    const set = await store.createSet('a')
    const [id] = await store.addPhotos(set.id, [{ photo: new Blob(['card']), original: new Blob(['table']) }])
    expect(await db.blobs.count()).toBe(2)
    expect((await buildBackup(0)).counts.photos).toBe(1)
    await store.deleteWord(id)
    expect(await db.blobs.count()).toBe(0)
  })

  test('a drawing joins a photographed word with the same label', async () => {
    const set = await store.createSet('a')
    const [id] = await store.addPhotos(set.id, [{ photo: new Blob(['x']) }])
    await store.updateWord(id, { label: ' כֶּלֶב ' })
    expect(await store.addLibraryCards(set.id, [card('dog'), card('cat')])).toContain(id)
    expect(await db.words.count()).toBe(2)
    expect(await db.images.where('wordId').equals(id).count()).toBe(2)
  })

  test('a set goes in and out of play, and a deleted one is forgotten', async () => {
    const { id } = await store.createChild({ name: '', worlds: [] })
    const off = async () => (await store.getChild())!.setsOff
    const a = await store.createSet('a')
    await store.setInPlay(id, a.id, false)
    await store.setInPlay(id, a.id, false)
    expect(await off()).toEqual([a.id])
    await store.setInPlay(id, a.id, true)
    expect(await off()).toEqual([])
    await store.setInPlay(id, a.id, false)
    await store.deleteSet(a.id)
    expect(await off()).toEqual([])
  })

  test('words move, are copied, and leave a set without being deleted', async () => {
    const a = await store.createSet('a')
    const [dog, cat, fish] = await store.addLibraryCards(a.id, [card('dog'), card('cat'), card('fish')])
    const b = await store.createSet('b', [fish])
    const of = async (id: string) => (await db.sets.get(id))!.wordIds
    await store.moveToSet([dog], b.id, a.id)
    await store.moveToSet([cat], b.id)
    expect([await of(a.id), await of(b.id)]).toEqual([[cat, fish], [fish, dog, cat]])
    await store.takeFromSet(b.id, [dog])
    expect(await of(b.id)).toEqual([fish, cat])
    expect(await db.words.get(dog)).toMatchObject({ hidden: false })
  })

  test('the two forms of a verb are two words, also when they are spelled alike', async () => {
    const set = await store.createSet('a')
    const [he, she] = await store.addLibraryCards(set.id, [card('drink'), card('drink_f')])
    expect(he).not.toBe(she)
    expect(await db.words.get(she)).toMatchObject({ label: 'ילדה שותה', form: 'f', verb: 'drink' })
  })

  test('a drawing of a verb makes the photo it joins a verb', async () => {
    const set = await store.createSet('a')
    const [id] = await store.addPhotos(set.id, [{ photo: new Blob(['x']) }])
    await store.updateWord(id, { label: 'שותה' })
    expect(await store.addLibraryCards(set.id, [card('drink')])).toEqual([id])
    // The family calls it "drinks", and so it stays.
    expect(await db.words.get(id)).toMatchObject({ label: 'שותה', category: 'verb', form: 'm', verb: 'drink' })
    // "A boy rides a bicycle" was only "rides" before.
    await store.updateWord(id, { label: 'רוכב' })
    expect(await store.findByLabel(card('ride'))).toMatchObject({ id })
    expect(await store.findByLabel(card('ride_f'))).toBeUndefined()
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

describe("a picture or a voice of the family's own", () => {
  const photo = (text: string) => ({ photo: new Blob([text]) })
  /** What is seen in the games, and what is heard. */
  async function lookAt(childId: string, id: string) {
    const info = buildSnapshot(await store.loadGameData(childId), (await store.getChild())!, Date.now()).info.get(id)!
    const seen = await Promise.all(info.images.map(async (i) => i.libraryId ?? (await db.blobs.get(i.blobId!))!.data.text()))
    return { seen, aside: info.aside.length, says: info.says, voice: info.voice, label: info.word.label, kind: info.word.kind }
  }
  async function dogCard() {
    const child = await store.createChild({ name: '', worlds: ['sea'] })
    const set = await store.createSet('a')
    const [dog] = await store.addLibraryCards(set.id, [card('dog')])
    return { childId: child.id, set, dog, look: () => lookAt(child.id, dog) }
  }

  test('a photo takes the place of the drawing, and everything else stays', async () => {
    const { set, dog, look } = await dogCard()
    await db.trials.add(trial(dog, { id: 't' }))
    await store.addOwnPicture(dog, photo('our dog'))
    expect(await look()).toEqual({ seen: ['our dog'], aside: 1, says: 'ready', voice: 'dog', label: 'כלב', kind: 'animals' })
    expect(await db.trials.get('t')).toMatchObject({ wordId: dog })
    // One tap back to the drawing, and the photo waits. Then both.
    await store.showPictures(dog, 'drawing')
    expect(await look()).toMatchObject({ seen: ['dog'], aside: 1 })
    await store.showPictures(dog, 'both')
    expect(await look()).toMatchObject({ seen: ['dog', 'our dog'], aside: 0 })
    await store.showPictures(dog, 'own')
    expect(await look()).toMatchObject({ seen: ['our dog'], aside: 1 })
    // The library knows that it is there already, also when its drawing isn't seen.
    expect(await store.addLibraryCards(set.id, [card('dog')])).toEqual([dog])
    expect(await look()).toMatchObject({ seen: ['our dog'] })
  })

  test('a photo is replaced by another one, and nothing is left behind', async () => {
    const { dog, look } = await dogCard()
    await store.addOwnPicture(dog, { ...photo('cut'), original: new Blob(['table']) })
    const image = (await db.images.toArray()).find((i) => i.source === 'photo')!
    await store.replacePhoto(image.id, photo('newer'))
    expect(await look()).toMatchObject({ seen: ['newer'], aside: 1 })
    expect((await db.images.get(image.id))!.originalBlobId).toBeUndefined()
    expect(await db.blobs.count()).toBe(1)
    await store.deleteWord(dog)
    expect([await db.blobs.count(), await db.images.count()]).toEqual([0, 0])
  })

  test('a photo that is named like a card takes its place, or stands next to it', async () => {
    const { childId, set, dog, look } = await dogCard()
    const [one, two] = await store.addPhotos(set.id, [photo('one'), photo('two')])
    await store.updateWord(one, { label: 'כלב' })
    // By its name alone it has the same voice, and could have the same drawing.
    expect(await lookAt(childId, one)).toMatchObject({ seen: ['one'], says: 'ready', voice: 'dog' })
    await store.joinWord(one, dog, true)
    expect(await look()).toMatchObject({ seen: ['one'], aside: 1 })
    await store.joinWord(two, dog)
    expect(await look()).toMatchObject({ seen: ['one', 'two'], aside: 1 })
    expect((await db.sets.get(set.id))!.wordIds).toEqual([dog])
  })

  test('a photo with the name of a drawing can become that drawing', async () => {
    const { childId, set } = await dogCard()
    const [cat] = await store.addPhotos(set.id, [photo('our cat')])
    await store.updateWord(cat, { label: 'חתול' })
    await store.addDrawing(cat, 'cat')
    expect(await lookAt(childId, cat)).toEqual({ seen: ['cat'], aside: 1, says: undefined, voice: undefined, label: 'חתול', kind: 'animals' })
    await store.showPictures(cat, 'own')
    expect(await lookAt(childId, cat)).toMatchObject({ seen: ['our cat'] })
  })

  test('the ready-made voice and a recording take turns, and both are kept', async () => {
    const { dog, look } = await dogCard()
    await store.setRecording(dog, clip('mine'))
    expect(await look()).toMatchObject({ says: 'own', voice: 'dog' })
    await store.preferVoice([dog], 'ready')
    expect(await look()).toMatchObject({ says: 'ready' })
    await store.preferVoice([dog], 'own')
    expect(await look()).toMatchObject({ says: 'own' })
    // Whoever records again wants to hear it.
    await store.preferVoice([dog], 'ready')
    await store.setRecording(dog, clip('better'))
    expect(await look()).toMatchObject({ says: 'own' })
    expect(await db.blobs.count()).toBe(1)
  })

  test('a card with another name can have the voice of a card, and gets a name if it has none', async () => {
    const { childId, set } = await dogCard()
    const [rexi, nameless] = await store.addPhotos(set.id, [photo('one'), photo('two')])
    await store.updateWord(rexi, { label: 'רקסי' })
    expect(await lookAt(childId, rexi)).toMatchObject({ says: undefined, voice: undefined })
    await store.chooseVoice(rexi, card('dog'))
    expect(await lookAt(childId, rexi)).toMatchObject({ says: 'ready', voice: 'dog', label: 'רקסי' })
    // The games know that it sounds like the other dog.
    const { words: read } = await store.loadGameData(childId)
    expect(read.map((w) => w.also)).toEqual(read.map((w) => (w.id === rexi ? 'כלב' : undefined)))
    await store.chooseVoice(nameless, card('sleep'))
    expect(await db.words.get(nameless)).toMatchObject({ label: card('sleep').label, category: 'verb', form: 'm', verb: 'sleep', voice: 'sleep' })
  })

  test('only what nobody says yet is left to record', async () => {
    const { set } = await dogCard()
    const added = await store.addLibraryCards(set.id, [card('dog'), card('cat'), card('sleep'), card('car')])
    await store.setRecording(added[3], clip('car'))
    expect(await store.unspoken(added, { readyVoice: true })).toEqual([added[1]])
    expect(await store.unspoken(added, { readyVoice: false })).toEqual([added[0], added[1], added[2]])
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
  // The iPad was put down for ten hours, and picked up for one more answer.
  await db.sessions.add({ id: 'long', startedAt: 1000, ...base })
  await db.trials.bulkAdd([trial('w', { sessionId: 'long', ts: 61_000 }), trial('w', { sessionId: 'long', ts: 36_061_000 })])
  await store.closeAbandonedRuns()
  expect(await db.sessions.get('long')).toMatchObject({ endedAt: 36_061_000, activeMs: 180_000 })
  expect(await db.sessions.get('cut')).toMatchObject({ endedAt: 5000, activeMs: 4000, endedReason: 'abandoned' })
  expect(await db.sessions.get('empty')).toBeUndefined()
  expect(await db.sessions.get('done')).toMatchObject({ endedReason: 'completed' })
})

test('a deleted game takes its answers with it, and leaves stickers and what was said', async () => {
  const child = await store.createChild({ name: 'a', worlds: [] })
  const base = { childId: child.id, dayKey: '2026-01-20', game: 'race' as const, startedAt: 1, appVersion: 'x' }
  await db.sessions.bulkAdd([{ id: 'wrong', ...base }, { id: 'right', ...base }])
  await db.trials.bulkAdd(['wrong', 'wrong', 'right'].map((sessionId) => trial('w', { childId: child.id, sessionId })))
  await db.stickers.add({ id: 'x', childId: child.id, sessionId: 'wrong', sticker: '🚒', reason: 'race', ts: 1 })
  await store.addSaid({ childId: child.id, wordId: 'w', sessionId: 'wrong' })
  await store.deleteGame('wrong')
  const data = await store.loadGameData(child.id)
  expect(data.sessions.map((s) => s.id)).toEqual(['right'])
  expect(data.trials.map((t) => t.sessionId)).toEqual(['right'])
  expect([await db.stickers.count(), data.said.length]).toEqual([1, 1])
})

describe('children', () => {
  test('keep a choice that was made while a game was open', async () => {
    const { id } = await store.createChild({ name: 'a', worlds: [] })
    // Two screens, and each one saves only what it changed.
    await store.updateSettings(id, { playAnyway: ['truefalse'] })
    await store.updateSettings(id, { memoryPairs: 6 })
    expect((await store.getChild())!.settings).toMatchObject({ playAnyway: ['truefalse'], memoryPairs: 6, findOptions: 3 })
  })

  test('share the cards, and nothing else', async () => {
    const set = await store.createSet('a')
    const [dog, cat] = await store.addLibraryCards(set.id, [card('dog'), card('cat')])
    const one = await store.createChild({ name: ' One ', worlds: ['space'] })
    const two = await store.createChild({ name: 'Two', worlds: [] })
    expect(await store.getChild()).toMatchObject({ name: 'Two', worlds: ['vehicles'] })
    await store.setKnown(one.id, dog, true)
    await store.setHidden(one.id, [dog, cat], true)
    await db.trials.add(trial(dog, { childId: two.id }))
    await store.addSaid({ childId: two.id, wordId: dog })

    const [a, b] = [await store.loadGameData(one.id), await store.loadGameData(two.id)]
    expect([a.words.length, b.words.length]).toEqual([2, 2])
    expect(a.marks).toMatchObject([{ hidden: true }, { hidden: true }])
    expect(a.marks.find((m) => m.wordId === dog)!.knownSince).toBeGreaterThan(0)
    expect([a.trials.length, a.said.length, b.marks.length, b.trials.length, b.said.length]).toEqual([0, 0, 0, 1, 1])

    await store.chooseChild(one.id)
    expect((await store.getChild())!.name).toBe('One')
    await store.deleteChild(one.id)
    expect((await store.getChild())!.name).toBe('Two')
    expect(await db.marks.count()).toBe(0)
    expect(await db.words.count()).toBe(2)
    expect((await store.loadGameData(two.id)).trials).toHaveLength(1)
  })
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
    await store.addReadyStories()
    const child = await store.createChild({ name: 'Test', worlds: ['sea'] })
    const set = await store.createSet('a')
    const [dog] = await store.addLibraryCards(set.id, [card('dog'), card('cat')])
    await store.setRecording(dog, clip('dog'))
    await store.addOwnPicture(dog, { photo: new Blob(['our dog'], { type: 'image/jpeg' }) })
    await store.preferVoice([dog], 'ready')
    await store.addPhotos(set.id, [{ photo: new Blob(['jpg'], { type: 'image/jpeg' }) }])
    await store.setKnown(child.id, dog, true)
    await db.trials.add(trial(dog))
    await store.addSaid({ childId: child.id, wordId: dog, note: 'at lunch', outside: true })
    await db.stickers.add({ id: 's', childId: child.id, sessionId: 's', sticker: '🚛', reason: 'perfect', ts: 1 })
  }

  test('restores exactly what was backed up', async () => {
    await fill()
    const before = await dump()
    const { file, counts } = await buildBackup(Date.now())
    expect(counts).toMatchObject({ sets: 1, words: 3, photos: 2, recordings: 1 })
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
    // The ready-made stories alone are nothing to lose.
    await store.addReadyStories()
    expect(await needsBackup(Date.now() + 9 * 86400000)).toBe(false)
    await store.setRecording('t_tower_1', clip('once'))
    expect(await needsBackup(Date.now())).toBe(true)
    await fill()
    expect(await needsBackup(Date.now())).toBe(false)
    expect(await needsBackup(Date.now() + 2 * 86400000)).toBe(true)
    await store.markBackedUp(0)
    expect(await needsBackup(6 * 86400000)).toBe(false)
    expect(await needsBackup(8 * 86400000)).toBe(true)
  })
})

describe('stories', () => {
  test('the ready-made ones come once, and keep what the family did with them', async () => {
    await store.addReadyStories()
    await store.setRecording('t_tower_1', clip('once'))
    await store.updateWord('t_tower_2', { label: 'בום!' })
    await store.addReadyStories()
    expect(await db.sets.count()).toBe(STORIES.length)
    expect(await db.words.count()).toBe(3 * STORIES.length)
    expect((await db.words.get('t_tower_1'))!.audioClipId).toBeTruthy()
    expect((await db.words.get('t_tower_2'))!.label).toBe('בום!')
    expect((await db.sets.get('story-tower'))!.wordIds).toEqual(['t_tower_1', 't_tower_2', 't_tower_3'])
  })

  test('a story of the family is told like the others, and leaves nothing behind when it is deleted', async () => {
    const child = await store.createChild({ name: 'a', worlds: [] })
    const photos = ['x', 'y', 'z'].map((text) => new Blob([text]))
    const { id, wordIds } = await store.createStory('הטיול', photos)
    expect((await db.sets.get(id))!).toMatchObject({ name: 'הטיול', story: 'own', wordIds })
    expect((await db.words.bulkGet(wordIds)).map((w) => w!.category)).toEqual(['sentence', 'sentence', 'sentence'])
    const data = await store.loadGameData(child.id)
    const s = buildSnapshot(data, child, 1)
    expect(s.inPlay).toEqual([])
    expect(s.stories.map((x) => [x.own, x.ready])).toEqual([[true, false]])
    await store.setRecording(wordIds[0], clip('a'))
    await db.trials.add(trial(wordIds[0]))
    await store.deleteStory(id)
    for (const table of [db.sets, db.words, db.images, db.blobs, db.trials]) expect(await table.count(), table.name).toBe(0)
  })

  test('only a story of the family can be deleted', async () => {
    await store.addReadyStories()
    await store.deleteStory('story-tower')
    expect(await db.sets.count()).toBe(STORIES.length)
  })

  test('a plan that is played alone leaves the stories as they were', async () => {
    await store.addReadyStories()
    const child = await store.createChild({ name: 'a', worlds: [] })
    const old = await store.createSet('old')
    await store.setInPlay(child.id, 'story-cat', false)
    await store.applyPlan(child.id, { name: 'אוכלים', goal: 'say', scenes: ['meal'], recall: [], known: [], dropped: [], alone: true, easier: false, fresh: [{ key: 'bread', card: card('bread') }], others: [] })
    expect((await db.children.get(child.id))!.setsOff.sort()).toEqual([old.id, 'story-cat'].sort())
  })

  test('a backup from before there were stories brings them along', async () => {
    await store.createSet('a')
    const { file } = await buildBackup(1)
    const read = readBackup(new Uint8Array(await file.arrayBuffer()))
    if (!read.ok) throw new Error(read.error)
    await restoreBackup(read.backup)
    expect(await db.sets.count()).toBe(1 + STORIES.length)
    // They don't count as sets and words of the family.
    expect((await buildBackup(1)).counts).toMatchObject({ sets: 1, words: 0 })
  })
})

describe('where do we start?', () => {
  const planned = (id: string, mark?: 'known' | 'new') => ({ key: id, card: card(id), ...(mark && { mark }) })
  const about = { name: 'אוכלים', goal: 'say' as const, scenes: ['meal' as const], recall: ['drink'], known: ['apple'], dropped: [], alone: true, easier: true }
  const start = async (id: string) => (await db.children.get(id))!.start!

  test('answers are kept one by one, and a mark takes the place of what a check showed', async () => {
    const child = await store.createChild({ name: 'a', worlds: [] })
    await store.updateStart(child.id, { age: 4 })
    await store.updateStart(child.id, { hears: 'yes' })
    await store.saveShowed(child.id, { apple: false, egg: true })
    await store.markStart(child.id, 'apple', 'understood')
    expect((await start(child.id)).answers).toEqual({ age: 4, hears: 'yes', signs: [], scenes: [], marks: { apple: 'understood' }, showed: { egg: true } })
  })

  test('a plan makes a set, marks what is understood, and takes the other sets out of play', async () => {
    const child = await store.createChild({ name: 'a', worlds: [] })
    const old = await store.createSet('old')
    const [bread] = await store.addLibraryCards(old.id, [card('bread')])
    await store.setKnown(child.id, bread, true)
    const { setId, wordIds } = await store.applyPlan(child.id, {
      ...about,
      fresh: [planned('drink', 'known'), planned('bread', 'new')],
      others: [planned('apple', 'known')],
    })
    expect((await db.sets.get(setId))!.wordIds).toEqual(wordIds)
    expect(wordIds[1]).toBe(bread)
    const marks = await Promise.all(wordIds.map(async (id) => (await db.marks.get([child.id, id]))!.knownSince !== undefined))
    expect(marks).toEqual([true, false, true])
    const after = (await db.children.get(child.id))!
    expect(after.setsOff).toEqual([old.id])
    expect(after.settings.findOptions).toBe(2)
    expect(after.start!.plan).toMatchObject({ setId, fresh: ['drink', 'bread'], recall: ['drink'], known: ['apple'] })
  })

  test('the next plan of the same scene changes its set, and keeps a card that the parent added', async () => {
    const child = await store.createChild({ name: 'a', worlds: [] })
    const first = await store.applyPlan(child.id, { ...about, fresh: [planned('drink'), planned('bread')], others: [planned('apple')] })
    const [photo] = await store.addPhotos(first.setId, [{ photo: new Blob(['x']) }])
    const second = await store.applyPlan(child.id, { ...about, fresh: [planned('bread'), planned('egg')], others: [planned('drink')], dropped: [first.wordIds[2]] })
    expect(second.setId).toBe(first.setId)
    const ids = (await db.sets.get(first.setId))!.wordIds
    expect(ids).toContain(photo)
    expect(ids).not.toContain(first.wordIds[2])
    expect(ids).toEqual(expect.arrayContaining(second.wordIds))
    // Another scene gets a set of its own.
    const third = await store.applyPlan(child.id, { ...about, name: 'בגינה', scenes: ['garden'], fresh: [planned('run_m')], others: [] })
    expect(third.setId).not.toBe(first.setId)
    expect((await db.children.get(child.id))!.setsOff).toContain(first.setId)
  })

  test('a backup keeps the answers and the plan', async () => {
    const child = await store.createChild({ name: 'a', worlds: [] })
    await store.applyPlan(child.id, { ...about, fresh: [planned('drink')], others: [] })
    const before = await start(child.id)
    const { file } = await buildBackup(1)
    const read = readBackup(new Uint8Array(await file.arrayBuffer()))
    if (!read.ok) throw new Error(read.error)
    await db.children.clear()
    await restoreBackup(read.backup)
    expect(await start(child.id)).toEqual(before)
  })
})
