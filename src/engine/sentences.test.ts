import { describe, expect, test } from 'vitest'
import { LIBRARY, libraryCard } from '../library/library'
import { nextTarget } from './bubbles'
import { pickDistractors } from './cards'
import { apart, sameLabel, tooClose, whoIn, withoutWho } from './label'
import { darkWall } from './light'
import { differsIn, distance, inPicture, isAlone, wrongAbout } from './shown'
import { child, ids, seeded, snapshot, trial, word, type TestWord } from './testData'
import { trueFalseTrials } from './trueFalse'

/** Cards of the library, and how they stand next to each other. */

const drawn = (id: string, over: Partial<TestWord> = {}): TestWord => {
  const { label, category, verb, form, kind } = libraryCard(id)!
  return word(id, { label, category, verb, form, kind, ...over })
}
const both = child({}, { verbForms: 'both' })
const of = (list: string[], over: Partial<TestWord> = {}) => snapshot({ words: list.map((id) => drawn(id, over)) }, both)
const about = (card: string, said: string) => {
  const s = of([card, said])
  return wrongAbout(s.info.get(card)!, s.info.get(said)!)
}
const linked = (a: string, b: string) => {
  const s = of([a, b])
  return inPicture(s.info.get(a)!, s.info.get(b)!)
}
const rngs = Array.from({ length: 20 }, (_, i) => seeded(i * 977 + 3))

const EATS = ['s_boy_eats_apple', 's_boy_eats_banana', 's_girl_eats_apple', 's_girl_eats_banana', 's_boy_eats_icecream', 's_girl_eats_sandwich']

describe('two sentences', () => {
  test('differ in the parts that are not the same', () => {
    const [a, b, c] = [drawn('s_boy_eats_apple'), drawn('s_girl_eats_apple'), drawn('s_girl_eats_banana')]
    expect([distance(a, b), distance(a, c), distance(b, c)]).toEqual([1, 2, 1])
    expect(differsIn(a, b)).toEqual(['boy'])
    expect(differsIn(b, c)).toEqual(['apple'])
  })

  test('of the family are told apart by their words', () => {
    const own = (label: string) => word(label, { label, category: 'sentence' })
    expect(distance(own('אבא אוכל תפוח'), own('סבתא אוכלת תפוח'))).toBe(2)
    expect(distance(own('אבא אוכל תפוח'), own('אבא אוכל בננה.'))).toBe(1)
    const s = snapshot({ words: [own('אבא אוכל'), own('אבא אוכל תפוח'), own('אבא ישן')] })
    const [eats, apple, sleeps] = s.inPlay
    // "Dad eats" is right about dad who eats an apple.
    expect(wrongAbout(apple, eats)).toBeNull()
    expect(inPicture(eats, sleeps)).toBe(false)
    expect(wrongAbout(eats, sleeps)).toBe(0)
  })
})

describe('the pictures next to a sentence', () => {
  const beside = (target: string, list: string[], count: number, right: boolean) => {
    const words = list.map((id) => drawn(id))
    const s = snapshot({ words, trials: right ? [trial(target)] : [] }, both)
    return rngs.map((rng) => pickDistractors(s.info.get(target)!, s.inPlay, count, rng))
  }

  test('once it was right, they differ in one part each, and not in the same one', () => {
    for (const wrong of beside('s_boy_eats_apple', [...EATS, 'dog', 'apple'], 2, true)) {
      const target = drawn('s_boy_eats_apple')
      expect(wrong.map((w) => distance(target, w.word))).toEqual([1, 1])
      expect(new Set(wrong.map((w) => differsIn(target, w.word).join()))).toEqual(new Set(['boy', 'apple']))
    }
  })

  test('before that they are as different as they get', () => {
    for (const wrong of beside('s_boy_eats_apple', [...EATS, 's_red_car'], 2, false)) {
      expect(ids(wrong)[0]).toBe('s_red_car')
      expect(distance(drawn('s_boy_eats_apple'), wrong[1].word)).toBe(2)
    }
  })

  test('are words only when there are no more sentences, and never the apple itself as long as there is something else', () => {
    for (const wrong of beside('s_boy_eats_apple', ['s_boy_eats_apple', 's_girl_eats_banana', 'dog', 'car', 'apple'], 3, true)) {
      expect(ids(wrong)[0]).toBe('s_girl_eats_banana')
      expect(ids(wrong).slice(1).sort()).toEqual(['car', 'dog'])
    }
  })
})

