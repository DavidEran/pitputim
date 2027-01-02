import { sameLabel } from '../engine/label'
import { dayKey } from '../engine/days'
import { playedMs } from '../engine/progress'
import { soundOf, type GameData } from '../engine/snapshot'
import { startOf } from '../engine/start'
import { OWN } from '../engine/stories'
import { LIBRARY, libraryCard, STORY_CARDS, type LibraryCard } from '../library/library'
import { STORIES } from '../library/stories'
import { db, newId } from './db'
import { settingsOf } from './migrate'
import {
  DEFAULT_SETTINGS,
  type CardSet,
  type Child,
  type PlaceId,
  type Said,
  type Settings,
  type Start,
  type StartAnswers,
  type StartCheck,
  type StartPlan,
  type StickerAward,
  type Word,
  type WordImage,
  type WordMark,
  type WorldId,
} from './types'

/** Everything that changes the stored cards and settings. Each change is one transaction. */

/** Where a word leaves traces. */
const WORD_TABLES = [db.sets, db.words, db.images, db.blobs, db.trials, db.said, db.marks]

// ---------- Children ----------

/** Settings added in a later version get their defaults. */
const whole = (child: Child): Child => ({ ...child, settings: settingsOf(child.settings) })

export const getChildren = async (): Promise<Child[]> => (await db.children.toArray()).map(whole).sort((a, b) => a.createdAt - b.createdAt)

/** The child who plays now: the last one chosen. */
export async function getChild(): Promise<Child | undefined> {
  const [children, active] = await Promise.all([getChildren(), db.meta.get('activeChild')])
  return children.find((c) => c.id === active?.value) ?? children[0]
}

export async function chooseChild(id: string): Promise<void> {
  await db.meta.put({ key: 'activeChild', value: id })
}

/** A new child, who plays next. */
export async function createChild(about: { name: string; worlds: WorldId[] }): Promise<Child> {
  const child: Child = {
    id: newId(),
    name: about.name.trim(),
    worlds: about.worlds.length ? about.worlds : ['vehicles'],
    setsOff: [],
    createdAt: Date.now(),
    settings: DEFAULT_SETTINGS,
  }
  await db.transaction('rw', db.children, db.meta, async () => {
    await db.children.add(child)
    await chooseChild(child.id)
  })
  return child
}

export async function updateChild(id: string, change: Partial<Pick<Child, 'name' | 'worlds' | 'avatar' | 'album'>>): Promise<void> {
  await db.children.update(id, change)
}

/** Changes only what is in `change`: a game that has been open for a while must not undo a newer choice. */
export async function updateSettings(id: string, change: Partial<Settings>): Promise<void> {
  await db.children.where('id').equals(id).modify((child) => {
    child.settings = { ...child.settings, ...change }
  })
}

/** The first pages of the album, with the stickers that were collected before there were pages. */
export async function saveAlbum(id: string, album: PlaceId[], stickers: StickerAward[]): Promise<void> {
  await db.transaction('rw', db.children, db.stickers, async () => {
    await db.children.update(id, { album })
    await db.stickers.bulkPut(stickers)
  })
}

/** Deletes a child with everything that belongs to that child. The cards stay. */
export async function deleteChild(id: string): Promise<void> {
  await db.transaction('rw', [db.children, db.marks, db.sessions, db.trials, db.said, db.stickers], async () => {
    await db.children.delete(id)
    await db.marks.where('[childId+wordId]').between([id, ''], [id, '\uffff']).delete()
    for (const table of [db.sessions, db.trials, db.said, db.stickers]) await table.where('childId').equals(id).delete()
  })
}

/** The cards, and what this child did with them. */
export async function loadGameData(childId: string): Promise<GameData> {
  const [sets, words, images, marks, trials, sessions, said] = await Promise.all([
    db.sets.toArray(),
    db.words.toArray(),
    db.images.toArray(),
    db.marks.where('[childId+wordId]').between([childId, ''], [childId, '\uffff']).toArray(),
    db.trials.where('childId').equals(childId).toArray(),
    db.sessions.where('childId').equals(childId).toArray(),
    db.said.where('childId').equals(childId).toArray(),
  ])
  return { sets, words: withLibrary(words, images), images, marks, trials, sessions, said }
}

const LIBRARY_KINDS = new Map(LIBRARY.map((c) => [c.id, c.kind]))

