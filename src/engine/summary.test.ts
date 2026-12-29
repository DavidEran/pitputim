import { describe, expect, test } from 'vitest'
import type { Session } from '../db/types'
import { journal, playedMs } from './progress'
import { dayStart, summary } from './summary'
import { cardSet, child, DAY, ids, NOW, said, session, snapshot, trial, trials, word } from './testData'

const MINUTE = 60_000
const WEEK = 7 * DAY

/** Recognized by the rule on the second of two days. */
const rightOn = (id: string, ts: number) => [...trials(id, '+++++', ts - DAY), ...trials(id, '+++++', ts)]
/** The same, after a hard start. */
const learnedOn = (id: string, ts: number) => [...trials(id, '-+--+', ts - 2 * DAY), ...rightOn(id, ts)]
const game = (startedAt: number, minutes: number): Session => ({ ...session('find', startedAt), activeMs: minutes * MINUTE })

test('a day starts at midnight, also over the end of a year and a change of the clock', () => {
  expect(dayStart(NOW)).toBe(new Date(2026, 0, 20).getTime())
  expect(dayStart(NOW, 20)).toBe(new Date(2025, 11, 31).getTime())
  expect(new Date(dayStart(new Date(2026, 3, 8, 12).getTime(), 21)).getHours()).toBe(0)
})

describe('how much was played', () => {
  test('counts days and minutes of the last seven days, and of the seven before', () => {
    const sessions = [game(NOW, 3), game(NOW - MINUTE, 2.6), game(dayStart(NOW, 6), 4), game(dayStart(NOW, 6) - 1, 7), game(dayStart(NOW, 13) - 1, 9)]
    const s = summary(snapshot({ sessions }), [], NOW)
    expect(s.lately).toEqual({ days: 2, minutes: 10 })
    expect(s.before).toEqual({ days: 1, minutes: 7 })
  })

  test('is nothing without a game, and a minute for a very short one', () => {
    expect(summary(snapshot({}), [], NOW).lately).toEqual({ days: 0, minutes: 0 })
    expect(summary(snapshot({ sessions: [game(NOW, 0.1)] }), [], NOW).lately).toEqual({ days: 1, minutes: 1 })
  })

  test('a game that was cut off lasted as long as its answers, without the hours in between', () => {
    const start = NOW - 11 * 60 * MINUTE
    const answers = [1, 2, 3, 10 * 60].map((m) => trial('w', { sessionId: 'cut', ts: start + m * MINUTE }))
    // The time that an earlier version stored for it.
    const cut: Session = { ...session('find', start), id: 'cut', activeMs: 10 * 60 * MINUTE, endedReason: 'abandoned' }
    expect(playedMs(cut, answers)).toBe(5 * MINUTE)
    const s = snapshot({ words: [word('w')], trials: answers, sessions: [cut] })
    expect(summary(s, [], NOW).lately).toEqual({ days: 1, minutes: 5 })
    expect(journal(s, [])[0].sessions[0].ms).toBe(5 * MINUTE)
    expect(playedMs({ ...cut, endedReason: 'completed' }, answers)).toBe(10 * 60 * MINUTE)
  })
})

