import { expect, test } from 'vitest'
import { cardSet } from '../engine/testData'
import { agoText, countWords, dayText, nextSetName } from './data'

test('a new set gets the first free name', () => {
  const named = (name: string) => ({ ...cardSet(name, []), name })
  expect(nextSetName([])).toBe('סט 1')
  expect(nextSetName([named('סט 1'), named('סט 3')])).toBe('סט 4')
  expect(nextSetName([named('חיות')])).toBe('סט 2')
})

test('says how long ago in local days', () => {
  const now = new Date(2026, 4, 20, 8).getTime()
  expect(agoText(new Date(2026, 4, 20, 1).getTime(), now)).toBe('היום')
  expect(agoText(new Date(2026, 4, 19, 23).getTime(), now)).toBe('אתמול')
  expect(agoText(new Date(2026, 4, 18, 9).getTime(), now)).toBe('שלשום')
  expect(agoText(new Date(2026, 4, 13, 9).getTime(), now)).toBe('לפני 7 ימים')
  expect(agoText(new Date(2026, 2, 1).getTime(), now)).toMatch(/2026|26/)
})

test('counts words in Hebrew', () => {
  expect(countWords(1)).toBe('מילה אחת')
  expect(countWords(4)).toBe('4 מילים')
})

test('names a day of the journal', () => {
  const now = new Date(2026, 4, 20, 8).getTime()
  expect(dayText('2026-05-20', now)).toMatch(/^היום, .*20/)
  expect(dayText('2026-05-12', now)).toMatch(/^יום .*12/)
})