/** What the library knows: what a drawing belongs to, also when a photo stands in its place, and what a chosen voice says. */
function withLibrary(words: Word[], images: WordImage[]): Word[] {
  const drawn = new Map(images.map((i) => [i.wordId, i.libraryId] as const).filter(([, card]) => card))
  return words.map((w) => {
    const said = w.voice && libraryCard(w.voice)?.label
    return { ...w, kind: LIBRARY_KINDS.get(drawn.get(w.id) ?? '') ?? w.kind, also: said && said !== w.label ? said : undefined }
  })
}

// ---------- Sets ----------

export async function createSet(name: string, wordIds: string[] = []): Promise<CardSet> {
  const set: CardSet = { id: newId(), name: name.trim(), createdAt: Date.now(), wordIds }
  await db.sets.add(set)
  return set
}

export async function renameSet(id: string, name: string): Promise<void> {
  await db.sets.update(id, { name })
}

/** Puts a set in play for a child, or takes it out. */
export async function setInPlay(childId: string, setId: string, on: boolean): Promise<void> {
  await db.children
    .where('id')
    .equals(childId)
    .modify((child) => {
      child.setsOff = child.setsOff.filter((id) => id !== setId)
      if (!on) child.setsOff.push(setId)
    })
}

/** Takes words out of a set. They stay among the cards. */
export async function takeFromSet(setId: string, wordIds: string[]): Promise<void> {
  await db.sets
    .where('id')
    .equals(setId)
    .modify((set) => {
      set.wordIds = set.wordIds.filter((id) => !wordIds.includes(id))
    })
}

