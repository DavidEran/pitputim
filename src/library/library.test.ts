import { expect, test } from 'vitest'
import { LIBRARY, libraryUrl, TOPICS } from './library'

test('every library card has a drawing, a label, and an opposite that points back', () => {
  expect(LIBRARY).toHaveLength(124)
  const byId = new Map(LIBRARY.map((c) => [c.id, c]))
  expect(byId.size).toBe(124)
  for (const card of LIBRARY) {
    expect(libraryUrl(card.id), card.id).toBeTruthy()
    expect(card.label.trim(), card.id).toBeTruthy()
    if (card.opposite) expect(byId.get(card.opposite)?.opposite).toBe(card.id)
    for (const id of card.shows ?? []) expect(byId.has(id), `${card.id} shows ${id}`).toBe(true)
  }
})

test('every thing has a kind, for the baskets', () => {
  for (const { id, category, kind } of LIBRARY) expect(kind !== undefined, id).toBe(category === 'noun')
})

test('every verb has both forms', () => {
  const verbs = LIBRARY.filter((c) => c.category === 'verb')
  for (const { verb } of verbs) expect(verbs.filter((c) => c.verb === verb).map((c) => c.form).sort()).toEqual(['f', 'm'])
})

test('every word is in one topic, and a topic has as many words as is good for a start', () => {
  const words = [...new Set(LIBRARY.map((c) => c.verb ?? c.id))]
  expect(TOPICS.flatMap((t) => t.words).sort()).toEqual(words.sort())
  for (const { name, words } of TOPICS) {
    expect(words.length, name).toBeGreaterThanOrEqual(5)
    expect(words.length, name).toBeLessThanOrEqual(10)
  }
})
