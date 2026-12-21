import { diagDb, type DiagItem } from './diagDb'
import { makePayload, sha256Hex } from './payload'

/** Check d stores 2 MB as a Blob and 2 MB as an ArrayBuffer: the app will store media one of these ways. */
export const IDB_TEST_BYTES = 2 * 1024 * 1024

export type RecordStatus = 'ok' | 'missing' | 'mismatch' | 'unreadable'

export interface RecordCheck {
  status: RecordStatus
  detail?: string
}

/** Reads a stored record back and compares its size and checksum with what was written. */
export async function verifyRecord(item: DiagItem | undefined): Promise<RecordCheck> {
  if (!item) return { status: 'missing' }
  let bytes: ArrayBuffer
  try {
    bytes = item.data instanceof ArrayBuffer ? item.data : await item.data.arrayBuffer()
  } catch (e) {
    // Safari has lost IndexedDB Blobs before: the record is there but its data is gone.
    return { status: 'unreadable', detail: e instanceof Error ? e.message || e.name : String(e) }
  }
  if (bytes.byteLength !== item.size) {
    return { status: 'mismatch', detail: `size ${bytes.byteLength}, expected ${item.size}` }
  }
  return (await sha256Hex(bytes)) === item.sha256 ? { status: 'ok' } : { status: 'mismatch', detail: 'checksum' }
}

/** Writes both test records and returns the time written. */
export async function writeIdbTestData(): Promise<number> {
  const writtenAt = Date.now()
  const blobBytes = makePayload(IDB_TEST_BYTES, 1)
  const bufferBytes = makePayload(IDB_TEST_BYTES, 2)
  await diagDb.items.bulkPut([
    {
      id: 'blob',
      data: new Blob([blobBytes], { type: 'application/octet-stream' }),
      sha256: await sha256Hex(blobBytes),
      size: blobBytes.length,
      writtenAt,
    },
    {
      id: 'buffer',
      data: bufferBytes.buffer,
      sha256: await sha256Hex(bufferBytes),
      size: bufferBytes.length,
      writtenAt,
    },
  ])
  return writtenAt
}

/** Checks both records. `detail` says why a record is not ok. */
export async function verifyIdbTestData(): Promise<{ blob: RecordStatus; buffer: RecordStatus; detail?: string }> {
  const [blobItem, bufferItem] = await diagDb.items.bulkGet(['blob', 'buffer'])
  const blob = await verifyRecord(blobItem)
  const buffer = await verifyRecord(bufferItem)
  const details = [
    blob.detail && `blob: ${blob.detail}`,
    buffer.detail && `buffer: ${buffer.detail}`,
  ].filter(Boolean)
  return {
    blob: blob.status,
    buffer: buffer.status,
    ...(details.length ? { detail: details.join('; ') } : {}),
  }
}

/** Removes the test records. */
export async function clearIdbTestData(): Promise<void> {
  await diagDb.items.clear()
}
