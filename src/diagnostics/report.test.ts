import { expect, test } from 'vitest'
import { CHECKS } from './checks'
import { buildReport, formatClock, formatStamp, formatStampSeconds, type ReportEnv } from './report'
import { emptyState, setDeviceNote, setFacts, setNote, setVerdict } from './store'

const env: ReportEnv = {
  appVersion: '0.0.1',
  buildSha: 'abc1234',
  userAgent: 'UA-TEST',
  screen: '1180×820 @2x',
  standalone: true,
  now: new Date(2026, 11, 21, 20, 5).getTime(),
}

test('formatStamp uses local time', () => {
  expect(formatStamp(new Date(2026, 11, 21, 20, 5).getTime())).toBe('2026-12-21 20:05')
})

test('the header has the date, version, device and user agent', () => {
  const text = buildReport(setDeviceNote(emptyState(), 'iPad Air, iPadOS 18.2'), env, [])
  expect(text).toContain('תאריך: 2026-12-21 20:05')
  expect(text).toContain('גרסה: 0.0.1 (abc1234)')
  expect(text).toContain('מכשיר: iPad Air, iPadOS 18.2')
  expect(text).toContain('UA-TEST')
})

test('lists the ten checks in order with their verdicts', () => {
  let s = setVerdict(emptyState(), 'a', 'pass', 1)
  s = setVerdict(s, 'b', 'fail', 1)
  const headings = buildReport(s, env, [])
    .split('\n')
    .filter((line) => /^[a-j]\. /.test(line))
  expect(headings.map((line) => line[0])).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'])
  expect(headings[0]).toBe(`a. ${CHECKS[0].title}: ✓ עבד`)
  expect(headings[1]).toBe(`b. ${CHECKS[1].title}: ✗ לא עבד`)
  expect(headings[2]).toBe(`c. ${CHECKS[2].title}: – לא נבדק`)
})

test('facts and the note sit under their check, in order', () => {
  let s = setFacts(emptyState(), 'a', { voices: '3', hebrewVoices: 'Carmit' }, 1)
  s = setNote(s, 'a', 'pointed sounds right', 2)
  const lines = buildReport(s, env, []).split('\n')
  const at = lines.findIndex((line) => line.startsWith('a. '))
  expect(lines.slice(at + 1, at + 4)).toEqual([
    '   voices: 3',
    '   hebrewVoices: Carmit',
    '   הערה: pointed sounds right',
  ])
  expect(lines[at + 4].startsWith('b. ')).toBe(true)
})

test('the errors section', () => {
  expect(buildReport(emptyState(), env, [])).toContain('שגיאות: אין')
  const text = buildReport(emptyState(), env, [
    { ts: env.now, where: 'window', message: 'boom' },
    { ts: env.now, where: 'promise', message: 'nope' },
  ])
  expect(text).toContain('שגיאות (2):')
  expect(text).toContain('[window] boom')
  expect(text).toContain('[promise] nope')
})

test('formatClock gives local time with seconds', () => {
  expect(formatClock(new Date(2026, 11, 21, 9, 5, 7).getTime())).toBe('09:05:07')
})

test('formatStampSeconds gives the local date and time with seconds', () => {
  expect(formatStampSeconds(new Date(2026, 11, 21, 9, 5, 7).getTime())).toBe('2026-12-21 09:05:07')
})