/** Adds words to another set, and takes them out of `from` if it is given. */
export async function moveToSet(wordIds: string[], to: string, from?: string): Promise<void> {
  await db.transaction('rw', db.sets, async () => {
    await addToSet(to, wordIds)
    if (from) await takeFromSet(from, wordIds)
  })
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
        wordId = (await findByLabel(card))?.id
        const verb = card.form && { form: card.form, verb: card.verb }
        if (wordId) {
          // A photo starts as a noun, and only a verb has a form.
          if (verb) await db.words.update(wordId, { ...verb, category: card.category })
        } else {
          wordId = newId()
          // One millisecond apart, so the cards keep the order they were picked in.
          await db.words.add({
            id: wordId,
            label: card.label,
            category: card.category,
            ...verb,
            hidden: false,
            createdAt: now + i,
          })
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

/**
 * A word with the name of this card, so a new picture can join it. Most families call "a boy drinks"
 * only "drinks". "He drinks" and "she drinks" are spelled alike in Hebrew, so a verb of the other form is another word.
 */
export async function findByLabel({ label, word, form, verb }: Pick<LibraryCard, 'label' | 'word' | 'form' | 'verb'>): Promise<Word | undefined> {
  const named = (w: Word) => sameLabel(w, { label, verb }) || (word !== undefined && sameLabel(w, { label: word }))
  return (await db.words.toArray()).find((w) => !w.hidden && named(w) && (!form || !w.form || w.form === form))
}

export interface NewPhoto {
  photo: Blob
  /** The whole photo, when `photo` was cut out of it. */
  original?: Blob
}

/** Adds photos to a set, each as a new word without a name. Returns the word ids. */
export async function addPhotos(setId: string, photos: NewPhoto[]): Promise<string[]> {
  return db.transaction('rw', db.sets, db.words, db.images, db.blobs, async () => {
    const ids: string[] = []
    const now = Date.now()
    for (const [i, { photo, original }] of photos.entries()) {
      // One millisecond apart, so that they keep their order.
      const [wordId, createdAt] = [newId(), now + i]
      const blobId = await addImage(photo)
      const originalBlobId = original && (await addImage(original))
      await db.words.add({ id: wordId, label: '', category: 'noun', hidden: false, createdAt })
      await db.images.add({ id: newId(), wordId, source: 'photo', blobId, originalBlobId, role: 'practice', createdAt })
      ids.push(wordId)
    }
    await addToSet(setId, ids)
    return ids
  })
}

/** Changes which pictures of a word are in use. The others wait, and nothing is lost. */
async function use(wordId: string, inUse: (image: WordImage) => boolean): Promise<void> {
  await db.images
    .where('wordId')
    .equals(wordId)
    .modify((image) => {
      if (image.role !== 'probe') image.role = inUse(image) ? 'practice' : 'aside'
    })
}

/** What is seen on a card: the ready-made drawing, the family's own pictures, or both in turns. */
export type Shown = 'drawing' | 'own' | 'both'

export async function showPictures(wordId: string, shown: Shown): Promise<void> {
  await db.transaction('rw', db.images, () => use(wordId, (i) => shown === 'both' || (i.source === 'library') === (shown === 'drawing')))
}

/** Puts a picture of the family in place of the drawing. Everything else about the card stays: its name, its voice, its history. */
export async function addOwnPicture(wordId: string, { photo, original }: NewPhoto): Promise<void> {
  await db.transaction('rw', db.images, db.blobs, async () => {
    const blobId = await addImage(photo)
    const originalBlobId = original && (await addImage(original))
    await db.images.add({ id: newId(), wordId, source: 'photo', blobId, originalBlobId, role: 'practice', createdAt: Date.now() })
    await use(wordId, (i) => i.source === 'photo')
  })
}

/** Puts a drawing of the library in place of the family's picture. */
export async function addDrawing(wordId: string, libraryId: string): Promise<void> {
  await db.transaction('rw', db.images, async () => {
    await db.images.add({ id: newId(), wordId, source: 'library', libraryId, role: 'practice', createdAt: Date.now() })
    await use(wordId, (i) => i.source === 'library')
  })
}

/** Another photo in place of a photo, which is deleted. */
export async function replacePhoto(imageId: string, { photo, original }: NewPhoto): Promise<void> {
  await db.transaction('rw', db.images, db.blobs, async () => {
    const image = await db.images.get(imageId)
    if (!image) return
    await db.images.update(imageId, { blobId: await addImage(photo), originalBlobId: original && (await addImage(original)) })
    await db.blobs.bulkDelete([image.blobId, image.originalBlobId].filter((x) => x !== undefined))
  })
}

async function addImage(data: Blob): Promise<string> {
  const id = newId()
  await db.blobs.add({ id, kind: 'image', data })
  return id
}

/** Puts a cut photo in place of a photo. The first one, with all that is in it, is kept. */
export async function cutPhoto(imageId: string, photo: Blob): Promise<void> {
  await db.transaction('rw', db.images, db.blobs, async () => {
    const image = await db.images.get(imageId)
    if (!image) return
    await db.images.update(imageId, { blobId: await addImage(photo), originalBlobId: image.originalBlobId ?? image.blobId })
    if (image.blobId && image.originalBlobId) await db.blobs.delete(image.blobId)
  })
}

/** Puts a turned photo in place of a photo. */
export async function turnedPhoto(imageId: string, photo: Blob): Promise<void> {
  await db.transaction('rw', db.images, db.blobs, async () => {
    const image = await db.images.get(imageId)
    if (!image) return
    await db.images.update(imageId, { blobId: await addImage(photo) })
    if (image.blobId) await db.blobs.delete(image.blobId)
  })
}

/** Takes the cut back: the whole photo is the picture again. */
export async function uncutPhoto(imageId: string): Promise<void> {
  await db.transaction('rw', db.images, db.blobs, async () => {
    const image = await db.images.get(imageId)
    if (!image?.originalBlobId) return
    await db.images.update(imageId, { blobId: image.originalBlobId, originalBlobId: undefined })
    if (image.blobId) await db.blobs.delete(image.blobId)
  })
}

/** Makes a new photo a picture of a word that is already there, next to its drawing or `instead` of it. Its recording is kept if the word has none. */
export async function joinWord(photoWordId: string, wordId: string, instead = false): Promise<void> {
  await db.transaction('rw', WORD_TABLES, async () => {
    const [from, into] = await db.words.bulkGet([photoWordId, wordId])
    if (!from || !into) return
    await db.images.where('wordId').equals(from.id).modify({ wordId: into.id })
    if (instead) await use(into.id, (i) => i.source === 'photo')
    await db.said.where('wordId').equals(from.id).modify({ wordId: into.id })
    // Another child may have played it already. What was marked on the word that stays is kept.
    await db.trials.where('wordId').equals(from.id).modify({ wordId: into.id })
    await db.marks.filter((m) => m.wordId === from.id).delete()
    await db.sets.toCollection().modify((set) => {
      set.wordIds = [...new Set(set.wordIds.map((id) => (id === from.id ? into.id : id)))]
    })
    if (from.audioClipId) {
      if (into.audioClipId) await db.blobs.delete(from.audioClipId)
      else await db.words.update(into.id, { audioClipId: from.audioClipId, prefers: 'own' })
    }
    if (from.kind && !into.kind) await db.words.update(into.id, { kind: from.kind })
    if (from.voice && !into.voice) await db.words.update(into.id, { voice: from.voice, prefers: into.prefers ?? from.prefers })
    await db.words.delete(from.id)
  })
}

export async function updateWord(id: string, change: Partial<Pick<Word, 'label' | 'category' | 'form' | 'kind'>>): Promise<void> {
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

/** Stores a recording of the word, in place of an earlier one. Whoever records wants to hear it. */
export async function setRecording(wordId: string, clip: Blob): Promise<void> {
  await db.transaction('rw', db.words, db.blobs, async () => {
    const word = await db.words.get(wordId)
    if (!word) return
    const old = word.audioClipId
    const audioClipId = newId()
    await db.blobs.add({ id: audioClipId, kind: 'audio', data: clip })
    await db.words.update(wordId, { audioClipId, prefers: 'own' })
    if (old) await db.blobs.delete(old)
  })
}

/** Those of these words that nobody says yet: neither the family nor the ready-made voice. The parent can record them. */
export async function unspoken(wordIds: string[], settings: Pick<Settings, 'readyVoice'>): Promise<string[]> {
  const [words, images] = await Promise.all([db.words.bulkGet(wordIds), db.images.where('wordId').anyOf(wordIds).toArray()])
  return words.flatMap((w) => (w && !soundOf(w, images.filter((i) => i.wordId === w.id), settings).says ? [w.id] : []))
}

/** Whose voice is heard for these words: the family's recording, or the ready-made voice. Both stay, so one can always go back. */
export async function preferVoice(wordIds: string[], prefers: 'own' | 'ready'): Promise<void> {
  await db.transaction('rw', db.words, async () => {
    for (const id of wordIds) await db.words.update(id, { prefers })
  })
}

/** Lets the ready-made voice of a card of the library say this word, whatever its name is. A photo without a name gets that one too. */
export async function chooseVoice(wordId: string, { id, label, category, form, verb, kind }: LibraryCard): Promise<void> {
  await db.transaction('rw', db.words, async () => {
    const word = await db.words.get(wordId)
    if (!word) return
    await db.words.update(wordId, { voice: id, prefers: 'ready', ...(!word.label && { label, category, form, verb, kind }) })
  })
}

async function mark(childId: string, wordIds: string[], change: Omit<WordMark, 'childId' | 'wordId'>): Promise<void> {
  await db.transaction('rw', db.marks, async () => {
    for (const wordId of wordIds) {
      await db.marks.put({ ...(await db.marks.get([childId, wordId])), childId, wordId, ...change })
    }
  })
}

/** Marks a word as already known, or takes the mark back. */
export const setKnown = (childId: string, wordId: string, known: boolean): Promise<void> =>
  mark(childId, [wordId], { knownSince: known ? Date.now() : undefined })

/** Takes words out of play for one child, or brings them back. */
export const setHidden = (childId: string, wordIds: string[], hidden: boolean): Promise<void> =>
  mark(childId, wordIds, { hidden })

/** Takes words out of every set. A word with history is hidden, and any other is deleted with its files. */
async function removeWords(wordIds: string[]): Promise<void> {
  await db.sets.toCollection().modify((set) => {
    set.wordIds = set.wordIds.filter((id) => !wordIds.includes(id))
  })
  for (const id of wordIds) {
    if ((await db.trials.where('wordId').equals(id).count()) || (await db.said.where('wordId').equals(id).count())) {
      await db.words.update(id, { hidden: true })
      continue
    }
    const word = await db.words.get(id)
    const images = await db.images.where('wordId').equals(id).toArray()
    await db.blobs.bulkDelete([word?.audioClipId, ...images.flatMap((i) => [i.blobId, i.originalBlobId])].filter((x) => x !== undefined))
    await db.images.bulkDelete(images.map((i) => i.id))
    await db.marks.filter((m) => m.wordId === id).delete()
    if (word?.oppositeWordId) await db.words.update(word.oppositeWordId, { oppositeWordId: undefined })
    await db.words.delete(id)
  }
}

export async function deleteWord(id: string): Promise<void> {
  await db.transaction('rw', WORD_TABLES, () => removeWords([id]))
}

/** Deletes a set. Its words stay if another set has them. */
export async function deleteSet(id: string): Promise<void> {
  await db.transaction('rw', [...WORD_TABLES, db.children], async () => {
    const set = await db.sets.get(id)
    if (!set) return
    await db.sets.delete(id)
    await db.children.toCollection().modify((child) => {
      child.setsOff = child.setsOff.filter((x) => x !== id)
    })
    const kept = new Set((await db.sets.toArray()).flatMap((s) => s.wordIds))
    await removeWords(set.wordIds.filter((w) => !kept.has(w)))
  })
}

// ---------- Stories (spec §9, G12) ----------

/**
 * Puts the ready-made stories among the sets, each with its three pictures, so they can be
 * told, recorded and backed up like everything else. Called when the app opens: what is
 * already there stays as it is, and a story that a new version brings is added.
 */
export async function addReadyStories(): Promise<void> {
  await db.transaction('rw', db.sets, db.words, db.images, async () => {
    const there = new Set((await db.sets.toArray()).map((s) => s.story))
    for (const { id, name } of STORIES) {
      if (there.has(id)) continue
      const cards = STORY_CARDS.filter((c) => c.story === id)
      // The id of a card is also the id of its word, so nothing comes twice. They are not new cards of the family.
      await db.words.bulkPut(cards.map((c) => ({ id: c.id, label: c.label, category: c.category, hidden: false, createdAt: 0 })))
      await db.images.bulkPut(cards.map((c) => ({ id: c.id, wordId: c.id, source: 'library', libraryId: c.id, role: 'practice', createdAt: 0 })))
      await db.sets.put({ id: `story-${id}`, name, createdAt: 0, wordIds: cards.map((c) => c.id), story: id })
    }
  })
}

/** A story of the family: its pictures in order. Their sentences come next. */
export async function createStory(name: string, photos: Blob[]): Promise<CardSet> {
  return db.transaction('rw', db.sets, db.words, db.images, db.blobs, async () => {
    const set: CardSet = { ...(await createSet(name)), story: OWN }
    await db.sets.put(set)
    set.wordIds = await addPhotos(set.id, photos.map((photo) => ({ photo })))
    for (const id of set.wordIds) await db.words.update(id, { category: 'sentence' })
    return set
  })
}

/** Deletes a story of the family with its photos, its recordings and what was answered about them. That it was told stays in the journal. */
export async function deleteStory(id: string): Promise<void> {
  await db.transaction('rw', [...WORD_TABLES, db.children], async () => {
    const set = await db.sets.get(id)
    if (set?.story !== OWN) return
    for (const wordId of set.wordIds) {
      for (const table of [db.trials, db.said]) await table.where('wordId').equals(wordId).delete()
    }
    await deleteSet(id)
  })
}

// ---------- Where do we start? (spec §10.6) ----------

async function changeStart(childId: string, change: (start: Start) => void): Promise<void> {
  await db.children
    .where('id')
    .equals(childId)
    .modify((child) => {
      const start = startOf(child)
      change(start)
      child.start = start
    })
}

export const updateStart = (childId: string, change: Partial<Omit<StartAnswers, 'marks' | 'showed'>>): Promise<void> =>
  changeStart(childId, ({ answers }) => Object.assign(answers, change))

/** What the parent thinks of a word now. It takes the place of what an older check showed. */
export const markStart = (childId: string, key: string, mark: StartAnswers['marks'][string]): Promise<void> =>
  changeStart(childId, ({ answers }) => {
    answers.marks[key] = mark
    delete answers.showed[key]
  })

/** What the child showed in a check, and what the check said about the plan. */
export const saveShowed = (childId: string, showed: Record<string, boolean>, check?: StartCheck, longest?: StartAnswers['longest']): Promise<void> =>
  changeStart(childId, ({ answers, checks }) => {
    Object.assign(answers.showed, showed)
    if (!check) return
    answers.longest = longest
    for (const key of check.said) answers.marks[key] = 'said'
    checks.push(check)
  })

/** A word of a plan: a drawing of the library, or a card that is there. */
export interface PlannedWord {
  key: string
  card?: LibraryCard
  wordId?: string
  /** 'known': understood, though the games don't show it yet. 'new': to be learned from the start, whatever was marked before. */
  mark?: 'known' | 'new'
}

/**
 * Makes the set of a plan, and sets up the games for it. A plan that goes on with the same
 * scenes changes its set: words of the last plan that aren't in this one leave it, and cards
 * that the parent added to it stay. `alone` takes the other sets out of play, and `easier`
 * makes Find begin with two pictures.
 */
export async function applyPlan(
  childId: string,
  about: Omit<StartPlan, 'setId' | 'fresh' | 'madeAt'> & { name: string; fresh: PlannedWord[]; others: PlannedWord[]; dropped: string[]; alone: boolean; easier: boolean },
): Promise<{ setId: string; wordIds: string[] }> {
  return db.transaction('rw', [db.children, db.sets, db.words, db.images, db.marks], async () => {
    const now = Date.now()
    const before = (await db.children.get(childId))?.start?.plan
    const same = before && before.scenes.join() === about.scenes.join() && (await db.sets.get(before.setId))
    const setId = same ? same.id : (await createSet(about.name)).id
    if (same) await takeFromSet(setId, about.dropped)

    const wordIds: string[] = []
    for (const { card, wordId, mark: as } of [...about.fresh, ...about.others]) {
      const id = card ? (await addLibraryCards(setId, [card]))[0] : wordId
      if (!id) continue
      if (!card) await addToSet(setId, [id])
      wordIds.push(id)
      await mark(childId, [id], { hidden: false, ...(as && { knownSince: as === 'known' ? now : undefined }) })
    }

    const sets = await db.sets.toArray()
    await db.children
      .where('id')
      .equals(childId)
      .modify((child) => {
        // Stories are told next to any words, so they stay as the parent left them.
        const off = (s: CardSet) => (s.story ? child.setsOff.includes(s.id) : s.id !== setId)
        child.setsOff = about.alone ? sets.filter(off).map((s) => s.id) : child.setsOff.filter((id) => id !== setId)
        if (about.easier) child.settings = { ...child.settings, findOptions: 2 }
        const { goal, scenes, recall, known } = about
        child.start = { ...startOf(child), plan: { setId, goal, scenes, fresh: about.fresh.map((w) => w.key), recall, known, madeAt: now } }
      })
    return { setId, wordIds }
  })
}

// ---------- Play ----------

/** Runs cut off by closing the app get an end (spec §5.2). Called when the app opens. */
export async function closeAbandonedRuns(): Promise<void> {
  const open = await db.sessions.filter((s) => s.endedAt === undefined).toArray()
  for (const s of open) {
    const trials = await db.trials.where('sessionId').equals(s.id).sortBy('ts')
    const endedAt = trials.at(-1)?.ts
    if (endedAt === undefined) await db.sessions.delete(s.id)
    else await db.sessions.update(s.id, { endedAt, activeMs: playedMs(s, trials), endedReason: 'abandoned' })
  }
}

/**
 * Deletes a game with its answers, as if it was never played: for a game that somebody else
 * played, for example. Stickers are never taken back, and words that were said stay in the journal.
 */
export async function deleteGame(sessionId: string): Promise<void> {
  await db.transaction('rw', db.sessions, db.trials, async () => {
    await db.sessions.delete(sessionId)
    await db.trials.where('sessionId').equals(sessionId).delete()
  })
}

/** Whether the parent area opens only with a long press. For the whole iPad, and off until a parent turns it on. */
export async function getParentLock(): Promise<boolean> {
  return (await db.meta.get('parentLock'))?.value === true
}

export async function setParentLock(value: boolean): Promise<void> {
  await db.meta.put({ key: 'parentLock', value })
}

export async function markBackedUp(now: number): Promise<void> {
  await db.meta.put({ key: 'lastBackupAt', value: now })
}

/** Notes that the child said a word, on a day in the past or now. */
export async function addSaid(about: Omit<Said, 'id' | 'ts' | 'dayKey'> & { dayKey?: string }): Promise<void> {
  const ts = Date.now()
  await db.said.add({ dayKey: dayKey(ts), ...about, id: newId(), ts })
}

export async function removeSaid(id: string): Promise<void> {
  await db.said.delete(id)
}
