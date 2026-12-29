import { expect, test } from 'vitest'
import { buildReport } from './report'

const env = {
  appVersion: '1.0.0 (abc1234)',
  userAgent: 'test',
  screen: '1366×1024 @2x',
  standalone: true,
  now: new Date(2026, 0, 5, 9, 3).getTime(),
}

test('lists the version, the device and the errors', () => {
  const report = buildReport(env, [{ ts: env.now, where: 'find', message: 'TypeError: x' }])
  expect(report).toContain('גרסה: 1.0.0 (abc1234)')
  expect(report).toContain('1366×1024 @2x · standalone')
  expect(report).toContain('שגיאות (1):\n- 2026-01-05 09:03 [find] TypeError: x')
})

test('says so when there are none', () => {
  expect(buildReport(env, [])).toContain('שגיאות: אין')
})
