import { describe, expect, test } from 'vitest'
import { nextBubble, nextTarget } from './bubbles'
import { nextPosition, pickDistractors } from './cards'
import { OptionCount, secondRound } from './find'
import { apart } from './label'
import { darkWall } from './light'
import { missingRound } from './missing'
import { pickBoard, pickWords } from './pick'
import { PIECE_DOTS, pieceLooks, pickPuzzleWord, trayOrder } from './puzzle'
import { basketPairs, sortRun } from './sort'
import { cardSet, child, DAY, ids, NOW, seeded, snapshot, trial, trials, word, type TestWord } from './testData'
import { answerSequence, trueFalseTrials } from './trueFalse'

const names = (n: number, prefix = 'w') => Array.from({ length: n }, (_, i) => `${prefix}${i}`)
const wordsOf = (list: string[], over: Partial<TestWord> = {}) => list.map((id) => word(id, over))
const rngs = Array.from({ length: 40 }, (_, i) => seeded(i * 7919 + 1))

describe('picking words', () => {
  const split = snapshot({
    words: [...wordsOf(names(20, 'new')), ...wordsOf(names(20, 'old'), { knownSince: 1 })],
    sets: [cardSet('all', [...names(20, 'old'), ...names(20, 'new')])],
  })

  test('about 70% are new words, and either side fills in for the other', () => {
    const picked = ids(pickWords(split, 10, seeded()))
    expect(picked.filter((id) => id.startsWith('new'))).toHaveLength(7)
    expect(new Set(picked).size).toBe(10)
    expect(pickWords({ current: split.current.slice(0, 3), review: split.review }, 10, seeded())).toHaveLength(10)
    expect(pickWords({ current: split.current, review: [] }, 10, seeded())).toHaveLength(10)
    expect(pickWords({ current: split.current.slice(0, 2), review: [] }, 10, seeded())).toHaveLength(2)
  })

  test('words practiced least today come first, then weak ones', () => {
    const s = snapshot({
      words: wordsOf(['often', 'strong', 'weak']),
      trials: [
        ...trials('often', '+'),
        ...trials('strong', '+++++', NOW - DAY),
        ...trials('weak', '+----', NOW - DAY),
      ],
    })
    expect(ids(pickWords(s, 1, seeded()))).toEqual(['weak'])
    expect(ids(pickWords(s, 2, seeded())).sort()).toEqual(['strong', 'weak'])
  })
})

describe('the wrong cards', () => {
  test('a new word is not shown with words it was confused with, or its opposite', () => {
    const s = snapshot({
      words: [word('t', { oppositeWordId: 'opp' }), ...wordsOf(['mixed', 'opp', 'x', 'y'])],
      trials: [trial('t', { firstTryCorrect: false, chosenWordId: 'mixed' })],
    })
    for (const rng of rngs) {
      expect(ids(pickDistractors(s.info.get('t')!, s.inPlay, 2, rng)).sort()).toEqual(['x', 'y'])
    }
    // With nothing else to show, they are used after all.
    expect(pickDistractors(s.info.get('t')!, s.inPlay, 4, seeded())).toHaveLength(4)
  })

  test('a new word always stands next to another new word, so ruling out is not enough', () => {
    const known = wordsOf(names(4, 'k'), { knownSince: 1 })
    const s = snapshot({ words: [word('t', { oppositeWordId: 'opp' }), word('opp'), word('new'), ...known] })
    for (const rng of rngs) {
      const beside = ids(pickDistractors(s.info.get('t')!, s.inPlay, 2, rng))
      expect(beside[0]).toBe('new')
      expect(beside[1]).toMatch(/^k/)
    }
    // Its opposite is new too, but side by side they ask about more than the word.
    const pair = snapshot({ words: [word('t', { oppositeWordId: 'opp' }), word('opp'), ...known] })
    for (const rng of rngs) expect(ids(pickDistractors(pair.info.get('t')!, pair.inPlay, 2, rng))).not.toContain('opp')
    // The other form of a known verb is new, and counts as well.
    const eat = { category: 'verb' as const, verb: 'eat' }
    const forms = snapshot({ words: [word('t'), word('new', { ...eat, form: 'm' }), word('k', { ...eat, form: 'f', knownSince: 1 }), ...known] }, child({}, { verbForms: 'both' }))
    for (const rng of rngs) expect(ids(pickDistractors(forms.info.get('t')!, forms.inPlay, 2, rng))[0]).toBe('new')
  })

  test('a known word is shown with the word it is most confused with', () => {
    const wrong = Array.from({ length: 3 }, () => trial('t', { firstTryCorrect: false, chosenWordId: 'mixed', ts: NOW - DAY }))
    const s = snapshot({ words: [word('t', { knownSince: NOW }), ...wordsOf(['mixed', 'x', 'y', 'z'])], trials: wrong })
    for (const rng of rngs) {
      expect(ids(pickDistractors(s.info.get('t')!, s.inPlay, 2, rng))).toContain('mixed')
    }
  })

  test('the right card is never in the same place three times in a row', () => {
    for (const rng of rngs) {
      const places: number[] = []
      for (let i = 0; i < 40; i++) places.push(nextPosition(places, 2, rng))
      expect(places.some((p, i) => i >= 2 && p === places[i - 1] && p === places[i - 2])).toBe(false)
      expect(new Set(places)).toEqual(new Set([0, 1]))
    }
  })
})

