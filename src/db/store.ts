import { sameLabel } from '../engine/label'
import type { GameData } from '../engine/snapshot'
import type { LibraryCard } from '../library/library'
import { db, newId } from './db'
import {
  DEFAULT_SETTINGS,
  type CardSet,
  type Child,
  type Gender,
  type Settings,
  type Word,
} from './types'

/** Everything that changes the stored cards and settings. Each change is one transaction. */

export async function getChild(): Promise<Child | undefined> {
  const child = await db.children.toCollection().first()
  // Settings added in a later version get their defaults.
  return child && { ...child, settings: { ...DEFAULT_SETTINGS, ...child.settings } }
}

export async function createChild(about: { name: string; gender: Gender; teachByDefault: boolean }): Promise<Child> {
  const child: Child = {
    id: newId(),
    name: about.name.trim(),
    gender: about.gender,
    themeId: 'garbage-truck',
    createdAt: Date.now(),
    settings: { ...DEFAULT_SETTINGS, teachByDefault: about.teachByDefault },
  }
  await db.children.add(child)
  return child
}

export async function updateChild(child: Child, change: Partial<Pick<Child, 'name' | 'gender'>>): Promise<void> {
  await db.children.update(child.id, change)
}

export async function updateSettings(child: Child, change: Partial<Settings>): Promise<void> {
  await db.children.update(child.id, { settings: { ...child.settings, ...change } })
}

export async function loadGameData(): Promise<GameData> {
  const [sets, words, images, trials, sessions, recaps, uses] = await Promise.all([
    db.sets.toArray(),
    db.words.toArray(),
    db.images.toArray(),
    db.trials.toArray(),
    db.sessions.toArray(),
    db.recaps.toArray(),
    db.uses.toArray(),
  ])
  return { sets, words, images, trials, sessions, recaps, uses }
}

/** A new set. When the parent practices only chosen sets, it joins them: new cards are there to be played. */
export async function createSet(name: string): Promise<CardSet> {
  const set: CardSet = {
    id: newId(),
    name: name.trim(),
    createdAt: Date.now(),
    wordIds: [],
    pinned: false,
    archived: false,
  }
  await db.transaction('rw', db.sets, db.children, async () => {
    await db.sets.add(set)
    await db.children.toCollection().modify(({ settings: { practiceScope: scope } }) => {
      if (scope?.mode === 'custom' && scope.setIds.length) scope.setIds.push(set.id)
    })
  })
  return set
}

export async function updateSet(
  id: string,
  change: Partial<Pick<CardSet, 'name' | 'pinned' | 'archived'>>,
): Promise<void> {
  await db.sets.update(id, change)
}

async function addToSet(setId: string, wordIds: string[]): Promise<void> {
  await db.sets
    .where('id')
    .equals(setId)
    .modify((set) => {
      set.wordIds = [...new Set([...set.wordIds, ...wordIds])]
    })
}

/**
 * Adds library drawings to a set, and returns their word ids. A drawing that was
 * added before keeps its word, with its recording and its history. A drawing of a
 * word that was photographed joins it as another picture.
 */
export async function addLibraryCards(setId: string, cards: LibraryCard[]): Promise<string[]> {
  return db.transaction('rw', db.sets, db.words, db.images, async () => {
    const now = Date.now()
    const wordOf = new Map<string, string>()
    for (const image of await db.images.where('libraryId').above('').toArray()) {
      if (image.libraryId) wordOf.set(image.libraryId, image.wordId)
    }
    const added: string[] = []
    for (const [i, card] of cards.entries()) {
      let wordId = wordOf.get(card.id)
      if (wordId) {
        await db.words.update(wordId, { hidden: false })
      } else {
        wordId = (await findByLabel(card.label))?.id
        if (!wordId) {
          wordId = newId()
          // One millisecond apart, so the cards keep the order they were picked in.
          await db.words.add({ id: wordId, label: card.label, category: card.category, hidden: false, createdAt: now + i })
        }
        await db.images.add({
          id: newId(),
          wordId,
          source: 'library',
          libraryId: card.id,
          role: 'practice',
          createdAt: now + i,
        })
        wordOf.set(card.id, wordId)
      }
      added.push(wordId)
      const opposite = card.opposite && wordOf.get(card.opposite)
      if (opposite) {
        await db.words.update(wordId, { oppositeWordId: opposite })
        await db.words.update(opposite, { oppositeWordId: wordId })
      }
    }
    await addToSet(setId, added)
    return added
  })
}

/** A visible word with this label, so a new picture can join it. */
export async function findByLabel(label: string): Promise<Word | undefined> {
  return (await db.words.toArray()).find((w) => !w.hidden && sameLabel(w, { label }))
}

/** Adds photos to a set, each as a new word without a name. Returns the word ids. */
export async function addPhotos(setId: string, photos: Blob[]): Promise<string[]> {
  return db.transaction('rw', db.sets, db.words, db.images, db.blobs, async () => {
    const ids: string[] = []
    for (const data of photos) {
      const [wordId, blobId, createdAt] = [newId(), newId(), Date.now()]
      await db.words.add({ id: wordId, label: '', category: 'noun', hidden: false, createdAt })
      await db.blobs.add({ id: blobId, kind: 'image', data })
      await db.images.add({ id: newId(), wordId, source: 'photo', blobId, role: 'practice', createdAt })
      ids.push(wordId)
    }
    await addToSet(setId, ids)
    return ids
  })
}

/** Puts another photo, such as a cropped one, in place of a photo. */
export async function replacePhoto(imageId: string, photo: Blob): Promise<void> {
  await db.transaction('rw', db.images, db.blobs, async () => {
    const old = (await db.images.get(imageId))?.blobId
    const blobId = newId()
    await db.blobs.add({ id: blobId, kind: 'image', data: photo })
    await db.images.update(imageId, { blobId })
    if (old) await db.blobs.delete(old)
  })
}

