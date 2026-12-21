import { strToU8, unzipSync, zipSync } from 'fflate'
import { expect, test } from 'vitest'
import { makePayload } from './payload'
import { buildTestBackup, verifyTestBackup } from './testBackup'

const PAYLOAD = 'blobs/payload.bin'

async function parts() {
  const files = unzipSync(await buildTestBackup(65536, 1234))
  return { dataJson: files['data.json'], payload: files[PAYLOAD] }
}

test('round trip', async () => {
  const result = await verifyTestBackup(await buildTestBackup(65536, 1234))
  expect(result.ok).toBe(true)
  if (result.ok) {
    expect(result.manifest.payloadBytes).toBe(65536)
    expect(result.manifest.createdAt).toBe(1234)
  }
})

test('the payload is stored, not compressed', async () => {
  expect((await buildTestBackup(65536, 1234)).length).toBeLessThanOrEqual(65536 + 2048)
})

test('one flipped payload byte fails the checksum', async () => {
  const { dataJson, payload } = await parts()
  payload[500] ^= 0xff
  const zip = zipSync({ 'data.json': dataJson, [PAYLOAD]: payload }, { level: 0 })
  expect(await verifyTestBackup(zip)).toEqual({ ok: false, reason: 'checksum' })
})

test('a file that is not a zip', async () => {
  expect(await verifyTestBackup(makePayload(1000, 7))).toEqual({ ok: false, reason: 'not-a-zip' })
})

test('a zip without data.json', async () => {
  const { payload } = await parts()
  expect(await verifyTestBackup(zipSync({ [PAYLOAD]: payload }))).toEqual({
    ok: false,
    reason: 'missing-data-json',
  })
})

test('a data.json that is not JSON', async () => {
  const { payload } = await parts()
  const zip = zipSync({ 'data.json': strToU8('{'), [PAYLOAD]: payload })
  expect(await verifyTestBackup(zip)).toEqual({ ok: false, reason: 'bad-data-json' })
})

test('a zip without the payload', async () => {
  const { dataJson } = await parts()
  expect(await verifyTestBackup(zipSync({ 'data.json': dataJson }))).toEqual({
    ok: false,
    reason: 'missing-payload',
  })
})

test('a payload size that does not match data.json', async () => {
  const { dataJson, payload } = await parts()
  const manifest = JSON.parse(new TextDecoder().decode(dataJson))
  manifest.payloadBytes += 1
  const zip = zipSync({ 'data.json': strToU8(JSON.stringify(manifest)), [PAYLOAD]: payload })
  expect(await verifyTestBackup(zip)).toEqual({ ok: false, reason: 'size' })
})
