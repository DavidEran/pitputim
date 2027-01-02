import { useEffect, useState } from 'react'
import { db } from '../db/db'
import type { WordImage } from '../db/types'
import type { WordInfo } from '../engine/snapshot'
import { libraryUrl } from '../library/library'
import { voiceClip } from '../library/voice'

/** Addresses of stored photos. A stored photo never changes, so an address is kept while the app is open. */
const urls = new Map<string, string>()

/** Loads the photos among these pictures, so they show at once. */
export async function loadPhotos(images: WordImage[]): Promise<void> {
  const missing = [...new Set(images.flatMap((i) => (i.blobId && !urls.has(i.blobId) ? [i.blobId] : [])))]
  for (const blob of await db.blobs.bulkGet(missing)) {
    if (blob && !urls.has(blob.id)) urls.set(blob.id, URL.createObjectURL(blob.data))
  }
}

/** The address of a picture, or undefined for a photo that isn't loaded yet. */
export const imageUrl = (image: WordImage | undefined): string | undefined =>
  image?.libraryId ? libraryUrl(image.libraryId) : image?.blobId && urls.get(image.blobId)

export function useImageUrl(image: WordImage | undefined): string | undefined {
  const [, reload] = useState(0)
  const url = imageUrl(image)
  useEffect(() => {
    if (!image || imageUrl(image)) return
    let live = true
    void loadPhotos([image]).then(() => live && reload((n) => n + 1))
    return () => {
      live = false
    }
  }, [image])
  return url
}

/** What is heard for these words, by word id: the family's recording or the ready-made voice. */
export async function loadClips(words: WordInfo[]): Promise<Map<string, Blob>> {
  const own = words.filter((w) => w.says === 'own')
  const ready = words.filter((w) => w.says === 'ready')
  const [blobs, voices] = await Promise.all([db.blobs.bulkGet(own.map((w) => w.word.audioClipId!)), Promise.all(ready.map((w) => voiceClip(w.voice!)))])
  const clips = new Map<string, Blob>()
  own.forEach((w, i) => blobs[i] && clips.set(w.word.id, blobs[i].data))
  ready.forEach((w, i) => voices[i] && clips.set(w.word.id, voices[i]))
  return clips
}
