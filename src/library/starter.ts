import { createSet, addLibraryCards } from '../db/store'
import { libraryCard } from './library'
import { VOICED } from './voice'

/**
 * "Start now" (spec §5.5): six words for the first ten minutes. Three things and three actions that are easy to tell
 * apart, easy to do together and common in every home. What to practise for real is chosen later.
 */
export const STARTER = ['dog', 'eat_m', 'car', 'jump', 'ball', 'sleep'] as const

/** Whether the ready-made voice says all of them, so that nobody has to record before the first game. */
export const STARTER_SPEAKS = STARTER.every((id) => VOICED.some((c) => c.id === id))

/** Makes the set, and returns its words in this order. */
export async function addStarter(): Promise<string[]> {
  const set = await createSet('המילים הראשונות')
  return addLibraryCards(set.id, STARTER.map((id) => libraryCard(id)!))
}
