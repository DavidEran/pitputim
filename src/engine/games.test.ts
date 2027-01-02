import { describe, expect, test } from 'vitest'
import { nextBubble, nextTarget } from './bubbles'
import { nextPosition, pickDistractors } from './cards'
import { OptionCount, firstRound, secondRound } from './find'
import { apart } from './label'
import { darkWall } from './light'
import { missingRound } from './missing'
import { pickBoard, pickWords } from './pick'
import { CORNER, cut, gridFor, homeSpot, keep, outline, PIECE_DOTS, pieceLooks, PIECES, pickPuzzleWord, scatter, table } from './puzzle'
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

test('a photo with the voice of another card never competes with it', () => {
  // "רקסי" is heard as "כלב".
  const s = snapshot({ words: [word('rexi', { label: 'רקסי', also: 'כלב' }), word('dog', { label: 'כלב' }), ...['a', 'b', 'c'].map((id) => word(id))] })
  const [rexi, dog] = [s.info.get('rexi')!, s.info.get('dog')!]
  expect(ids(apart([rexi, dog]))).toEqual(['rexi'])
  for (let i = 1; i <= 50; i++) {
    expect(ids(pickDistractors(rexi, s.inPlay, 3, seeded(i)))).not.toContain('dog')
    expect(ids(pickDistractors(dog, s.inPlay, 3, seeded(i)))).not.toContain('rexi')
    for (const t of trueFalseTrials(s.inPlay, 8, seeded(i))) if (!t.expected) expect(ids([t.card, t.spoken]).sort()).not.toEqual(['dog', 'rexi'])
  }
})

describe('a drawing that shows another word too', () => {
  // The ids of the library: a ball is in the picture of "kicks".
  const ball = word('ball', { label: 'כדור', knownSince: 1 })
  const kick = word('kick', { label: 'בועטת', category: 'verb', knownSince: 1 })
  const others = wordsOf(names(4), { knownSince: 1 })

  test('does not stand next to that word, or get its name, as long as there are others', () => {
    // It was picked for the ball again and again, because the ball is there.
    const trials = Array.from({ length: 3 }, () => trial('ball', { firstTryCorrect: false, chosenWordId: 'kick', ts: NOW - DAY }))
    for (const words of [[ball, kick, ...others], [word('ball', { label: 'כדור' }), word('kick', { label: 'בועטת' }), ...others]]) {
      const s = snapshot({ words, trials })
      for (const rng of rngs) {
        expect(ids(pickDistractors(s.info.get('ball')!, s.inPlay, 2, rng))).not.toContain('kick')
        expect(ids(pickDistractors(s.info.get('kick')!, s.inPlay, 2, rng))).not.toContain('ball')
        for (const t of trueFalseTrials(s.inPlay, 8, rng)) expect(ids([t.card, t.spoken]).sort()).not.toEqual(['ball', 'kick'])
        const board = pickBoard(s, 4, rng)
        expect(board).toHaveLength(4)
        expect(ids(board).filter((id) => id === 'ball' || id === 'kick').length).toBeLessThan(2)
        expect(ids([nextBubble(s, [s.info.get('ball')!, ...s.inPlay.filter((w) => w.word.id.startsWith('w')).slice(0, 2)], new Set(), rng)])).not.toContain('kick')
      }
    }
  })

  test('is used after all if there is nothing else', () => {
    const s = snapshot({ words: [ball, kick] })
    expect(ids(pickDistractors(s.info.get('ball')!, s.inPlay, 2, seeded()))).toEqual(['kick'])
    expect(pickBoard(s, 2, seeded())).toHaveLength(2)
    expect(trueFalseTrials(s.inPlay, 8, seeded()).some((t) => !t.expected)).toBe(true)
  })
})

