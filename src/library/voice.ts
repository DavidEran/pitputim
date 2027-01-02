import type { Word, WordImage } from '../db/types'
import { normalizeLabel } from '../engine/label'
import { CLIPS } from './clips'
import { LIBRARY, libraryCard, type LibraryCard } from './library'

/**
 * The ready-made voice (spec §4.1): one person who says the cards of the library, recorded once for everybody.
 * It says a card until the family records it, or when a parent prefers it.
 */

/** The cards whose voice can be chosen for another card. */
export const VOICED: LibraryCard[] = LIBRARY.filter((c) => CLIPS.has(c.id))

const byLabel = new Map(LIBRARY.map((c) => [normalizeLabel(c.label), c]))

/**
 * The card of the library that a word is: that of its drawing, or of a photo with exactly the same name.
 * A drawing that the family gave another name is another word.
 */
export function sameCard({ label }: Pick<Word, 'label'>, images: WordImage[]): LibraryCard | undefined {
  const name = normalizeLabel(label)
  const drawn = images.flatMap((i) => (i.libraryId && libraryCard(i.libraryId)) || [])
  // "ילד אוכל" was only "אוכל" until 1.10, and is still called so where it was recorded.
  return drawn.find((c) => [c.label, c.word].some((n) => n !== undefined && normalizeLabel(n) === name)) ?? byLabel.get(name)
}

/** The card whose ready-made voice can say this word: the one that a parent chose, or its own. */
export function voiceOf(word: Word, images: WordImage[]): string | undefined {
  const id = word.voice ?? sameCard(word, images)?.id
  return id !== undefined && CLIPS.has(id) ? id : undefined
}

const loaded = new Map<string, Promise<Blob | undefined>>()
/** The clips are kept on the device. Only a first visit loads them over the network, and then a game doesn't wait long for them. */
const PATIENCE_MS = 4000

/** What the voice says for a card. If it can't be loaded, the parent says the word, as for any card that nobody recorded. */
export function voiceClip(id: string): Promise<Blob | undefined> {
  const before = loaded.get(id)
  if (before) return before
  const clip = load(id).catch(() => undefined)
  loaded.set(id, clip)
  void clip.then((blob) => {
    // Asked for again the next time.
    if (!blob) loaded.delete(id)
  })
  return clip
}

async function load(id: string): Promise<Blob | undefined> {
  const url = CLIPS.get(id)
  const response = url ? await fetch(url, { signal: AbortSignal.timeout(PATIENCE_MS) }) : undefined
  return response?.ok ? response.blob() : undefined
}
