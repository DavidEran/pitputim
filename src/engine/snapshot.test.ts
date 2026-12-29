import { describe, expect, test } from 'vitest'
import { dayKey } from './days'
import { cardSet, DAY, ids, NOW, session, snapshot, trial, trials, word } from './testData'

const words = ['a', 'b', 'c', 'd'].map((id) => word(id))

describe('words in play', () => {
  const sets = [
    cardSet('old', ['a'], { createdAt: 1 }),
    cardSet('mid', ['b', 'c'], { createdAt: 2 }),
    cardSet('new', ['d', 'c'], { createdAt: 3 }),
  ]

  test('the newest set is current and older sets are review', () => {
    const s = snapshot({ words, sets })
    expect(ids(s.current)).toEqual(['d', 'c'])
    expect(ids(s.review)).toEqual(['b', 'a'])
  })

  test('pinned sets are current, and archived sets and hidden words are out', () => {
    const s = snapshot({
      words: words.map((w) => (w.id === 'd' ? { ...w, hidden: true } : w)),
      sets: [{ ...sets[0], pinned: true }, { ...sets[1], archived: true }, sets[2]],
    })
    expect(ids(s.current)).toEqual(['c', 'a'])
    expect(s.review).toEqual([])
  })

  test('a photo waits for a name or a recording, and its set does not push the previous one out', () => {
    const waiting = word('d', { label: '' })
    const s = snapshot({ words: [...words.slice(0, 3), waiting], sets: [...sets.slice(0, 2), cardSet('new', ['d'], { createdAt: 3 })] })
    expect(ids(s.current)).toEqual(['b', 'c'])
    const recorded = snapshot({ words: [{ ...waiting, audioClipId: 'clip' }], sets: [cardSet('new', ['d'])] })
    expect(ids(recorded.current)).toEqual(['d'])
  })

  test('an empty new set does not push the previous one out', () => {
    const s = snapshot({ words, sets: [...sets, cardSet('empty', [], { createdAt: 4 })] })
    expect(ids(s.current)).toEqual(['d', 'c'])
  })

  test('a word the child says rests for a play day', () => {
    const recaps = [1, 2, 3].map((d) => ({ dayKey: dayKey(NOW - d * DAY), saidWordIds: ['a'], ts: 0 }))
    const yesterday = { sessions: [session('find', NOW - DAY)], trials: [trial('a', { ts: NOW - DAY })] }
    expect(ids(snapshot({ words, sets, recaps, ...yesterday }).review)).toEqual(['b'])
    const earlier = {
      sessions: [session('find', NOW - DAY), session('find', NOW - 2 * DAY)],
      trials: [trial('a', { ts: NOW - 2 * DAY })],
    }
    expect(ids(snapshot({ words, sets, recaps, ...earlier }).review)).toEqual(['b', 'a'])
  })

  test('a custom scope uses only what was chosen', () => {
    const mixed = [word('a', { category: 'verb' }), word('b'), word('c'), word('d')]
    const pick = (setIds: string[], categories: 'verb'[] = []) =>
      ids(snapshot({ words: mixed, sets }, { mode: 'custom', setIds, categories }).inPlay)
    expect(pick(['old', 'mid'])).toEqual(['a', 'b', 'c'])
    expect(pick([], ['verb'])).toEqual(['a'])
  })

  test('a custom scope with every set leaves the archive out, and a deleted set is not a choice', () => {
    const some = [{ ...sets[0], archived: true }, sets[1]]
    const pick = (setIds: string[]) =>
      ids(snapshot({ words, sets: some }, { mode: 'custom', setIds, categories: [] }).inPlay)
    expect(pick([])).toEqual(['b', 'c'])
    expect(pick(['deleted'])).toEqual(['b', 'c'])
    expect(pick(['old'])).toEqual(['a'])
  })
})

test('counts what a word was confused with, from both kinds of answers', () => {
  const s = snapshot({
    words,
    trials: [
      trial('a', { firstTryCorrect: false, chosenWordId: 'b' }),
      trial('b', {
        kind: 'judgment',
        firstTryCorrect: false,
        tf: { cardWordId: 'b', audioWordId: 'a', expected: false, answered: true },
      }),
      trial('a', { firstTryCorrect: true, chosenWordId: 'a' }),
    ],
  })
  expect(s.info.get('a')!.confusedWith).toEqual(new Map([['b', 2]]))
})

test('knows how the word is doing today', () => {
  const s = snapshot({ words, trials: [...trials('a', '+-', NOW - DAY), ...trials('a', '+++')] })
  expect(s.info.get('a')).toMatchObject({ n: 5, accuracy: 0.8, selectionsToday: 3 })
})