describe('a photo of the family, about which only its name is known', () => {
  const photo = (id: string, label: string, over: Partial<TestWord> = {}) => word(id, { label, knownSince: 1, ...over })
  /** What is ever called wrong about the picture of `card`. */
  const wrongFor = (card: string, words: TestWord[], count = 8) => {
    const s = snapshot({ words })
    return new Set(rngs.flatMap((rng) => trueFalseTrials(s.inPlay, count, rng)).filter((t) => !t.expected && t.card.word.id === card).map((t) => t.spoken.word.label))
  }
  const coat = photo('coat', 'לובש מעיל')

  test('nothing that its name says is wrong about it, in any form', () => {
    const fits = ['מעיל', 'לובש', 'לובשת מעיל', 'מתלבש', 'לובש  מעיל'].map((label, i) => photo(`f${i}`, label))
    expect(wrongFor('coat', [coat, ...fits, photo('dog', 'כלב')])).toEqual(new Set(['כלב']))
    // On their own there is no "no", and not a wrong one.
    expect(wrongFor('coat', [coat, ...fits])).toEqual(new Set())
    // Another thing that somebody wears is a good question.
    expect(wrongFor('coat', [coat, photo('boots', 'לובש מגפיים')])).toEqual(new Set(['לובש מגפיים']))
  })

  test('words about what people wear, how they are and what may be there come only when there is nothing surer', () => {
    const unsure = [
      photo('scarf', 'צעיף'),
      photo('pants', 'מכנסיים'),
      photo('hand', 'יד'),
      photo('big', 'גדול', { category: 'adjective' }),
      photo('stand', 'עומד', { category: 'verb' }),
    ]
    expect(wrongFor('coat', [coat, ...unsure, photo('car', 'אוטו'), photo('cow', 'פרה')])).toEqual(new Set(['אוטו', 'פרה']))
    expect(wrongFor('coat', [coat, ...unsure]).size).toBeGreaterThan(1)
  })

  test('a photo with only a recording is never part of a "no": it may be the same word', () => {
    const silent = photo('silent', '', { audioClipId: 'clip' })
    expect(wrongFor('silent', [silent, photo('dog', 'כלב')])).toEqual(new Set())
    expect(wrongFor('dog', [silent, photo('dog', 'כלב')])).toEqual(new Set())
  })

  test('an adjective is wrong next to its opposite, and a wrong word does not come again and again', () => {
    const pair = [photo('hot', 'חם', { category: 'adjective', oppositeWordId: 'cold' }), photo('cold', 'קר', { category: 'adjective', oppositeWordId: 'hot' })]
    expect(wrongFor('hot', [...pair, photo('big', 'גדול', { category: 'adjective' })])).toEqual(new Set(['קר']))
    const s = snapshot({ words: ['תפוח', 'כלב', 'אוטו', 'כיסא', 'עץ'].map((label, i) => photo(`n${i}`, label)) })
    for (const rng of rngs) {
      const spoken = trueFalseTrials(s.inPlay, 8, rng).filter((t) => !t.expected).map((t) => t.spoken)
      expect(new Set(spoken).size).toBeGreaterThanOrEqual(3)
    }
  })

  test('and it does not stand next to such a word in the other games', () => {
    const s = snapshot({ words: [coat, photo('only', 'מעיל'), ...wordsOf(names(4), { knownSince: 1 })] })
    for (const rng of rngs) expect(ids(pickDistractors(s.info.get('only')!, s.inPlay, 2, rng))).not.toContain('coat')
  })
})