describe('two words with the same label', () => {
  const twins = [word('photo', { label: 'כלב', knownSince: 1 }), word('drawing', { label: ' כֶּלֶב', knownSince: 1 })]
  const s = snapshot({ words: [...twins, ...wordsOf(names(4), { knownSince: 1 })] })
  const label = (w: { word: TestWord | { id: string } }) => (twins.some((t) => t.id === w.word.id) ? 'dog' : w.word.id)

  test('never compete in one question', () => {
    for (const rng of rngs) {
      expect(ids(pickDistractors(s.info.get('photo')!, s.inPlay, 5, rng))).not.toContain('drawing')
      for (const t of trueFalseTrials(s.inPlay, 8, rng)) expect(label(t.card) === label(t.spoken)).toBe(t.expected)
      const { target, others } = missingRound(s.inPlay, s.inPlay, 3, new Set(names(4)), rng)
      expect(label(target)).toBe('dog')
      expect(others.map(label)).not.toContain('dog')
    }
  })

  test('on their own are always a yes', () => {
    const only = snapshot({ words: twins })
    expect(trueFalseTrials(only.inPlay, 4, seeded()).every((t) => t.expected)).toBe(true)
  })
})

describe('Find', () => {
  const s = snapshot({ words: [...wordsOf(names(5)), ...wordsOf(names(5, 'k'), { knownSince: 1 })] })

  test('round 2 repeats new and missed words, apart from round 1', () => {
    for (const rng of rngs) {
      const round1 = pickWords(s, 10, rng)
      const again = secondRound(round1, new Set(['k3']), rng)
      expect(ids(again).sort()).toEqual([...names(5), 'k3'].sort())
      again.forEach((w, i) => expect(round1.length - 1 - round1.indexOf(w) + i).toBeGreaterThanOrEqual(2))
    }
  })

  test('nothing to repeat is fine', () => {
    expect(secondRound(pickWords(snapshot({ words: wordsOf(['k'], { knownSince: 1 }) }), 5, seeded()), new Set(), seeded())).toEqual([])
  })

  test('three in a row add a card, up to four, and errors never remove one', () => {
    const count = new OptionCount(3)
    count.answered(true)
    count.answered(true)
    count.answered(false)
    expect(count.value).toBe(3)
    for (let i = 0; i < 3; i++) count.answered(true)
    expect(count.value).toBe(4)
    for (let i = 0; i < 9; i++) count.answered(i < 6)
    expect(count.value).toBe(4)
  })
})

