import { describe, expect, test } from 'vitest'
import type { Start, StartAnswers, StartCheck, StartPlan } from '../db/types'
import { SCENES } from '../library/scenes'
import { STORIES } from '../library/stories'
import { distance, inPicture, isSentence } from './shown'
import {
  answered,
  checkOf,
  daysPlayed,
  fewAtOnce,
  findings,
  goalOf,
  inScene,
  lessonOf,
  picturesFor,
  propose,
  questionsLeft,
  sceneSentences,
  sceneWords,
  shownBy,
  signsFor,
  startCheck,
  startOf,
  stateOf,
  storyFor,
  stuck,
  wordBook,
  wordsToCheck,
  wordsToFind,
  type StartWord,
} from './start'
import { DAY, NOW, seeded, session, snapshot, storySet, storyWords, trial, trials, word, type TestWord } from './testData'

const book = (words: TestWord[] = [], over = {}) => wordBook(snapshot({ words, ...over }))
const answers = (over: Partial<StartAnswers> = {}): StartAnswers => ({ ...startOf({}).answers, age: 4, hears: 'yes', longest: 1, scenes: ['meal'], ...over })
const start = (over: Partial<StartAnswers> = {}, rest: Partial<Start> = {}): Start => ({ answers: answers(over), checks: [], ...rest })
const keys = (words: StartWord[]) => words.map((w) => w.key)
const plan = (over: Partial<StartPlan> = {}): StartPlan => ({ setId: 's', goal: 'say', scenes: ['meal'], fresh: [], recall: [], known: [], madeAt: NOW, ...over })
const check = (fresh: string[], learned: string[], over: Partial<StartCheck> = {}): StartCheck => ({ ts: NOW, days: 8, fresh, said: [], learned, forgot: [], ...over })

describe('scenes', () => {
  test('every word of a scene is a drawing, and a scene has verbs, things and opposites', () => {
    for (const { id, words, choices, longer } of SCENES) {
      const cards = sceneWords([id], book(), 'm')
      expect(cards.map(inScene), id).toEqual(words)
      const count = (c: string) => cards.filter((w) => w.card!.category === c).length
      expect(count('verb'), id).toBeGreaterThanOrEqual(4)
      expect(count('noun'), id).toBeGreaterThanOrEqual(4)
      for (const w of cards) if (w.card!.opposite) expect(keys(cards), id).toContain(w.card!.opposite)
      for (const [a, b] of choices) expect(words, id).toEqual(expect.arrayContaining([a, b]))
      for (const [a] of longer) expect(words, id).toContain(a)
    }
  })

  test('verbs come in the form that is practiced, and in one form if both are', () => {
    const verbs = (forms: 'm' | 'f' | 'both') => sceneWords(['meal'], book(), forms).filter((w) => w.card!.category === 'verb')
    expect(verbs('f').every((w) => w.card!.form === 'f')).toBe(true)
    expect(verbs('both').every((w) => w.card!.form === 'm')).toBe(true)
  })

  test('every sentence and every story of a scene is there, and the first sentences differ in one part only', () => {
    for (const { id, sentences, stories } of SCENES) {
      const first = sceneSentences([id], book())
      expect(keys(first), id).toEqual(sentences)
      for (const story of stories) expect(STORIES.map((s) => s.id), id).toContain(story)
      expect(distance(first[0].info.word, first[1].info.word), id).toBe(1)
    }
    // Of two scenes, both come before either of them goes on.
    const both = keys(sceneSentences(['meal', 'street'], book()))
    expect(both.slice(0, 8)).toEqual([...SCENES.find((s) => s.id === 'meal')!.sentences.slice(0, 4), ...SCENES.find((s) => s.id === 'street')!.sentences.slice(0, 4)])
  })

  test('the own cards are a scene too, and a photo named like a drawing is the same word', () => {
    const photo = (id: string) => ({ id: `p-${id}`, wordId: id, source: 'photo' as const, blobId: 'b', role: 'practice' as const, createdAt: 0 })
    const own = book([word('w1', { label: 'תפוח' }), word('w2', { label: 'סבתא רחל' }), word('w3', { label: '' })], { images: [photo('w1'), photo('w2'), photo('w3')] })
    expect(keys(sceneWords(['own'], own, 'm'))).toEqual(['apple', 'w2'])
    expect(own.get('apple')!.info.word.id).toBe('w1')
  })
})

