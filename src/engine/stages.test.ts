import { describe, expect, test } from 'vitest'
import { recentAccuracy, stageOf, understands } from './stages'
import { DAY, NOW, trial, trials } from './testData'

const twoDays = (first: string, second: string) => [...trials('w', first, NOW - DAY), ...trials('w', second)]

describe('understanding a word', () => {
  test('takes 10 trials, 80% right, on two days', () => {
    expect(understands(twoDays('+++-+', '+-+++'), undefined)).toBe(true)
    expect(understands(twoDays('+++++', '++++'), undefined)).toBe(false)
    expect(understands(twoDays('+--++', '+-+++'), undefined)).toBe(false)
    expect(understands(trials('w', '++++++++++'), undefined)).toBe(false)
  })

  test('is lost under 60% and can come back', () => {
    const known = twoDays('+++++', '+++++')
    expect(understands([...known, ...trials('w', '----', NOW + DAY)], undefined)).toBe(true)
    const lost = [...known, ...trials('w', '-----', NOW + DAY)]
    expect(understands(lost, undefined)).toBe(false)
    expect(understands([...lost, ...trials('w', '++++++++', NOW + 2 * DAY)], undefined)).toBe(true)
  })

  test("follows the parent's mark, until 10 later trials say otherwise", () => {
    expect(understands([], NOW)).toBe(true)
    const before = trials('w', '----------', NOW - DAY)
    expect(understands(before, NOW)).toBe(true)
    expect(understands([...before, ...trials('w', '---------', NOW + 1)], NOW)).toBe(true)
    expect(understands([...before, ...trials('w', '-----+++++', NOW + 1)], NOW)).toBe(false)
  })

  test('ignores probes and games without a choice', () => {
    const probes = twoDays('+++++', '+++++').map((t) => ({ ...t, probe: true }))
    expect(understands(probes, undefined)).toBe(false)
    expect(recentAccuracy([trial('w', { kind: 'activity' }), trial('w')]).n).toBe(1)
  })
})

test('hearing the child say the word counts even without trials', () => {
  const none = { trials: [], saidDays: 0, useDays: 0 }
  expect(stageOf(none)).toBe(0)
  expect(stageOf({ ...none, knownSince: 1 })).toBe(1)
  expect(stageOf({ ...none, saidDays: 3 })).toBe(2)
  expect(stageOf({ ...none, saidDays: 3, useDays: 2 })).toBe(3)
  expect(stageOf({ ...none, saidDays: 2, useDays: 1 })).toBe(0)
})
