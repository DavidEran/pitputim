import { describe, expect, test } from 'vitest'
import { completedSets, isPerfect } from './awards'
import { cardSet, DAY, NOW, snapshot, trials, word } from './testData'

test('a game without mistakes counts from five answers, and only when it was finished', () => {
  expect(isPerfect('find', trials('a', '+++++'), 'completed')).toBe(true)
  expect(isPerfect('find', trials('a', '++++'), 'completed')).toBe(false)
  expect(isPerfect('find', trials('a', '++-++'), 'completed')).toBe(false)
  expect(isPerfect('find', trials('a', '+++++'), 'parent')).toBe(false)
  expect(isPerfect('race', trials('a', '+++++'), 'completed')).toBe(false)
  // A parent who wants very short games gets the sticker for them.
  expect(isPerfect('find', trials('a', '++++'), 'completed', 4)).toBe(true)
  // Many questions were planned, and there are only a few words.
  expect(isPerfect('find', trials('a', '++++'), 'completed', 14)).toBe(false)
})

describe('a completed set', () => {
  const sets = [cardSet('s', ['a', 'b', 'c'])]
  const known = [word('a', { knownSince: 1 }), word('b', { knownSince: 1 })]
  const before = [...known, word('c')]
  const learned = [...trials('c', '+++++', NOW - DAY), ...trials('c', '+++++')]
  const at = (words: typeof before, played: typeof learned = []) => snapshot({ words, sets, trials: played })

  test('earns a sticker when its last word is learned in a game', () => {
    expect(completedSets(sets, at(before), at(before, learned), new Set())).toEqual(sets)
  })

  test('earns nothing by a mark, or a second time', () => {
    const all = [...known, word('c', { knownSince: 1 })]
    expect(completedSets(sets, at(all), at(all, learned), new Set())).toEqual([])
    expect(completedSets(sets, at(before), at(before, learned), new Set(['s']))).toEqual([])
  })
})
