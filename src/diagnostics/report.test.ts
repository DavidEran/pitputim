import { expect, test } from 'vitest'
import { buildReport, type CheckRound, type ReportEnv } from './report'

const env: ReportEnv = {
  appVersion: '0.0.1',
  buildSha: 'abc1234',
  userAgent: 'UA-TEST',
  screen: '1024×1366 @2x',
  standalone: true,
  now: new Date(2026, 11, 29, 20, 5).getTime(),
}
const recording = {
  blob: new Blob([new Uint8Array(2048)], { type: 'audio/wav' }),
  mime: 'audio/mp4',
  durationMs: 1500,
  tracksEnded: true,
}

test('an empty round says there is no answer yet', () => {
  const text = buildReport({ plays: [] }, env, [])
  expect(text).toContain('תאריך: 2026-12-29 20:05')
  expect(text).toContain('גרסה: 0.0.1 (abc1234)')
  expect(text).toContain('תשובה: אין עדיין')
  expect(text).toContain('שגיאות: אין')
})

test('a full round shows the levels, both plays and the answer', () => {
  const round: CheckRound = {
    recording: { ...recording, levels: { peakDb: 0, speechDb: -38.24, gainDb: 23.24 } },
    plays: [
      { outcome: 'ended', ms: 1210, via: 'player' },
      { outcome: 'ended', ms: 1200, via: 'context', error: 'NotAllowedError: refused' },
    ],
    answer: 'weak',
  }
  const lines = buildReport(round, env, []).split('\n')
  expect(lines).toContain('תשובה: נשמע חלש')
  expect(lines).toContain('recorded: 1500 ms, audio/mp4, mic released: yes')
  expect(lines).toContain('clip: 2 KB, audio/wav')
  expect(lines).toContain('levels: peak 0.0 dB, speech -38.2 dB, boost 23.2 dB')
  expect(lines).toContain('play 1: ended 1210 ms, player')
  expect(lines).toContain('play 2: ended 1200 ms, context, NotAllowedError: refused')
})

test('no speech, failed leveling and a failed recording are spelled out', () => {
  const quiet = { ...recording, levels: { peakDb: -60, speechDb: null, gainDb: 0 } }
  expect(buildReport({ recording: quiet, plays: [] }, env, [])).toContain('speech none, boost 0.0 dB')
  const failed = { ...recording, levelError: 'EncodingError: no' }
  expect(buildReport({ recording: failed, plays: [] }, env, [])).toContain('leveling failed: EncodingError: no')
  expect(buildReport({ plays: [], error: 'NotAllowedError: mic' }, env, [])).toContain('error: NotAllowedError: mic')
})

test('captured errors are listed', () => {
  const text = buildReport({ plays: [] }, env, [{ ts: env.now, where: 'window', message: 'boom' }])
  expect(text).toContain('שגיאות (1):')
  expect(text).toContain('[window] boom')
})
