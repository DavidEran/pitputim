import { useEffect, useState } from 'react'
import { db } from '../db/db'
import type { Word, WordImage } from '../db/types'
import { libraryUrl } from '../library/library'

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

/** The recordings of these words, by word id. */
export async function loadClips(words: Word[]): Promise<Map<string, Blob>> {
  const recorded = words.filter((w) => w.audioClipId)
  const blobs = await db.blobs.bulkGet(recorded.map((w) => w.audioClipId!))
  return new Map(recorded.flatMap((w, i) => (blobs[i] ? [[w.id, blobs[i].data] as const] : [])))
}
