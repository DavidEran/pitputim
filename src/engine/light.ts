import { pickBoard } from './pick'
import type { Rng } from './random'
import type { Snapshot, WordInfo } from './snapshot'

/** The flashlight (spec §9, G7): pictures on one dark wall. */
const MOST = 6
/** With fewer left in the dark, the answer would be found without listening. */
const LEAST_HIDDEN = 3

/** The pictures of a wall. The first `ask` words are the ones to look for. */
export function darkWall(s: Snapshot, asked: Set<string>, rng: Rng): { words: WordInfo[]; ask: number } {
  const words = pickBoard(s, MOST, rng, asked)
  // With only a few pictures there is no other way than to ask for most of them.
  return { words, ask: Math.max(words.length - LEAST_HIDDEN + 1, Math.min(2, words.length - 1)) }
}
