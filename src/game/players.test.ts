import { expect, test } from 'vitest'
import { DEFAULT_SETTINGS, type RacerId, type WorldId } from '../db/types'
import { racerOf, racersInOrder, racersOf } from './players'

const likes = (worlds: WorldId[], racers: RacerId[] = []) => ({ worlds, settings: { ...DEFAULT_SETTINGS, racers } })

test('without a choice it is the first racer of the first world, in every game', () => {
  expect(racersOf(likes(['space', 'vehicles']))).toEqual(['space'])
  expect(racerOf(likes(['vehicles']), () => 0.99)).toBe('vehicles')
})

test('with more than one it changes from game to game, and the first one stands for the child', () => {
  const child = likes(['vehicles'], ['plane', 'fire'])
  expect(racerOf(child)).toBe('plane')
  expect(racerOf(child, () => 0.99)).toBe('fire')
})

test('a racer of a world that was taken away is out', () => {
  expect(racersOf(likes(['vehicles'], ['space', 'tractor']))).toEqual(['tractor'])
  expect(racersOf(likes(['vehicles'], ['space']))).toEqual(['vehicles'])
})

test('the chosen racers come first, and then the others of the same worlds', () => {
  expect(racersInOrder(likes(['vehicles', 'sea'], ['plane']))).toEqual(['plane', 'vehicles', 'fire', 'helicopter', 'tractor', 'sea'])
})