describe('what is right about a picture', () => {
  test('everything that is in a sentence is in its picture', () => {
    for (const id of ['apple', 'boy', 'eat', 'table']) expect(linked('s_boy_eats_apple', id), id).toBe(true)
    for (const id of ['banana', 'girl', 'drink']) expect(linked('s_boy_eats_apple', id), id).toBe(false)
    // The same drawing, once as a word and once as a sentence.
    expect(about('ride', 's_ride')).toBeNull()
    // The balloon in the hand is red.
    expect(about('s_boy_holds_balloon', 's_red_balloon')).toBeNull()
    expect(about('s_boy_holds_balloon', 's_blue_balloon')).not.toBeNull()
  })

  test('words of the library that only sound alike are not the same', () => {
    for (const [a, b] of [['train', 'ride'], ['pot', 'boat'], ['cake', 'cookie'], ['apple', 'potato'], ['day', 'sea'], ['boy', 'girl']]) expect(linked(a, b), `${a} ${b}`).toBe(false)
    for (const [a, b] of [['opening', 'open'], ['leg', 'foot'], ['teddy', 'bear'], ['night', 'moon']]) expect(linked(a, b), `${a} ${b}`).toBe(true)
  })

  test('a color may be right about any picture, and only about another color it is surely wrong', () => {
    expect(about('apple', 'red')).toBeNull()
    expect(about('dog', 'green')).toBeNull()
    expect(about('blue', 'red')).toBe(0)
    expect(about('s_blue_car', 'red')).not.toBeNull()
    expect(about('s_red_car', 'red')).toBeNull()
  })

  test('one feeling is wrong about another, unless the picture can look like both', () => {
    expect(about('happy', 'sad')).toBe(0)
    expect(about('angry', 'happy')).toBe(0)
    expect(about('sick', 'sad')).toBeNull()
    expect(about('happy', 'happy_f')).toBeNull()
    // Somebody who runs may be happy too.
    expect(about('run', 'happy')).toBe(1)
  })

  test('a person in a picture is somebody, somewhere', () => {
    expect(about('run', 'boy')).toBe(1)
    expect(about('run', 'girl')).toBeNull()
    expect(about('climb', 'forest')).toBe(1)
    expect(about('kitchen', 'bedroom')).toBe(0)
    expect(about('grandma', 'grandpa')).toBe(0)
    expect(about('teddy', 'eye')).toBeNull()
  })
})

test('a wrong sentence in True or False is almost right', () => {
  const s = of(EATS, { knownSince: 1 })
  for (const rng of rngs) {
    const wrong = trueFalseTrials(s.inPlay, 8, rng).filter((t) => !t.expected)
    expect(wrong.length).toBe(4)
    for (const t of wrong) expect(distance(t.card.word, t.spoken.word)).toBe(1)
  }
})

