import { describe, expect, test } from 'vitest'
import type { WordKind } from '../db/types'
import { adviceOn, advisedGames, GAMES, orFamiliar, recommendGame, shortageOf } from './menu'
import { journal, progressRows, wordResults } from './progress'
import { cardSet, child, DAY, NOW, said, session, snapshot, storySet, storyWords, trial, trials, word } from './testData'

const plain = (n: number) => Array.from({ length: n }, (_, i) => word(`w${i}`))
const things = (kind: WordKind, n: number) => Array.from({ length: n }, (_, i) => word(`${kind}${i}`, { kind }))
const known = (n: number) => Array.from({ length: n }, (_, i) => word(`k${i}`, { knownSince: 1 }))

/** The games with the words in play. */
const WITH_WORDS = GAMES.filter((g) => g !== 'story')

describe('the games on the main screen', () => {
  const open = (words = plain(0)) => GAMES.filter((g) => !shortageOf(snapshot({ words }), g))

  test('can be played as soon as there is something to ask', () => {
    expect(open()).toEqual([])
    expect(open(plain(1))).toEqual(['teach', 'puzzle'])
    expect(open(plain(2))).toEqual(WITH_WORDS.filter((g) => g !== 'sort' && g !== 'missing'))
    expect(open(plain(3))).toEqual(WITH_WORDS.filter((g) => g !== 'sort'))
    // No word has to be known, and one thing for each basket is enough.
    expect(open([...things('food', 1), ...things('dishes', 2)])).toEqual(WITH_WORDS)
    const s = snapshot({ words: things('food', 6) })
    expect(shortageOf(s, 'sort')).toEqual({ need: 'baskets' })
    expect(shortageOf(snapshot({ words: plain(1) }), 'race')).toEqual({ need: 'words', count: 2, have: 1 })
  })

  test('are advised as there are enough words', () => {
    const advised = (words = plain(0)) => advisedGames(snapshot({ words }))
    expect(advised()).toEqual([])
    expect(advised(plain(1))).toEqual(['teach', 'puzzle'])
    expect(advised(plain(2))).toEqual(['teach', 'find', 'puzzle'])
    expect(advised(plain(3))).toEqual(['teach', 'find', 'race', 'memory', 'bubbles', 'peek', 'puzzle'])
    expect(advised(plain(5))).toEqual(['teach', 'find', 'race', 'memory', 'light', 'bubbles', 'peek', 'puzzle'])
    expect(advised([...plain(1), ...known(3)])).not.toContain('missing')
    expect(advised([...things('food', 3), ...things('clothes', 3).map((w) => ({ ...w, knownSince: 1 }))])).toEqual(WITH_WORDS)
  })

  test('a story needs no cards, and can be taken out of the game', () => {
    const data = { words: storyWords('tower'), sets: [storySet('tower')] }
    const s = snapshot(data)
    expect(GAMES.filter((g) => !shortageOf(s, g))).toEqual(['story'])
    expect(recommendGame(s)).toBe('story')
    expect(s.inPlay).toEqual([])
    expect(shortageOf(snapshot(data, child({ setsOff: ['story-tower'] })), 'story')).toEqual({ need: 'stories' })
    // One without its sentences waits.
    expect(shortageOf(snapshot({ ...data, words: storyWords('tower', { label: '' }) }), 'story')).toEqual({ need: 'stories' })
  })

  test('whoever learns to tell gets a story every day, after another game', () => {
    const words = [...known(6), ...storyWords('tower')]
    const s = (sessions = [session('find')]) => snapshot({ words, sets: [cardSet('a', known(6).map((w) => w.id)), storySet('tower')], sessions })
    expect(recommendGame(s(), 'tell')).toBe('story')
    expect(recommendGame(s(), 'say')).not.toBe('story')
    expect(recommendGame(s([]), 'tell')).not.toBe('story')
    expect(recommendGame(s([session('find', NOW - 2), session('story')]), 'tell')).not.toBe('story')
  })

  test('say what they had better wait for', () => {
    const s = snapshot({ words: [...plain(4), ...known(1)] })
    expect(adviceOn(s, 'find')).toBeUndefined()
    expect(adviceOn(s, 'truefalse')).toEqual({ need: 'sure', count: 3, have: 1 })
    expect(adviceOn(s, 'missing')).toEqual({ need: 'known', count: 3, have: 1 })
    expect(adviceOn(snapshot({ words: known(4) }), 'missing')).toEqual({ need: 'words', count: 5, have: 4 })
  })

  test('advise two kinds that can stand side by side for the baskets', () => {
    const advice = (words: ReturnType<typeof things>) => adviceOn(snapshot({ words }), 'sort')
    expect(advice([...things('food', 3), ...things('clothes', 2)])).toEqual({ need: 'baskets' })
    expect(advice([...things('food', 3), ...things('dishes', 3)])).toEqual({ need: 'baskets' })
    expect(advice([...things('food', 3), ...things('clothes', 3)])).toBeUndefined()
    expect(advice(plain(6))).toEqual({ need: 'baskets' })
  })

  test('count the two forms of a verb as one word', () => {
    const verbs = [word('he', { verb: 'sleep', form: 'm' }), word('she', { verb: 'sleep', form: 'f' })]
    expect(shortageOf(snapshot({ words: verbs }), 'find')).toEqual({ need: 'words', count: 2, have: 1 })
    expect(adviceOn(snapshot({ words: [...verbs, ...plain(1)] }), 'race')).toEqual({ need: 'words', count: 3, have: 2 })
  })

  test('take the words that suit them, and fill up with the most familiar ones', () => {
    const s = snapshot({ words: [...plain(6), ...known(1)], trials: [...trials('w4', '+++'), ...trials('w2', '+-+'), ...trials('w5', '---')] })
    const ids = (list: { word: { id: string } }[]) => list.map((w) => w.word.id)
    const suited = s.inPlay.filter((w) => w.stage > 0)
    expect(ids(orFamiliar(suited, s)).slice(0, 4)).toEqual(['k0', 'w4', 'w2', 'w5'])
    expect(orFamiliar(suited, s)).toHaveLength(5)
    // With enough of them nothing is added.
    const enough = snapshot({ words: [...plain(3), ...known(3)] })
    const three = enough.inPlay.filter((w) => w.stage > 0)
    expect(orFamiliar(three, enough)).toBe(three)
  })

  test("What's missing is advised with words that were right twice in a row", () => {
    const words = plain(5)
    const open = (results: string) =>
      !adviceOn(snapshot({ words, trials: words.flatMap((w) => trials(w.id, results)) }), 'missing')
    expect(open('-++')).toBe(true)
    expect(open('++-')).toBe(false)
    expect(open('+')).toBe(false)
  })

  test('True or False says wrong names, so it takes three in a row, on more than one day', () => {
    const words = plain(3)
    const open = (yesterday: string, today: string) =>
      !adviceOn(
        snapshot({ words, trials: words.flatMap((w) => [...trials(w.id, yesterday, NOW - DAY), ...trials(w.id, today)]) }),
        'truefalse',
      )
    expect(open('-+', '++')).toBe(true)
    expect(open('+', '+')).toBe(false)
    expect(open('+-', '++')).toBe(false)
    expect(open('', '+++++')).toBe(false)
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

  test('is, after a reward, the word game that was played least today, and longest ago', () => {
    expect(recommend(['find', 'puzzle'])).toBe('teach')
    expect(recommend(['teach', 'find', 'puzzle'])).toBe('missing')
    expect(recommend(['teach', 'find', 'missing', 'puzzle'])).toBe('race')
    expect(recommend(['teach', 'find', 'race', 'light', 'bubbles', 'truefalse', 'missing', 'memory'])).toBe('teach')
  })

  test('goes on from the last days, so every game gets its turn', () => {
    const days = (...played: Parameters<typeof session>[0][][]) =>
      recommendGame(
        snapshot({
          words: shown,
          trials: seen,
          sessions: played.flatMap((games, d) => games.map((g, i) => session(g, NOW - (played.length - 1 - d) * DAY + i * 1000))),
        }),
      )
    expect(days(['find', 'puzzle', 'teach', 'memory', 'missing'], ['find', 'puzzle'])).toBe('race')
    // Two games a day: after Find, a reward on one day and a word game on the next.
    expect(days(['find', 'puzzle'], ['find'])).toBe('teach')
    expect(days(['find', 'puzzle'], ['find', 'teach'], ['find'])).toBe('memory')
    // A word game that is not advised any more is still a word game: here only 3 words are known, and none well.
    const locked = snapshot({
      words: plain(6),
      trials: plain(6).map((w) => trial(w.id, { ts: NOW - DAY })),
      sessions: [session('find', NOW - DAY), session('truefalse', NOW - DAY + 1000), session('find', NOW)],
    })
    expect(recommendGame(locked)).toBe('puzzle')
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
