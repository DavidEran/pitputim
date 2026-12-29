import { describe, expect, test } from 'vitest'
import { cardSet, child, DAY, ids, NOW, said, snapshot, trial, trials, word } from './testData'

const words = ['a', 'b', 'c', 'd'].map((id) => word(id))

describe('words in play', () => {
  const sets = [
    cardSet('old', ['a'], { createdAt: 1 }),
    cardSet('mid', ['b', 'c'], { createdAt: 2 }),
    cardSet('new', ['d', 'c'], { createdAt: 3 }),
  ]

  test('come from every set that is on, the newest first', () => {
    expect(ids(snapshot({ words, sets }).inPlay)).toEqual(['d', 'c', 'b', 'a'])
    expect(ids(snapshot({ words, sets }, child({ setsOff: ['mid', 'gone'] })).inPlay)).toEqual(['d', 'c', 'a'])
  })

  test('leave out deleted words and words hidden for this child', () => {
    const some = [word('a', { hidden: true }), word('b', { off: true }), word('c'), word('d')]
    const s = snapshot({ words: some, sets })
    expect(ids(s.inPlay)).toEqual(['d', 'c'])
    expect(s.info.get('b')!.hidden).toBe(true)
  })

  test('hold only the form of the verbs that is practiced', () => {
    const verb = { category: 'verb', verb: 'a' } as const
    // The last one was a verb once, and its kind was corrected.
    const verbs = [word('a', { ...verb, form: 'm' }), word('b', { ...verb, form: 'f' }), word('c'), word('d', { form: 'f' })]
    const inPlay = (verbForms: 'm' | 'f' | 'both') => ids(snapshot({ words: verbs, sets }, child({}, { verbForms })).inPlay)
    expect(inPlay('m')).toEqual(['d', 'c', 'a'])
    expect(inPlay('f')).toEqual(['d', 'c', 'b'])
    expect(inPlay('both')).toEqual(['d', 'c', 'b', 'a'])
  })

  test('split into new and known ones', () => {
    const s = snapshot({
      words: [word('a', { knownSince: 1 }), ...words.slice(1)],
      sets,
      said: [1, 2, 3].map((d) => said('b', NOW - d * DAY)),
    })
    expect(ids(s.current)).toEqual(['d', 'c'])
    expect(ids(s.review)).toEqual(['b', 'a'])
    expect(s.info.get('b')!.stage).toBe(2)
  })

  test('repeating a word after a parent is no sign of knowing it', () => {
    const on = (how?: 'alone' | 'hint' | 'repeat') => [1, 2, 3].map((d) => said('b', NOW - d * DAY, { how, outside: true }))
    const b = (marks: ReturnType<typeof on>) => snapshot({ words, sets, said: marks }).info.get('b')!
    expect(b(on('repeat'))).toMatchObject({ stage: 0, saidDays: 0 })
    expect(b(on('hint'))).toMatchObject({ stage: 3, saidDays: 3 })
    // Marks from before version 1.3 don't say how, and still count.
    expect(b(on())).toMatchObject({ stage: 3, saidDays: 3 })
  })

  test('leave out a photo until it has a name or a recording', () => {
    const waiting = word('d', { label: '' })
    expect(ids(snapshot({ words: [waiting, word('c')], sets }).inPlay)).toEqual(['c'])
    expect(ids(snapshot({ words: [{ ...waiting, audioClipId: 'clip' }], sets }).inPlay)).toEqual(['d'])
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
