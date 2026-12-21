import { expect, test } from 'vitest'
import type { DiagItem } from './diagDb'
import { verifyRecord } from './idbTest'
import { makePayload, sha256Hex } from './payload'

async function itemFor(data: Blob | ArrayBuffer, expected: Uint8Array): Promise<DiagItem> {
  return {
    id: data instanceof ArrayBuffer ? 'buffer' : 'blob',
    data,
    sha256: await sha256Hex(expected),
    size: expected.length,
    writtenAt: 1,
  }
}

test('a missing record', async () => {
  expect((await verifyRecord(undefined)).status).toBe('missing')
})

test('a matching Blob is ok', async () => {
  const bytes = makePayload(4096, 3)
  expect((await verifyRecord(await itemFor(new Blob([bytes]), bytes))).status).toBe('ok')
})

test('a matching ArrayBuffer is ok', async () => {
  const bytes = makePayload(4096, 3)
  expect((await verifyRecord(await itemFor(bytes.slice().buffer, bytes))).status).toBe('ok')
})

test('a Blob with one byte changed is a mismatch', async () => {
  const bytes = makePayload(4096, 3)
  const changed = bytes.slice()
  changed[100] ^= 0xff
  expect((await verifyRecord(await itemFor(new Blob([changed]), bytes))).status).toBe('mismatch')
})

test('a Blob that cannot be read is unreadable, with the error message', async () => {
  const bytes = makePayload(16, 3)
  const broken = { arrayBuffer: () => Promise.reject(new Error('gone')) } as unknown as Blob
  expect(await verifyRecord(await itemFor(broken, bytes))).toEqual({ status: 'unreadable', detail: 'gone' })
})