describe('words', () => {
  test('recognized in the games, marked by a parent, still learning and not met yet are apart', () => {
    const words = ['right', 'marked', 'both', 'learning', 'seen', 'waiting'].map((id) =>
      word(id, id === 'marked' || id === 'both' ? { knownSince: NOW - WEEK } : {}),
    )
    const all = [...rightOn('right', NOW), ...rightOn('both', NOW), ...trials('learning', '+-'), trial('seen', { kind: 'activity' })]
    expect(summary(snapshot({ words, trials: all }), [], NOW)).toMatchObject({ recognized: 1, marked: 2, learning: 2, waiting: 1 })
  })

  test('only a word that was hard at first shows learning: the child may have known the others all along', () => {
    const words = ['known', 'learned', 'hard'].map((id) => word(id))
    const all = [...rightOn('known', NOW), ...learnedOn('learned', NOW), ...trials('hard', '-+--+-')]
    expect(summary(snapshot({ words, trials: all }), [], NOW)).toMatchObject({ recognized: 2, hardAtFirst: 1, learning: 1 })
  })

  test('a word that is said counts as said, also when it was marked before', () => {
    const words = [word('marked', { knownSince: NOW - 5 * WEEK }), word('new'), word('repeated')]
    const log = [0, 1, 2].flatMap((d) => [
      said('marked', NOW - d * DAY),
      said('new', NOW - d * DAY, { how: 'hint' }),
      said('repeated', NOW - d * DAY, { how: 'repeat' }),
    ])
    expect(summary(snapshot({ words, said: log }), log, NOW)).toMatchObject({ said: 2, recognized: 0, marked: 1, learning: 1 })
  })

  test('a hard word whose set is out of play is not something to learn now', () => {
    const words = ['easy', 'hard'].map((id) => word(id))
    const sets = [cardSet('on', ['easy']), cardSet('off', ['hard'])]
    const s = summary(snapshot({ words, sets, trials: [...rightOn('easy', NOW), ...trials('hard', '-----+')] }, child({ setsOff: ['off'] })), [], NOW)
    expect(s).toMatchObject({ recognized: 1, learning: 0, waiting: 0, practise: [] })
  })

  test('a word that was recognized still counts after its set was deleted', () => {
    const all = [...rightOn('a', NOW - WEEK), ...rightOn('b', NOW)]
    const data = { trials: all, sessions: [game(NOW - 2 * WEEK, 3)], sets: [cardSet('left', ['b'])] }
    const s = summary(snapshot({ words: [word('a', { hidden: true }), word('b')], ...data }), [], NOW)
    expect(s.recognized).toBe(2)
    expect(s.points.map((p) => p.recognized)).toEqual([0, 1, 2])
  })
})

describe('week by week', () => {
  test('how many words were recognized then, from the first game on', () => {
    const words = [word('a'), word('b'), word('c'), word('lost'), word('marked', { knownSince: NOW - 3 * WEEK })]
    const all = [
      ...rightOn('a', NOW - 2 * WEEK),
      ...rightOn('b', NOW - WEEK),
      ...rightOn('c', NOW),
      ...rightOn('lost', NOW - 2 * WEEK),
      ...trials('lost', '-----', NOW - WEEK),
    ]
    const s = summary(snapshot({ words, trials: all, sessions: [game(NOW - 2 * WEEK - DAY, 3)] }), [], NOW)
    expect(s.points).toEqual([
      { day: dayStart(NOW, 14), recognized: 2 },
      { day: dayStart(NOW, 7), recognized: 2 },
      { day: dayStart(NOW), recognized: 3 },
    ])
    expect(s.points.at(-1)!.recognized).toBe(s.recognized)
  })

  test('eight at most, and one in the first week', () => {
    expect(summary(snapshot({ sessions: [game(NOW - 30 * WEEK, 3)] }), [], NOW).points).toHaveLength(8)
    expect(summary(snapshot({ sessions: [game(NOW - 6 * DAY, 3)] }), [], NOW).points).toHaveLength(1)
    expect(summary(snapshot({ sessions: [game(NOW - WEEK, 3)] }), [], NOW).points).toHaveLength(2)
    expect(summary(snapshot({}), [], NOW).points).toHaveLength(1)
  })
})

describe('what to practise', () => {
  test('the hard words first, then those with few answers, mistakes before right ones, then those that are nearly there', () => {
    const words = ['near', 'fine', 'missed', 'shown', 'hard', 'harder', 'new', 'known'].map((id) => word(id, id === 'known' ? { knownSince: 0 } : {}))
    const all = [
      ...trials('near', '++++++'),
      ...trials('fine', '++'),
      ...trials('missed', '-'),
      trial('shown', { kind: 'activity' }),
      ...trials('hard', '+-+-+-'),
      ...trials('harder', '-----+'),
    ]
    expect(ids(summary(snapshot({ words, trials: all }), [], NOW).practise)).toEqual(['harder', 'hard', 'missed', 'shown', 'fine'])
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
