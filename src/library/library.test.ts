import { expect, test } from 'vitest'
import { LIBRARY, libraryUrl } from './library'

test('every library card has a drawing, a label, and an opposite that points back', () => {
  expect(LIBRARY).toHaveLength(60)
  const byId = new Map(LIBRARY.map((c) => [c.id, c]))
  expect(byId.size).toBe(60)
  for (const card of LIBRARY) {
    expect(libraryUrl(card.id), card.id).toBeTruthy()
    expect(card.label.trim(), card.id).toBeTruthy()
    if (card.opposite) expect(byId.get(card.opposite)?.opposite).toBe(card.id)
  }
})