describe('True/False', () => {
  test('half of the answers are yes, never three alike in a row', () => {
    for (const rng of rngs) {
      const answers = answerSequence(8, rng)
      expect(answers.filter(Boolean)).toHaveLength(4)
      expect(answers.some((a, i) => i >= 2 && a === answers[i - 1] && a === answers[i - 2])).toBe(false)
    }
  })

  test('says another word exactly when the answer is no', () => {
    const s = snapshot({ words: wordsOf(names(3), { knownSince: 1 }) })
    for (const rng of rngs) {
      const run = trueFalseTrials(s.inPlay, 8, rng)
      expect(run).toHaveLength(8)
      for (const t of run) expect(t.card === t.spoken).toBe(t.expected)
      run.forEach((t, i) => i && expect(t.card).not.toBe(run[i - 1].card))
    }
  })
})

test("What's missing covers a known card and offers it with two that weren't on the board", () => {
  const s = snapshot({ words: [...wordsOf(names(4), { knownSince: 1 }), ...wordsOf(names(2, 'new'))] })
  const known = s.inPlay.filter((w) => w.stage >= 1)
  for (const rng of rngs) {
    const used = new Set(['w0', 'w1', 'w2'])
    const { board, target, others } = missingRound(known, s.inPlay, 4, used, rng)
    expect(board).toHaveLength(4)
    expect(target.word.id).toBe('w3')
    expect(board).toContain(target)
    expect(ids(others).sort()).toEqual(['new0', 'new1'])
  }
})

test('the two forms of a verb never compete, and neither do words that are spelled alike', () => {
  const he = word('he', { form: 'm', verb: 'sleep', label: 'ישן' })
  const she = word('she', { form: 'f', verb: 'sleep', label: 'ישנה' })
  const s = snapshot({ words: [he, she, word('x')] }, child({}, { verbForms: 'both' }))
  for (const rng of rngs) {
    expect(ids(pickDistractors(s.info.get('he')!, s.inPlay, 2, rng))).toEqual(['x'])
    // As wrong cards they would compete with each other.
    expect(pickDistractors(s.info.get('x')!, s.inPlay, 2, rng)).toHaveLength(1)
  }
  const more = snapshot({ words: [he, she, ...wordsOf(names(4))] }, child({}, { verbForms: 'both' }))
  for (const rng of rngs) {
    const { board, others } = missingRound(more.inPlay, more.inPlay, 4, new Set(), rng)
    expect(ids(board).includes('he') && ids(board).includes('she')).toBe(false)
    expect(others).toHaveLength(2)
  }
})

describe('Puzzle', () => {
  test('the tray never starts in order', () => {
    for (const rng of rngs) expect(trayOrder(4, rng)).not.toEqual([0, 1, 2, 3])
  })

  test('pieces that look the same can take each other\'s place', () => {
    const side = 3 * PIECE_DOTS
    const dots = new Array(side * side * 4).fill(250)
    const paint = (piece: number, x: number, y: number, value: number) => {
      const row = Math.floor(piece / 3) * PIECE_DOTS + y
      dots[(row * side + (piece % 3) * PIECE_DOTS + x) * 4] = value
    }
    expect(pieceLooks(dots, 3)).toEqual(Array(9).fill(0))
    paint(1, 0, 0, 20)
    paint(4, 10, 10, 20)
    paint(5, 10, 10, 20)
    paint(7, PIECE_DOTS - 1, PIECE_DOTS - 1, 20)
    // Too little for the eye.
    paint(8, 3, 3, 246)
    expect(pieceLooks(dots, 3)).toEqual([0, 1, 0, 0, 4, 4, 0, 7, 0])
  })

  test('shows a word practiced today that the last puzzles did not show', () => {
    const s = snapshot({
      words: wordsOf(['shown', 'today', 'idle']),
      trials: [trial('shown'), trial('shown', { game: 'puzzle', kind: 'activity' }), trial('today')],
    })
    expect(pickPuzzleWord(s, seeded()).word.id).toBe('today')
  })
})