describe('the goal and the signs', () => {
  test('the goal follows the longest sentence, unless requests are not understood', () => {
    expect([0, 1, 2, 3, 4].map((longest) => goalOf(answers({ longest: longest as 0 })))).toEqual(['say', 'say', 'join', 'join', 'tell'])
    expect(goalOf(answers({ hears: 'no', longest: 4 }))).toBe('understand')
  })

  test('how short a sentence is a sign depends on the age', () => {
    const short = (age: 2 | 3 | 4 | 5, longest: 0 | 1 | 2 | 3 | 4) => findings(answers({ age, longest })).short
    expect([short(2, 0), short(2, 1)]).toEqual([true, false])
    expect([short(3, 2), short(3, 3)]).toEqual([true, false])
    expect([short(4, 3), short(4, 4)]).toEqual([true, false])
    expect([short(5, 3), short(5, 4)]).toEqual([true, false])
  })

  test('one sign or a worry is enough, and a sign of another age does not count', () => {
    const fine = { age: 4, longest: 4 } as const
    expect(findings(answers(fine)).any).toBe(false)
    expect(findings(answers({ ...fine, signs: ['worry'] })).any).toBe(true)
    expect(findings(answers({ ...fine, signs: ['story'] })).any).toBe(false)
    expect(findings(answers({ ...fine, hears: 'no' })).requests).toBe(true)
    for (const age of [2, 3, 4, 5] as const) expect(signsFor(age)).toEqual(expect.arrayContaining(['lost', 'noReply', 'noContact', 'worry']))
  })

  test('a child who is already in treatment is not sent anywhere', () => {
    expect(findings(answers({ therapist: true, signs: ['lost'], longest: 0 })).any).toBe(false)
  })
})

describe('what is known about a word', () => {
  test('the check counts more than a mark, and a mark more than old games', () => {
    const b = book([word('apple'), word('egg', { knownSince: 1 })])
    const state = (key: string, over: Partial<StartAnswers> = {}) => stateOf(b.get(key)!, answers(over))
    expect(state('apple')).toBe('new')
    expect(state('egg')).toBe('understood')
    expect(state('egg', { marks: { egg: 'unsure' } })).toBe('new')
    expect(state('apple', { marks: { apple: 'understood' } })).toBe('understood')
    expect(state('apple', { marks: { apple: 'understood' }, showed: { apple: false } })).toBe('new')
    expect(state('apple', { marks: { apple: 'said' }, showed: { apple: false } })).toBe('said')
  })
})

