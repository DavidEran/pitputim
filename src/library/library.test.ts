import { expect, test } from 'vitest'
import { baseOf, GROUPS, LIBRARY, libraryUrl, STORY_CARDS, TOPICS } from './library'
import { picturesOf, STORIES } from './stories'

const ALL = [...LIBRARY, ...STORY_CARDS]
const byId = new Map(ALL.map((c) => [c.id, c]))

test('every library card has a drawing, a label, and an opposite that points back', () => {
  expect(byId.size).toBe(ALL.length)
  for (const card of ALL) {
    expect(libraryUrl(card.id), card.id).toBeTruthy()
    expect(card.label.trim(), card.id).toBeTruthy()
    if (card.opposite) expect(byId.get(card.opposite)?.opposite).toBe(card.id)
    for (const id of card.shows ?? []) {
      expect(byId.has(id), `${card.id} shows ${id}`).toBe(true)
      expect(id, 'a card that shows itself').not.toBe(card.id)
    }
  }
})

test('the cards of earlier versions are still there: a stored card knows its drawing by this id', () => {
  const before =
    'sleep sleep_f drink drink_f sweep sweep_f eat_m eat sit_m sit stand stand_f walk walk_f run_m run jump jump_f climb_m climb throw throw_f draw_m draw read_m read build build_f cut_m cut dress dress_f shower shower_f brush_teeth_m brush_teeth laugh laugh_f cry_m cry opening opening_f closing closing_f push_m push pull pull_f pour_m pour catch catch_f kick_m kick fall fall_f hug_m hug ride ride_f comb comb_m wash_hands wash_hands_f dog cat bird fish cow apple banana bread egg cheese cup teaspoon plate shoe sock hat shirt pants bed chair table door house ball book car bus bicycle garbage spaceship tree flower hand leg eye ear nose mouth hair belly big small open closed full empty clean dirty wet dry long short high low hot cold heavy light fast slow'
  for (const id of before.split(' ')) expect(byId.has(id), id).toBe(true)
})

test('every thing has a kind, for the baskets', () => {
  for (const { id, category, kind } of ALL) expect(kind !== undefined, id).toBe(category === 'noun')
})

test('every verb and every feeling has both forms', () => {
  const pairs = LIBRARY.filter((c) => c.verb)
  expect(pairs.some((c) => c.category === 'adjective')).toBe(true)
  for (const { verb } of pairs) expect(pairs.filter((c) => c.verb === verb).map((c) => c.form).sort()).toEqual(['f', 'm'])
  for (const c of LIBRARY) if (c.category === 'verb') expect(c.verb, c.id).toBeTruthy()
})

test('every card is in a topic, and a topic has as many as is good for a start', () => {
  expect(new Set(TOPICS.flatMap((t) => t.words))).toEqual(new Set(LIBRARY.map(baseOf)))
  expect(new Set(TOPICS.map((t) => t.name)).size).toBe(TOPICS.length)
  for (const { name, words } of TOPICS) {
    expect(new Set(words).size, name).toBe(words.length)
    expect(words.length, name).toBeGreaterThanOrEqual(5)
    expect(words.length, name).toBeLessThanOrEqual(10)
  }
  expect(GROUPS.at(-1)!.topics.flatMap((t) => t.words).length).toBe(LIBRARY.filter((c) => c.category === 'sentence').length)
})

test('a sentence has parts of its own, and every sentence has one that differs from it in one part only', () => {
  const sentences = LIBRARY.filter((c) => c.category === 'sentence')
  const keys = sentences.map((c) => c.parts!.join(' '))
  expect(new Set(keys).size).toBe(keys.length)
  for (const { id, parts, picture } of sentences) {
    if (picture) continue
    const near = sentences.filter((o) => o.parts!.length === parts!.length && o.parts!.filter((p, i) => p !== parts![i]).length === 1)
    expect(near.length, id).toBeGreaterThan(0)
  }
})

test('every story has three pictures with a short sentence each, and a question for each', () => {
  expect(STORY_CARDS).toHaveLength(3 * STORIES.length)
  for (const { id, ask } of STORIES) {
    const pictures = picturesOf(id)
    expect(pictures, id).toEqual([1, 2, 3].map((n) => `t_${id}_${n}`))
    for (const p of pictures) expect(byId.get(p)!.label.length, p).toBeLessThanOrEqual(40)
    for (const q of ask) expect(q.endsWith('?'), q).toBe(true)
  }
})