/** Makes a new photo another picture of a word that is already there. Its recording is kept if the word has none. */
export async function joinWord(photoWordId: string, wordId: string): Promise<void> {
  await db.transaction('rw', db.sets, db.words, db.images, db.blobs, db.uses, async () => {
    const [from, into] = await db.words.bulkGet([photoWordId, wordId])
    if (!from || !into) return
    await db.images.where('wordId').equals(from.id).modify({ wordId: into.id })
    await db.uses.where('wordId').equals(from.id).modify({ wordId: into.id })
    await db.sets.toCollection().modify((set) => {
      set.wordIds = [...new Set(set.wordIds.map((id) => (id === from.id ? into.id : id)))]
    })
    if (from.audioClipId) {
      if (into.audioClipId) await db.blobs.delete(from.audioClipId)
      else await db.words.update(into.id, { audioClipId: from.audioClipId })
    }
    await db.words.delete(from.id)
  })
}

export async function updateWord(id: string, change: Partial<Pick<Word, 'label' | 'category'>>): Promise<void> {
  await db.words.update(id, change)
}

/** Links two words as opposites, in both directions, or removes the link. */
export async function setOpposite(wordId: string, oppositeId: string | undefined): Promise<void> {
  await db.transaction('rw', db.words, async () => {
    const pair = [wordId, oppositeId].filter((id) => id !== undefined)
    // A word has one opposite, so earlier partners lose their link.
    for (const w of await db.words.toArray()) {
      if (w.oppositeWordId && (pair.includes(w.id) || pair.includes(w.oppositeWordId))) {
        await db.words.update(w.id, { oppositeWordId: undefined })
      }
    }
    if (!oppositeId) return
    await db.words.update(wordId, { oppositeWordId: oppositeId })
    await db.words.update(oppositeId, { oppositeWordId: wordId })
  })
}

/** Stores a recording of the word, in place of an earlier one. */
export async function setRecording(wordId: string, clip: Blob): Promise<void> {
  await db.transaction('rw', db.words, db.blobs, async () => {
    const word = await db.words.get(wordId)
    if (!word) return
    const old = word.audioClipId
    const audioClipId = newId()
    await db.blobs.add({ id: audioClipId, kind: 'audio', data: clip })
    await db.words.update(wordId, { audioClipId })
    if (old) await db.blobs.delete(old)
  })
}

/** Marks a word as already known, or takes the mark back. */
export async function setKnown(wordId: string, known: boolean): Promise<void> {
  await db.words.update(wordId, { knownSince: known ? Date.now() : undefined })
}

/** Takes words out of every set. A word with history is hidden, and any other is deleted with its files. */
async function removeWords(wordIds: string[]): Promise<void> {
  await db.sets.toCollection().modify((set) => {
    set.wordIds = set.wordIds.filter((id) => !wordIds.includes(id))
  })
  for (const id of wordIds) {
    if (await db.trials.where('wordId').equals(id).count()) {
      await db.words.update(id, { hidden: true })
      continue
    }
    const word = await db.words.get(id)
    const images = await db.images.where('wordId').equals(id).toArray()
    await db.blobs.bulkDelete([word?.audioClipId, ...images.map((i) => i.blobId)].filter((x) => x !== undefined))
    await db.images.bulkDelete(images.map((i) => i.id))
    await db.uses.where('wordId').equals(id).delete()
    if (word?.oppositeWordId) await db.words.update(word.oppositeWordId, { oppositeWordId: undefined })
    await db.words.delete(id)
  }
}

export async function deleteWord(id: string): Promise<void> {
  await db.transaction('rw', [db.sets, db.words, db.images, db.blobs, db.trials, db.uses], () => removeWords([id]))
}

/** Deletes a set. Its words stay if another set has them. */
export async function deleteSet(id: string): Promise<void> {
  await db.transaction('rw', [db.sets, db.words, db.images, db.blobs, db.trials, db.uses, db.children], async () => {
    const set = await db.sets.get(id)
    if (!set) return
    await db.sets.delete(id)
    await db.children.toCollection().modify(({ settings: { practiceScope: scope } }) => {
      if (scope?.mode === 'custom') scope.setIds = scope.setIds.filter((x) => x !== id)
    })
    const kept = new Set((await db.sets.toArray()).flatMap((s) => s.wordIds))
    await removeWords(set.wordIds.filter((w) => !kept.has(w)))
  })
}

/** Runs cut off by closing the app get an end (spec §5.2). Called when the app opens. */
export async function closeAbandonedRuns(): Promise<void> {
  const open = await db.sessions.filter((s) => s.endedAt === undefined).toArray()
  for (const s of open) {
    const trials = await db.trials.where('sessionId').equals(s.id).sortBy('ts')
    const endedAt = trials.at(-1)?.ts
    if (endedAt === undefined) await db.sessions.delete(s.id)
    else await db.sessions.update(s.id, { endedAt, activeMs: endedAt - s.startedAt, endedReason: 'abandoned' })
  }
}

export async function markBackedUp(now: number): Promise<void> {
  await db.meta.put({ key: 'lastBackupAt', value: now })
}

export async function saveRecap(dayKey: string, saidWordIds: string[]): Promise<void> {
  await db.recaps.put({ dayKey, saidWordIds, ts: Date.now() })
}

export async function addUse(wordId: string, note: string): Promise<void> {
  await db.uses.add({ id: newId(), wordId, ts: Date.now(), ...(note.trim() ? { note: note.trim() } : {}) })
}