describe('the plan', () => {
  test('a word that is there twice, as a drawing and as a photo, comes once', () => {
    const photo = { id: 'p', wordId: 'w1', source: 'photo' as const, blobId: 'b', role: 'practice' as const, createdAt: 0 }
    const drawn = { id: 'd', wordId: 'apple', source: 'library' as const, libraryId: 'apple', role: 'practice' as const, createdAt: 0 }
    const b = book([word('w1', { label: 'תפוח' }), word('apple', { label: 'תפוח', knownSince: 1 })], { images: [photo, drawn] })
    const { fresh, known } = propose(start({ scenes: ['own'] }), b, 'm')
    expect([...fresh, ...known].filter((w) => w.info.word.label === 'תפוח').length).toBe(1)
  })

  const all = SCENES.map((s) => s.id)
  const goals: Partial<StartAnswers>[] = [{ hears: 'no' }, { longest: 0 }, { longest: 1 }, { longest: 2 }, { longest: 4 }]

  test('every scene and every pair of scenes gives a plan that makes sense', () => {
    const b = book()
    for (const over of goals) {
      for (const scenes of [...all.map((x) => [x]), ...all.flatMap((x, i) => all.slice(i + 1).map((y) => [x, y]))]) {
        const s = start({ ...over, scenes, marks: { apple: 'said', dog: 'said', ball: 'said', bed: 'said', car: 'said', shoe: 'understood', drink: 'understood', run_m: 'understood' } })
        const { fresh, known } = propose(s, b, 'm')
        const few = fewAtOnce(s)
        const name = `${scenes} ${JSON.stringify(over)}`
        // One opposite alone is no pair, so a place may stay empty.
        expect(fresh.length, name).toBeGreaterThanOrEqual(few ? 5 : 7)
        expect(fresh.length, name).toBeLessThanOrEqual(few ? 5 : 8)
        expect(known.length, name).toBe(few ? 3 : 4)
        expect(new Set(keys([...fresh, ...known])).size, name).toBe(fresh.length + known.length)
        if (!few) expect(fresh.filter((w) => w.card!.category === 'verb').length, name).toBeGreaterThanOrEqual(3)
        for (const w of fresh) if (w.card!.opposite) expect(keys(fresh), name).toContain(w.card!.opposite)
        for (const w of fresh) expect(stateOf(w, s.answers), name).not.toBe('said')
      }
    }
  })

  test('whoever puts words together gets sentences, and whoever learns to tell gets feelings', () => {
    const joins = propose(start({ longest: 3 }), book(), 'm')
    expect(joins.fresh.filter((w) => isSentence(w.info.word)).map((w) => w.key)).toEqual(['s_boy_eats_apple', 's_boy_eats_banana', 's_girl_eats_apple', 's_girl_eats_banana'])
    const others = [start({ longest: 1 }), start({ longest: 4, scenes: ['play'] }), start({ longest: 3, hears: 'no' })].map((s) => propose(s, book(), 'm'))
    for (const { fresh, known } of others) expect([...fresh, ...known].some((w) => isSentence(w.info.word))).toBe(false)
    expect(keys(others[1].fresh)).toEqual(expect.arrayContaining(['happy', 'angry']))
    // One that was learned makes room for the next one.
    const fresh = keys(joins.fresh)
    const next = propose(start({ longest: 3, showed: { s_boy_eats_apple: true } }, { plan: plan({ fresh }), checks: [check(fresh, ['s_boy_eats_apple', 'eat_m', 'drink', 'cook'])] }), book(), 'm')
    expect(keys(next.fresh)).toContain('s_boy_eats_icecream')
    expect(keys(next.fresh)).not.toContain('s_boy_eats_apple')
  })

  test('a photo with a sentence is part of a plan too', () => {
    const photo = (id: string) => ({ id: `p-${id}`, wordId: id, source: 'photo' as const, blobId: 'b', role: 'practice' as const, createdAt: 0 })
    const own = ['אבא אוכל תפוח', 'סבא ישן', 'הולכים לים'].map((label, i) => word(`w${i}`, { label, category: 'sentence' }))
    const b = book(own, { images: own.map((w) => photo(w.id)) })
    for (const longest of [1, 3] as const) expect(keys(propose(start({ longest, scenes: ['own'] }), b, 'm').fresh), `${longest}`).toEqual(['w0', 'w1', 'w2'])
  })

  test('a photo keeps its place in a plan when the library gets a drawing with its name', () => {
    const photo = { id: 'p', wordId: 'w1', source: 'photo' as const, blobId: 'b', role: 'practice' as const, createdAt: 0 }
    const b = book([word('w1', { label: 'סבתא' })], { images: [photo] })
    const { fresh } = wordsToFind({ plan: plan({ fresh: ['w1'] }), checks: [] }, b)
    expect(keys(fresh)).toEqual(['grandma'])
  })

  test('the story of a plan happens in its scene, and changes once it was told alone twice', () => {
    const ids = ['icecream', 'fell', 'cat']
    const told = (id: string, how: 'alone' | 'together') => ({ ...session('story'), story: { setId: `story-${id}`, told: how } })
    const stories = (sessions: ReturnType<typeof told>[]) => snapshot({ words: ids.flatMap((id) => storyWords(id)), sets: ids.map((id) => storySet(id)), sessions }).stories
    expect(storyFor(['meal'], stories([]))?.story).toBe('icecream')
    expect(storyFor(['meal'], stories([told('icecream', 'alone'), told('icecream', 'together')]))?.story).toBe('icecream')
    expect(storyFor(['meal'], stories([told('icecream', 'alone'), told('icecream', 'alone')]))?.story).toBe('fell')
    expect(storyFor(['animals'], stories([]))?.story).toBe('cat')
    expect(storyFor(['meal'], [])).toBeUndefined()
  })

  test('a word that the parent takes out is replaced, and its opposite goes with it', () => {
    const s = start()
    const first = propose(s, book(), 'm')
    expect(keys(first.fresh)).toEqual(expect.arrayContaining(['full', 'empty']))
    const second = propose(s, book(), 'm', ['full', 'eat_m'])
    expect(keys(second.fresh)).not.toContain('full')
    expect(keys(second.fresh)).not.toContain('eat_m')
    expect(second.fresh.length).toBe(8)
  })

  test('the next plan keeps what was not learned, and what was learned comes back as known', () => {
    const fresh = ['eat_m', 'drink', 'sit_m', 'bread', 'egg', 'cheese', 'cup', 'plate']
    const learned = ['eat_m', 'drink', 'bread', 'egg']
    const s = start({ showed: { eat_m: true, drink: true, bread: true, egg: true, cup: false } }, { plan: plan({ fresh }), checks: [check(fresh, learned)] })
    const next = propose(s, book(), 'm')
    expect(keys(next.fresh)).toEqual(expect.arrayContaining(['sit_m', 'cheese', 'cup', 'plate']))
    for (const k of learned) expect(keys(next.fresh)).not.toContain(k)
    expect(keys(next.known)).toEqual(learned)
  })

  test('after almost nothing was learned there are five words, all from the last plan', () => {
    const fresh = ['eat_m', 'drink', 'sit_m', 'bread', 'egg', 'cheese', 'cup', 'plate']
    const s = start({}, { plan: plan({ fresh }), checks: [check(fresh, ['egg'])] })
    const next = propose(s, book(), 'm')
    expect(next.fresh.length).toBe(5)
    for (const k of keys(next.fresh)) expect(fresh).toContain(k)
  })
})

