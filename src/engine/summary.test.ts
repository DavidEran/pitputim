import { describe, expect, test } from 'vitest'
import type { Session } from '../db/types'
import { summary, weekStart } from './summary'
import { cardSet, child, DAY, ids, NOW, said, session, snapshot, trial, trials, word } from './testData'

/** NOW is a Tuesday. */
const SUNDAY = new Date(2026, 0, 18).getTime()
const WEEK = 7 * DAY

/** Learned by the rule on the second of two days. */
const learnedOn = (id: string, ts: number) => [...trials(id, '+++++', ts - DAY), ...trials(id, '+++++', ts)]
const game = (startedAt: number, minutes: number): Session => ({ ...session('find', startedAt), activeMs: minutes * 60_000 })

test('a week starts on Sunday, also over the end of a year and a change of the clock', () => {
  expect(weekStart(NOW)).toBe(SUNDAY)
  expect(weekStart(SUNDAY)).toBe(SUNDAY)
  expect(weekStart(SUNDAY - 1)).toBe(new Date(2026, 0, 11).getTime())
  expect(weekStart(NOW, 3)).toBe(new Date(2025, 11, 28).getTime())
  expect(new Date(weekStart(new Date(2026, 3, 8, 12).getTime(), 3)).getHours()).toBe(0)
})

test('counts days and minutes of this week and of the last one', () => {
  const sessions = [game(NOW, 3), game(NOW - 60_000, 2.6), game(SUNDAY, 4), game(SUNDAY - 1, 7), game(SUNDAY - WEEK - 1, 9)]
  const s = summary(snapshot({ sessions }), [], NOW)
  expect(s.thisWeek).toEqual({ days: 2, minutes: 10 })
  expect(s.lastWeek).toEqual({ days: 1, minutes: 7 })
  expect(summary(snapshot({}), [], NOW).thisWeek).toEqual({ days: 0, minutes: 0 })
  expect(summary(snapshot({ sessions: [game(NOW, 0.1)] }), [], NOW).thisWeek).toEqual({ days: 1, minutes: 1 })
})

describe('words', () => {
  test('learned in the games, marked by a parent, still learning and not met yet are apart', () => {
    const words = ['learned', 'marked', 'both', 'learning', 'seen', 'waiting'].map((id) =>
      word(id, id === 'marked' || id === 'both' ? { knownSince: NOW - WEEK } : {}),
    )
    const all = [...learnedOn('learned', NOW), ...learnedOn('both', NOW), ...trials('learning', '+-'), trial('seen', { kind: 'activity' })]
    const s = summary(snapshot({ words, trials: all }), [], NOW)
    expect(s).toMatchObject({ learned: 1, marked: 2, learning: 2, waiting: 1 })
  })

  test('a word that was said on enough days is learned, and repeating it is not saying it', () => {
    const words = [word('said'), word('repeated')]
    const log = [0, 1, 2].flatMap((d) => [said('said', NOW - d * DAY), said('repeated', NOW - d * DAY, { how: 'repeat' })])
    const s = summary(snapshot({ words, said: log }), log, NOW)
    expect(s).toMatchObject({ learned: 1, learning: 0, waiting: 1 })
  })
})

describe('the weeks', () => {
  test('show how many words were learned by the end of each, from the first game on', () => {
    const words = [word('a'), word('b'), word('c'), word('lost'), word('marked', { knownSince: NOW - 3 * WEEK })]
    const all = [
      ...learnedOn('a', NOW - 2 * WEEK),
      ...learnedOn('b', NOW - WEEK),
      ...learnedOn('c', NOW),
      ...learnedOn('lost', NOW - 2 * WEEK),
      ...trials('lost', '-----', NOW - WEEK),
    ]
    const s = summary(snapshot({ words, trials: all, sessions: [game(NOW - 2 * WEEK - DAY, 3)] }), [], NOW)
    expect(s.weeks).toEqual([
      { start: weekStart(NOW, 2), learned: 2 },
      { start: weekStart(NOW, 1), learned: 2 },
      { start: SUNDAY, learned: 3 },
    ])
    expect(s.weeks.at(-1)!.learned).toBe(s.learned)
  })

  test('a word that was said counts from the day it was said, whenever it was written down', () => {
    const log = [8, 9, 10].map((d) => ({ ...said('a', NOW - d * DAY), ts: NOW }))
    const s = summary(snapshot({ words: [word('a')], said: log, sessions: [game(NOW - 2 * WEEK, 3)] }), log, NOW)
    expect(s.weeks.map((w) => w.learned)).toEqual([0, 1, 1])
  })

  test('are eight at most', () => {
    expect(summary(snapshot({ sessions: [game(NOW - 30 * WEEK, 3)] }), [], NOW).weeks).toHaveLength(8)
    expect(summary(snapshot({}), [], NOW).weeks).toHaveLength(1)
  })
})

describe('what to practise', () => {
  test('the hard words first, then those with few answers, then those that are nearly there', () => {
    const words = ['near', 'few', 'hard', 'harder', 'new', 'known'].map((id) => word(id, id === 'known' ? { knownSince: 0 } : {}))
    const all = [...trials('near', '++++++'), ...trials('few', '-'), ...trials('hard', '+-+-+-'), ...trials('harder', '-----+')]
    expect(ids(summary(snapshot({ words, trials: all }), [], NOW).practise)).toEqual(['harder', 'hard', 'few', 'near'])
  })

  test('five at most, and only words in play', () => {
    const names = ['a', 'b', 'c', 'd', 'e', 'f', 'out']
    const data = { words: names.map((id) => word(id)), sets: [cardSet('on', names.slice(0, 6)), cardSet('off', ['out'])] }
    const s = snapshot({ ...data, trials: names.flatMap((id) => trials(id, '------')) }, child({ setsOff: ['off'] }))
    const { practise } = summary(s, [], NOW)
    expect(practise).toHaveLength(5)
    expect(ids(practise)).not.toContain('out')
  })
})

describe('pairs that are mixed up', () => {
  const mix = (a: string, b: string, ts = NOW) => trial(a, { firstTryCorrect: false, chosenWordId: b, ts })

  test('count in both directions, from three times on', () => {
    const words = ['dog', 'cat', 'cow'].map((id) => word(id))
    const all = [mix('dog', 'cat'), mix('cat', 'dog'), mix('dog', 'cat'), mix('cow', 'dog'), mix('cow', 'dog')]
    const { pairs } = summary(snapshot({ words, trials: all }), [], NOW)
    expect(pairs.map((p) => [ids(p.words).sort(), p.count])).toEqual([[['cat', 'dog'], 3]])
  })

  test('leave out what was long ago, and two words that are known by now', () => {
    const words = [word('dog'), word('cat'), word('sun', { knownSince: NOW }), word('moon', { knownSince: NOW })]
    const old = NOW - 30 * DAY
    const all = [mix('dog', 'cat', old), mix('dog', 'cat', old), mix('dog', 'cat'), ...[1, 2, 3].map((i) => mix('sun', 'moon', NOW - i * DAY))]
    expect(summary(snapshot({ words, trials: all }), [], NOW).pairs).toEqual([])
  })
})