describe('Find', () => {
  const s = snapshot({ words: [...wordsOf(names(5)), ...wordsOf(names(5, 'k'), { knownSince: 1 })] })

  test('five words, and three more: first the missed one, then new ones', () => {
    for (const rng of rngs) {
      const round1 = firstRound(s, 8, rng)
      expect(round1).toHaveLength(5)
      const missed = round1[0].word.id
      const again = secondRound(s, round1, new Set([missed]), 3, rng)
      expect(new Set(ids(again)).size).toBe(3)
      expect(ids(again)).toContain(missed)
      again.forEach((w, i) => {
        const before = round1.indexOf(w)
        if (before >= 0) expect(round1.length - 1 - before + i).toBeGreaterThanOrEqual(2)
      })
    }
  })

  test('with nothing new and nothing missed, words that were not asked yet come next', () => {
    const known = snapshot({ words: wordsOf(names(10, 'k'), { knownSince: 1 }) })
    for (const rng of rngs) {
      const round1 = firstRound(known, 8, rng)
      const more = ids(secondRound(known, round1, new Set(), 3, rng))
      expect(new Set([...ids(round1), ...more]).size).toBe(8)
    }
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
  test('has nearly square pieces for every picture', () => {
    for (const aspect of [0.6, 0.75, 1, 1.1, 1.34, 1.7]) {
      for (const pieces of PIECES) {
        const { cols, rows } = gridFor(pieces, aspect)
        expect(cols * rows).toBeGreaterThanOrEqual(pieces)
        const shape = (aspect * rows) / cols
        expect(Math.max(shape, 1 / shape)).toBeLessThan(1.36)
      }
    }
    expect(gridFor(9, 1)).toEqual({ cols: 3, rows: 3 })
    expect(gridFor(16, 1.33)).toEqual({ cols: 5, rows: 4 })
  })

  test('a tab always meets its hole, and the picture has straight edges', () => {
    const grid = { cols: 4, rows: 3 }
    for (const rng of rngs) {
      const pieces = cut(grid, rng)
      pieces.forEach(([top, right, bottom, left], i) => {
        const [col, row] = [i % 4, Math.floor(i / 4)]
        expect([top === 0, right === 0, bottom === 0, left === 0]).toEqual([row === 0, col === 3, row === 2, col === 0])
        if (right) expect(pieces[i + 1][3]).toBe(-right)
        if (bottom) expect(pieces[i + 4][0]).toBe(-bottom)
      })
    }
  })

  test('two neighbors have the same line between them', () => {
    /** The points along one side, from the top or from the left. */
    const points = (path: string, side: number, dx: number, dy: number) => {
      const curves = path.slice(4, -1).split(/(?=[CL])/)
      const count = path.includes('L') ? 0 : 3
      const all = curves.slice(side * count, side * count + count).flatMap((c) => c.slice(1).split(' ').map(Number))
      const pairs = Array.from({ length: all.length / 2 }, (_, i) => [all[2 * i] + dx, all[2 * i + 1] + dy])
      return pairs
    }
    const round = (list: number[][]) => list.map((p) => p.map((n) => Math.round(n * 10) / 10))
    // The right side of one piece goes down, and the left side of the next one goes up.
    const down = round([[100, 0], ...points(outline(100, 80, [1, 1, 1, 1]), 1, 0, 0)])
    const up = round([[100, 80], ...points(outline(100, 80, [1, 1, 1, -1]), 3, 100, 0)])
    expect(up.reverse()).toEqual(down)
  })

  test('the pile lies on both sides of the board, on the screen and off the buttons', () => {
    for (const screen of [
      { w: 1180, h: 820 },
      { w: 1133, h: 744 },
    ]) {
      for (const aspect of [0.75, 1, 1.34]) {
        for (const pieces of PIECES) {
          const grid = gridFor(pieces, aspect)
          const t = table(screen, aspect, grid)
          expect(t.board.h).toBeLessThanOrEqual(screen.h - 50)
          const pile = scatter(t, grid.cols * grid.rows, seeded())
          expect(pile).toHaveLength(grid.cols * grid.rows)
          for (const spot of pile) {
            // Not a jump: nobody would see it as moved.
            const kept = keep(t, spot)
            expect(Math.hypot(kept.x - spot.x, kept.y - spot.y)).toBeLessThan(0.1 * t.piece.w)
            expect(spot.x < t.board.x || spot.x > t.board.x + t.board.w).toBe(true)
          }
        }
      }
    }
  })

  test('a piece that is let go stays there, but not off the screen or under the buttons', () => {
    const t = table({ w: 1133, h: 744 }, 1, gridFor(9, 1))
    expect(keep(t, { x: 560, y: 400 })).toEqual({ x: 560, y: 400 })
    const off = keep(t, { x: 2000, y: -50 })
    expect(off).toEqual({ x: 1133 - t.piece.w / 2, y: t.piece.h / 2 })
    expect(keep(t, { x: 40, y: 30 }).y).toBe(CORNER.h + t.piece.h / 2)
    expect(homeSpot(t, 4, { cols: 3, rows: 3 })).toEqual({ x: 1133 / 2, y: 744 / 2, turn: 0 })
  })

  test('pieces that look the same can take each other\'s place', () => {
    const side = 3 * PIECE_DOTS
    const dots = new Array(side * side * 4).fill(250)
    const paint = (piece: number, x: number, y: number, value: number) => {
      const row = Math.floor(piece / 3) * PIECE_DOTS + y
      dots[(row * side + (piece % 3) * PIECE_DOTS + x) * 4] = value
    }
    const grid = { cols: 3, rows: 3 }
    expect(pieceLooks(dots, grid)).toEqual(Array(9).fill(0))
    paint(1, 0, 0, 20)
    paint(4, 10, 10, 20)
    paint(5, 10, 10, 20)
    paint(7, PIECE_DOTS - 1, PIECE_DOTS - 1, 20)
    // Too little for the eye.
    paint(8, 3, 3, 246)
    expect(pieceLooks(dots, grid)).toEqual([0, 1, 0, 0, 4, 4, 0, 7, 0])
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
      const { kinds, cards } = sortRun(s, 8, rng)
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
    for (const rng of rngs) expect(sortRun(s, 8, rng).kinds).toContain('dishes')
  })
})