describe('the check', () => {
  test('at most ten words, without those that are said, and every word of the plan is among them', () => {
    const s = start({ marks: { apple: 'said' } })
    const words = keys(wordsToCheck(s, book(), 'm'))
    expect(words.length).toBe(10)
    expect(words).not.toContain('apple')
    expect(words).toEqual(expect.arrayContaining(keys(propose(s, book(), 'm').fresh)))
  })

  test('a word is known after two right answers, and a wrong one is not asked again', () => {
    const rng = seeded(3)
    const words = ['a', 'b', 'c'].map((k) => ({ key: k })) as StartWord[]
    let c = startCheck(words, rng)
    expect(questionsLeft(c)).toBe(6)
    const wrong = c.queue[1]
    for (let i = 0; i < 3; i++) c = answered(c, c.queue[0] !== wrong, rng)
    expect(c.second).toBe(true)
    expect(c.queue).not.toContain(wrong)
    expect(c.queue.length).toBe(2)
    // Stopped here, only the wrong one is decided.
    expect(shownBy(c)).toEqual({ [wrong]: false })
    const missed = c.queue[1]
    c = answered(c, true, rng)
    c = answered(c, false, rng)
    expect(questionsLeft(c)).toBe(0)
    expect(shownBy(c)).toEqual({ ...Object.fromEntries(['a', 'b', 'c'].map((k) => [k, true])), [wrong]: false, [missed]: false })
  })

  test('four pictures, the same kind of word if possible, and only one right answer', () => {
    const b = book()
    const rng = seeded(5)
    for (const { id } of SCENES) {
      const words = sceneWords([id], b, 'm')
      const places: number[] = []
      for (const target of words) {
        const cards = picturesFor(target, words, b, 'm', places, rng)
        expect(cards.length).toBe(4)
        expect(new Set(cards).size).toBe(4)
        expect(cards[places.at(-1)!]).toBe(target)
        for (const w of cards) if (w !== target) expect(inPicture(w.info, target.info), `${w.key} next to ${target.key}`).toBe(false)
      }
      expect(new Set(places).size).toBeGreaterThan(2)
    }
  })

  test('next to a sentence there are only sentences that are nearly the same', () => {
    const b = book()
    for (const key of ['s_boy_eats_apple', 's_girl_holds_gift', 's_red_car', 's_bear_in_box', 's_big_dog']) {
      const target = b.get(key)!
      const cards = picturesFor(target, [target], b, 'm', [], seeded(7))
      expect(cards.length).toBe(4)
      const others = cards.filter((w) => w !== target)
      expect(others.every((w) => isSentence(w.info.word)), key).toBe(true)
      expect(distance(others[0].info.word, target.info.word), key).toBe(1)
    }
    const word = picturesFor(b.get('apple')!, [b.get('apple')!], b, 'm', [], seeded(7))
    expect(word.some((w) => isSentence(w.info.word))).toBe(false)
  })

  test('the next check asks for the words that were new, and for old ones that were learned', () => {
    const p = plan({ fresh: ['cup', 'plate'], recall: ['plate'] })
    const checks = [check(['egg', 'bread'], ['egg', 'bread'], { ts: 1 }), check(['apple'], ['apple'], { ts: 2, forgot: ['bread'] })]
    const { fresh, earlier } = wordsToFind({ plan: p, checks }, book())
    expect(keys(fresh)).toEqual(['cup'])
    expect(keys(earlier)).toEqual(['egg', 'apple'])
  })

  test('a new word is learned when it is found, and one that was understood only when it is said', () => {
    const p = plan({ fresh: ['cup', 'plate', 'egg', 'bread'], recall: ['plate', 'egg'] })
    const c = checkOf(p, { cup: true, bread: false, apple: false, hat: true }, ['egg'], 8, NOW)
    expect(c.learned).toEqual(['cup', 'egg'])
    expect(c.forgot).toEqual(['apple'])
  })
})

