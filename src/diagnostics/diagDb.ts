import Dexie, { type Table } from 'dexie'

export interface DiagItem {
  id: 'blob' | 'buffer'
  data: Blob | ArrayBuffer
  sha256: string
  size: number
  writtenAt: number
}

/** A database of its own for check d, so test data never mixes with the app's cards. */
export const diagDb = new Dexie('pitputim-diagnostics') as Dexie & { items: Table<DiagItem, string> }

diagDb.version(1).stores({ items: 'id' })
