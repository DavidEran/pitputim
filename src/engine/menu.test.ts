import { describe, expect, test } from 'vitest'
import type { WordKind } from '../db/types'
import { availableGames, GAMES, lockOf, recommendGame } from './menu'
import { journal, progressRows, wordResults } from './progress'
import { cardSet, DAY, NOW, said, session, snapshot, trial, trials, word } from './testData'

const plain = (n: number) => Array.from({ length: n }, (_, i) => word(`w${i}`))
const things = (kind: WordKind, n: number) => Array.from({ length: n }, (_, i) => word(`${kind}${i}`, { kind }))
const known = (n: number) => Array.from({ length: n }, (_, i) => word(`k${i}`, { knownSince: 1 }))

describe('the games on the main screen', () => {
  test('appear as there are enough words', () => {
    const games = (words = plain(0)) => availableGames(snapshot({ words }))
    expect(games()).toEqual([])
    expect(games(plain(1))).toEqual(['teach', 'puzzle'])
    expect(games(plain(2))).toEqual(['teach', 'find', 'puzzle'])
    expect(games(plain(3))).toEqual(['teach', 'find', 'race', 'memory', 'bubbles', 'peek', 'puzzle'])
    expect(games(plain(5))).toEqual(['teach', 'find', 'race', 'memory', 'light', 'bubbles', 'peek', 'puzzle'])
    expect(games([...plain(1), ...known(3)])).not.toContain('missing')
    expect(games([...things('food', 3), ...things('clothes', 3).map((w) => ({ ...w, knownSince: 1 }))])).toEqual(GAMES)
  })

  test('say what they are missing until then', () => {
    const s = snapshot({ words: [...plain(4), ...known(1)] })
    expect(lockOf(s, 'find')).toBeUndefined()
    expect(lockOf(s, 'truefalse')).toEqual({ need: 'known', count: 3, have: 1 })
    expect(lockOf(snapshot({ words: known(4) }), 'missing')).toEqual({ need: 'words', count: 5, have: 4 })
  })

  test('need two kinds that can stand side by side for the baskets', () => {
    const lock = (words: ReturnType<typeof things>) => lockOf(snapshot({ words }), 'sort')
    expect(lock([...things('food', 3), ...things('clothes', 2)])).toEqual({ need: 'kinds', count: 2, have: 1 })
    expect(lock([...things('food', 3), ...things('dishes', 3)])).toEqual({ need: 'kinds', count: 2, have: 1 })
    expect(lock([...things('food', 3), ...things('clothes', 3)])).toBeUndefined()
    expect(lock(plain(6))).toMatchObject({ have: 0 })
  })

  test('count the two forms of a verb as one word', () => {
    const verbs = [word('he', { verb: 'sleep', form: 'm' }), word('she', { verb: 'sleep', form: 'f' })]
    expect(lockOf(snapshot({ words: verbs }), 'find')).toEqual({ need: 'words', count: 2, have: 1 })
    expect(lockOf(snapshot({ words: [...verbs, ...plain(1)] }), 'race')).toEqual({ need: 'words', count: 3, have: 2 })
  })

  test('open for a word that was right twice in a row', () => {
    const words = plain(3)
    const open = (results: string) =>
      !lockOf(snapshot({ words, trials: words.flatMap((w) => trials(w.id, results)) }), 'truefalse')
    expect(open('-++')).toBe(true)
    expect(open('++-')).toBe(false)
    expect(open('+')).toBe(false)
  })
})

describe('the recommended game', () => {
  const shown = [...plain(3), ...known(3)]
  const seen = shown.map((w) => trial(w.id, { kind: 'activity', game: 'teach', ts: NOW - DAY }))
  const recommend = (played: Parameters<typeof session>[0][]) =>
    recommendGame(
      snapshot({ words: shown, trials: seen, sessions: played.map((g, i) => session(g, NOW + i * 1000)) }),
    )

  test('is Teach for new words', () => {
    expect(recommendGame(snapshot({ words: plain(3) }))).toBe('teach')
    expect(recommendGame(snapshot({ words: known(3) }))).toBe('find')
  })

  test('is Find first, and then a reward after each choosing game', () => {
    expect(recommend([])).toBe('find')
    expect(recommend(['find'])).toBe('puzzle')
    expect(recommend(['puzzle', 'find'])).toBe('memory')
    expect(recommend(['puzzle', 'memory', 'light'])).toBe('peek')
    // The baskets are not open: these words have no kind.
    expect(recommend(['puzzle', 'memory', 'peek', 'bubbles'])).toBe('puzzle')
  })

  test('is the choosing game played least after a reward', () => {
    expect(recommend(['find', 'puzzle'])).toBe('race')
    expect(recommend(['find', 'race', 'puzzle'])).toBe('light')
    expect(recommend(['find', 'race', 'light', 'bubbles', 'truefalse', 'missing', 'memory'])).toBe('find')
  })

  test('works with a single word', () => {
    expect(recommendGame(snapshot({ words: plain(1), trials: [trial('w0')] }))).toBe('puzzle')
    expect(recommendGame(snapshot({}))).toBeUndefined()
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

  test('leaves out words that are not in play, unless they have something to show', () => {
    const s = snapshot({ words: [...plain(2), word('off'), word('old')], sets: [cardSet('a', ['w0', 'w1'])], trials: [trial('old')] })
    expect(progressRows(s).map((r) => r.info.word.id).sort()).toEqual(['old', 'w0', 'w1'])
  })

  test('sums up a game by the first answer to each word', () => {
    const results = wordResults([
      trial('a', { firstTryCorrect: false }),
      trial('b'),
      trial('a'),
      trial('c', { kind: 'activity', firstTryCorrect: undefined }),
    ])
    expect(results.map((r) => [r.wordId, r.right])).toEqual([
      ['a', false],
      ['b', true],
      ['c', undefined],
    ])
  })

  test('keeps a journal of games and of words that were said', () => {
    const early = { ...session('find', NOW - DAY), id: 'early' }
    const late = { ...session('race', NOW), id: 'late' }
    const s = snapshot({
      words: plain(2),
      sessions: [early, late],
      trials: [trial('w0', { sessionId: 'early', ts: NOW - DAY }), trial('w1', { sessionId: 'late' })],
    })
    const words = [said('w0', NOW, { sessionId: 'late' }), said('w1', NOW - 3 * DAY, { outside: true })]
    const days = journal(s, words)
    expect(days.map((d) => [d.sessions.map((x) => x.session.id), d.said.map((x) => x.wordId)])).toEqual([
      [['late'], ['w0']],
      [['early'], []],
      [[], ['w1']],
    ])
    expect(days[1].sessions[0].results).toEqual([{ wordId: 'w0', imageId: 'w0-image', right: true }])
  })
})