describe('after some days', () => {
  test('what comes next depends on how much was learned', () => {
    const fresh = (n: number) => Array.from({ length: n }, (_, i) => `${i}`)
    const lessons = (n: number) => fresh(n + 1).map((_, k) => lessonOf({ fresh: fresh(n), learned: fresh(k) }))
    expect(lessons(8)).toEqual(['fewer', 'fewer', 'fewer', 'same', 'same', 'same', 'next', 'next', 'next'])
    expect(lessons(5)).toEqual(['fewer', 'fewer', 'same', 'same', 'next', 'next'])
  })

  test('twice in a row almost nothing is a reason to ask somebody', () => {
    const [bad, good] = [check(['a', 'b', 'c', 'd'], []), check(['a'], ['a'])]
    expect([stuck([bad]), stuck([bad, good]), stuck([good, bad]), stuck([bad, bad])]).toEqual([false, false, false, true])
  })

  test('only days on which the new words were played count, and only since the plan', () => {
    const p = plan({ fresh: ['cup'], known: ['egg'], madeAt: NOW })
    const played = [...trials('cup', '+', NOW - DAY), ...trials('cup', '++', NOW), ...trials('egg', '+', NOW + DAY), trial('cup', { ts: NOW + 2 * DAY })]
    const s = snapshot({ words: [word('cup'), word('egg')], trials: played })
    expect(daysPlayed(s, p, wordBook(s))).toBe(2)
  })
})