describe('"a boy sleeps" is not found by "a boy" alone', () => {
  const who = (id: string) => (libraryCard(id)!.form ?? 'nobody')
  const things = ['cup', 'key', 'car', 'tree']
  const mix = [...things, 'run_m', 'jump', 'cry_m', 'run', 'jump_f', 'cry']

  test('other boys stand next to him first', () => {
    for (const known of [{}, { knownSince: 1 }]) {
      const s = snapshot({ words: [drawn('stand', known), ...mix.map((id) => drawn(id, { knownSince: 1 }))] }, both)
      for (const rng of rngs) {
        expect(pickDistractors(s.info.get('stand')!, s.inPlay, 3, rng).map((w) => who(w.word.id))).toEqual(['m', 'm', 'm'])
        expect(pickDistractors(s.info.get('stand')!, s.inPlay, 1, rng).map((w) => who(w.word.id))).toEqual(['m'])
      }
    }
    // With nobody like him in play there are still pictures enough.
    const alone = of(['stand', ...things, 'run'])
    for (const rng of rngs) expect(pickDistractors(alone.info.get('stand')!, alone.inPlay, 3, rng)).toHaveLength(3)
  })

  test('a new word may stand next to him too, and one place is left for a boy', () => {
    const s = snapshot({ words: [drawn('stand'), drawn('cup'), drawn('run_m', { knownSince: 1 }), drawn('key', { knownSince: 1 })] }, both)
    for (const rng of rngs) {
      expect(ids(pickDistractors(s.info.get('stand')!, s.inPlay, 2, rng))).toEqual(['cup', 'run_m'])
      expect(ids(pickDistractors(s.info.get('stand')!, s.inPlay, 1, rng))).toEqual(['run_m'])
    }
  })

  test('a feeling needs company too, and a thing does not', () => {
    const s = of(['angry', 'run_m', 'big', 'full', 'cup'], { knownSince: 1 })
    for (const rng of rngs) expect(ids(pickDistractors(s.info.get('angry')!, s.inPlay, 1, rng))).toEqual(['run_m'])
    expect(isAlone(s.info.get('cup')!, [])).toBe(false)
    expect(isAlone(s.info.get('angry')!, [s.info.get('big')!, s.info.get('cup')!])).toBe(true)
  })

  test('on a dark wall, and among bubbles', () => {
    const s = of([...things, 'hat', 'dog', 'stand', 'run_m'], { knownSince: 1 })
    for (const rng of rngs) {
      const { words, ask } = darkWall(s, new Set(['run_m', ...things.slice(0, 2)]), rng)
      expect(new Set(words).size).toBe(6)
      for (const w of words.slice(0, ask)) expect(isAlone(w, words), w.word.id).toBe(false)
      const air = ['cup', 'key', 'stand'].map((id) => s.info.get(id)!)
      expect(nextTarget(air, undefined, new Set(), rng).word.id).not.toBe('stand')
      // When all the others were asked, he is asked after all.
      expect(nextTarget(air, undefined, new Set(['cup', 'key']), rng).word.id).toBe('stand')
    }
  })

  test('a wrong "a boy sleeps" is said about a boy, as long as there are enough of them', () => {
    const s = of(['stand', 'run_m', 'cry_m', 'jump', 'cup', 'key', 'car'], { knownSince: 1 })
    const wrong = rngs.flatMap((rng) => trueFalseTrials(s.inPlay, 8, rng)).filter((t) => !t.expected)
    const easy = wrong.filter((t) => t.spoken.word.verb && !t.card.word.verb)
    expect(easy.length).toBeLessThan(wrong.length / 8)
  })

  test('the word by itself is still the same word', () => {
    expect([whoIn('ילד ישן'), whoIn('ילדה ישנה'), whoIn('ילד'), whoIn('הילד ישן'), whoIn('ישן')]).toEqual(['m', 'f', undefined, undefined, undefined])
    expect([withoutWho('ילדה רוכבת על אופניים'), withoutWho('ילד'), withoutWho('כלב')]).toEqual(['רוכבת על אופניים', 'ילד', 'כלב'])
    const s = snapshot({ words: [drawn('sleep'), word('photo', { label: 'ישן' }), word('ride', { label: 'רוכב' }), drawn('bicycle')] }, both)
    const [sleep, photo, rides, bicycle] = ['sleep', 'photo', 'ride', 'bicycle'].map((id) => s.info.get(id)!)
    expect(tooClose(sleep.word, photo.word)).toBe(true)
    expect(apart([sleep, photo])).toHaveLength(1)
    // What the library knows about "rides" holds for the old name too: there is a bicycle.
    expect(inPicture(rides, bicycle)).toBe(true)
    // "A boy" and "a girl" who drink are two words, and two sentences about them are two sentences.
    expect(sameLabel({ label: 'הילד בונה מגדל' }, { label: 'הילדה בונה מגדל' })).toBe(false)
  })
})

test('feelings come in the form that is practiced, like verbs', () => {
  const words = ['happy', 'happy_f', 'big', 'run_m', 'run'].map((id) => drawn(id))
  const inPlay = (verbForms: 'm' | 'f' | 'both') => ids(snapshot({ words }, child({}, { verbForms })).inPlay).sort()
  expect(inPlay('m')).toEqual(['big', 'happy', 'run_m'])
  expect(inPlay('f')).toEqual(['big', 'happy_f', 'run'])
  expect(inPlay('both')).toHaveLength(5)
})

test('no two cards of the library are spelled alike, except for the two forms of a verb', () => {
  const seen = new Map<string, string>()
  for (const c of LIBRARY) {
    const before = seen.get(c.label)
    if (before) expect(c.verb, c.id).toBe(before)
    seen.set(c.label, c.verb ?? c.id)
  }
})