describe('pictures that are on the screen together', () => {
  test('are never two forms of one verb, and come from the words not used yet', () => {
    const s = snapshot({
      words: [word('he', { verb: 'sleep' }), word('she', { verb: 'sleep' }), ...wordsOf(names(6))],
    })
    for (const rng of rngs) {
      const board = ids(pickBoard(s, 8, rng))
      expect(board).toHaveLength(7)
      expect(board.filter((id) => id === 'he' || id === 'she')).toHaveLength(1)
      const next = ids(pickBoard(s, 4, rng, new Set(['w0', 'w1', 'w2', 'he', 'she'])))
      expect(next).toHaveLength(4)
      expect(next).toEqual(expect.arrayContaining(['w3', 'w4', 'w5']))
    }
  })

  test('are as many in any order, also when one word links two others', () => {
    const words = [
      word('he', { label: 'ישן', verb: 'sleep' }),
      word('she', { label: 'ישנה', verb: 'sleep' }),
      word('photo', { label: 'ישנה' }),
      word('nameless', { label: '', audioClipId: 'a' }),
      word('x'),
    ]
    const s = snapshot({ words })
    expect(apart(s.inPlay)).toHaveLength(3)
    for (const rng of rngs) expect(pickBoard(s, 8, rng)).toHaveLength(3)
  })

  test('in the dark, three are left to look among when the last word is said', () => {
    const wall = (n: number, asked = new Set<string>()) => darkWall(snapshot({ words: wordsOf(names(n)) }), asked, seeded())
    expect(wall(9)).toMatchObject({ words: { length: 6 }, ask: 4 })
    expect(wall(5)).toMatchObject({ words: { length: 5 }, ask: 3 })
    // Words that were not asked come first, so they are the ones to look for.
    expect(ids(wall(9, new Set(names(5))).words.slice(0, 4)).sort()).toEqual(['w5', 'w6', 'w7', 'w8'])
  })

  test('a bubble that has only just come up is not the next word', () => {
    const s = snapshot({ words: [word('he', { verb: 'sleep' }), word('she', { verb: 'sleep' }), ...wordsOf(names(3))] })
    const [he, she, a, b, c] = ['he', 'she', 'w0', 'w1', 'w2'].map((id) => s.info.get(id)!)
    for (const rng of rngs) {
      expect(nextTarget([a, b, c], a, new Set(['w1']), rng)).toBe(c)
      expect(nextTarget([a, b], a, new Set(['w1']), rng)).toBe(b)
      expect(nextBubble(s, [he, a, b], new Set(), rng)).toBe(c)
      // Everything else is in the air, or too close to what is.
      expect([a, b]).toContain(nextBubble(s, [she, c], new Set(['w0', 'w1']), rng))
    }
  })
})

describe('the baskets', () => {
  const words = [
    ...wordsOf(names(5, 'food'), { kind: 'food' }),
    ...wordsOf(names(3, 'clothes'), { kind: 'clothes' }),
    ...wordsOf(names(4, 'dishes'), { kind: 'dishes' }),
    ...wordsOf(names(2, 'toys'), { kind: 'toys' }),
    // Not a thing any more, so its kind doesn't count.
    word('eat', { category: 'verb', kind: 'food' }),
  ]

  test('hold as many cards each, and never two kinds that share things', () => {
    const s = snapshot({ words })
    expect(basketPairs(s.inPlay)).toHaveLength(2)
    for (const rng of rngs) {
      const { kinds, cards } = sortRun(s, rng)
      expect(kinds).toContain('clothes')
      expect(cards).toHaveLength(6)
      expect(new Set(cards.map((c) => c.word)).size).toBe(6)
      for (const kind of kinds) expect(cards.filter((c) => c.kind === kind)).toHaveLength(3)
      for (const c of cards) expect(c.word.word).toMatchObject({ kind: c.kind, category: 'noun' })
    }
  })

  test('are other ones than last time', () => {
    const last = trial('food0', { game: 'sort', kind: 'judgment', sort: { kinds: ['clothes', 'food'], chosen: 'food' } })
    const s = snapshot({ words, trials: [last] })
    for (const rng of rngs) expect(sortRun(s, rng).kinds).toContain('dishes')
  })
})
