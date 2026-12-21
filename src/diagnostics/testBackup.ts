import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { makePayload, sha256Hex } from './payload'

/**
 * A test backup in the real backup's layout (spec §13: a zip of data.json and
 * blobs/<id>), sized like a real backup with photos and recordings.
 */

export const TEST_BACKUP_BYTES = 20 * 1024 * 1024
export const TEST_BACKUP_NAME = 'pitputim-test.vocabbackup'

const DATA_JSON = 'data.json'
const PAYLOAD = 'blobs/payload.bin'
const PAYLOAD_SEED = 1013

export interface TestBackupManifest {
  kind: 'pitputim-phase0-test'
  schemaVersion: 1
  createdAt: number
  payloadBytes: number
  payloadSha256: string
}

export type VerifyFailure =
  | 'not-a-zip'
  | 'missing-data-json'
  | 'bad-data-json'
  | 'missing-payload'
  | 'size'
  | 'checksum'

/** Builds the zip. Entries are stored, not compressed: media doesn't compress, and storing is fast. */
export async function buildTestBackup(payloadBytes: number, now: number): Promise<Uint8Array> {
  const payload = makePayload(payloadBytes, PAYLOAD_SEED)
  const manifest: TestBackupManifest = {
    kind: 'pitputim-phase0-test',
    schemaVersion: 1,
    createdAt: now,
    payloadBytes,
    payloadSha256: await sha256Hex(payload),
  }
  return zipSync({ [DATA_JSON]: strToU8(JSON.stringify(manifest)), [PAYLOAD]: payload }, { level: 0 })
}

function isManifest(value: unknown): value is TestBackupManifest {
  const m = value as Partial<TestBackupManifest> | null
  return (
    typeof m === 'object' &&
    m !== null &&
    m.kind === 'pitputim-phase0-test' &&
    m.schemaVersion === 1 &&
    typeof m.createdAt === 'number' &&
    typeof m.payloadBytes === 'number' &&
    typeof m.payloadSha256 === 'string'
  )
}

/** Checks a file picked for restore. Never throws: a bad file gives a reason. */
export async function verifyTestBackup(
  bytes: Uint8Array,
): Promise<{ ok: true; manifest: TestBackupManifest } | { ok: false; reason: VerifyFailure }> {
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(bytes)
  } catch {
    return { ok: false, reason: 'not-a-zip' }
  }
  const dataJson = files[DATA_JSON]
  if (!dataJson) return { ok: false, reason: 'missing-data-json' }
  let manifest: unknown
  try {
    manifest = JSON.parse(strFromU8(dataJson))
  } catch {
    return { ok: false, reason: 'bad-data-json' }
  }
  if (!isManifest(manifest)) return { ok: false, reason: 'bad-data-json' }
  const payload = files[PAYLOAD]
  if (!payload) return { ok: false, reason: 'missing-payload' }
  if (payload.length !== manifest.payloadBytes) return { ok: false, reason: 'size' }
  if ((await sha256Hex(payload)) !== manifest.payloadSha256) return { ok: false, reason: 'checksum' }
  return { ok: true, manifest }
}
