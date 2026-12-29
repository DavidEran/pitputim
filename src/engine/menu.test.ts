import { describe, expect, test } from 'vitest'
import { availableGames, recommendGame } from './menu'
import { gameSummaries, progressRows, wordsPracticedOn } from './progress'
import { DAY, ids, NOW, session, snapshot, trial, trials, word } from './testData'

const plain = (n: number) => Array.from({ length: n }, (_, i) => word(`w${i}`))
const known = (n: number) => Array.from({ length: n }, (_, i) => word(`k${i}`, { knownSince: 1 }))

describe('the games on the main screen', () => {
  test('appear as there are enough words', () => {
    const games = (words = plain(0)) => availableGames(snapshot({ words }))
    expect(games()).toEqual([])
    expect(games(plain(1))).toEqual(['teach', 'puzzle', 'reveal'])
    expect(games(plain(2))).toEqual(['teach', 'find', 'puzzle', 'reveal'])
    expect(games(plain(9))).toEqual(['teach', 'find', 'race', 'puzzle', 'reveal'])
    expect(games([...plain(1), ...known(3)])).not.toContain('missing')
    expect(games([...plain(2), ...known(3)])).toHaveLength(7)
  })
})

describe('the recommended game', () => {
  const shown = [...plain(3), ...known(3)]
  const seen = shown.map((w) => trial(w.id, { kind: 'activity', game: 'teach', ts: NOW - DAY }))
  const recommend = (played: Parameters<typeof session>[0][], teach = true) =>
    recommendGame(
      snapshot({ words: shown, trials: seen, sessions: played.map((g, i) => session(g, NOW + i * 1000)) }),
      teach,
    )

  test('is Teach for new words, if the family wants it', () => {
    const s = snapshot({ words: plain(3) })
    expect(recommendGame(s, true)).toBe('teach')
    expect(recommendGame(s, false)).toBe('find')
    expect(recommendGame(snapshot({ words: known(3) }), true)).toBe('find')
  })

  test('is Find first, and then a reward after each choosing game', () => {
    expect(recommend([])).toBe('find')
    expect(recommend(['find'])).toBe('puzzle')
    expect(recommend(['puzzle', 'find'])).toBe('reveal')
  })

  test('is the choosing game played least after a reward', () => {
    expect(recommend(['find', 'puzzle'])).toBe('race')
    expect(recommend(['find', 'race', 'puzzle'])).toBe('truefalse')
    expect(recommend(['find', 'race', 'truefalse', 'missing', 'reveal'])).toBe('find')
  })

  test('works with a single word', () => {
    expect(recommendGame(snapshot({ words: plain(1), trials: [trial('w0')] }), true)).toBe('puzzle')
    expect(recommendGame(snapshot({}), true)).toBeUndefined()
  })
})

describe('progress', () => {
  test('shows no percentage under 5 trials, and a trend from 10 more', () => {
    const s = snapshot({
      words: plain(3),
      trials: [...trials('w0', '++++'), ...trials('w1', '-----+++++++++++'), ...trials('w2', '-----')],
    })
    const rows = Object.fromEntries(progressRows(s).map((r) => [r.info.word.id, r]))
    expect(rows.w0.accuracy).toBeUndefined()
    expect(rows.w1).toMatchObject({ accuracy: 1, trend: 'up' })
    expect(rows.w2).toEqual({ info: s.info.get('w2'), accuracy: 0 })
    expect(progressRows(s).map((r) => r.info.word.id)).toEqual(['w0', 'w2', 'w1'])
  })

  test('sums up two weeks of games', () => {
    const s = snapshot({ sessions: [session('find'), session('find'), session('race'), session('teach', NOW - 20 * DAY)] })
    expect(gameSummaries(s, NOW)).toEqual([
      { game: 'find', runs: 2, minutes: 4 },
      { game: 'race', runs: 1, minutes: 2 },
    ])
  })

  test('lists the words of the day for the recap', () => {
    const s = snapshot({ words: plain(3), trials: [trial('w2'), trial('w0'), trial('w2'), trial('w1', { ts: NOW - DAY })] })
    expect(ids(wordsPracticedOn(s, s.today))).toEqual(['w2', 'w0'])
  })
})
