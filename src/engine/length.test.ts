import { expect, test } from 'vitest'
import type { GameId } from '../db/types'
import { FEWEST, lengthOf, LENGTHS, MOST, questionsOf } from './length'

test('every game has its own length', () => {
  const of = (length: number) => (['find', 'teach', 'missing', 'race'] as GameId[]).map((game) => lengthOf(game, length))
  expect(of(LENGTHS.short)).toEqual([8, 8, 5, 5])
  expect(of(LENGTHS.medium)).toEqual([14, 10, 8, 7])
  expect(of(LENGTHS.long)).toEqual([18, 12, 10, 9])
})

test('any other number lies between them, and longer is never shorter', () => {
  for (const game of ['find', 'teach', 'peek', 'race'] as GameId[]) {
    for (let n = FEWEST; n < MOST; n++) expect(lengthOf(game, n + 1)).toBeGreaterThanOrEqual(lengthOf(game, n))
    expect(lengthOf(game, FEWEST)).toBeGreaterThanOrEqual(2)
  }
  expect(lengthOf('find', 11)).toBe(11)
  expect(lengthOf('missing', 11)).toBe(7)
})

test('no word is asked more than twice', () => {
  expect(questionsOf('find', 18, 3)).toBe(6)
  expect(questionsOf('find', 8, 10)).toBe(8)
})
