import { expect, test } from 'vitest'
import { LIBRARY, libraryUrl } from './library'

test('every library card has a drawing, a label, and an opposite that points back', () => {
  expect(LIBRARY).toHaveLength(80)
  const byId = new Map(LIBRARY.map((c) => [c.id, c]))
  expect(byId.size).toBe(80)
  for (const card of LIBRARY) {
    expect(libraryUrl(card.id), card.id).toBeTruthy()
    expect(card.label.trim(), card.id).toBeTruthy()
    if (card.opposite) expect(byId.get(card.opposite)?.opposite).toBe(card.id)
  }
})

test('every thing has a kind, for the baskets', () => {
  for (const { id, category, kind } of LIBRARY) expect(kind !== undefined, id).toBe(category === 'noun')
})

test('every verb has both forms', () => {
  const verbs = LIBRARY.filter((c) => c.category === 'verb')
  for (const { verb } of verbs) expect(verbs.filter((c) => c.verb === verb).map((c) => c.form).sort()).toEqual(['f', 'm'])
})
