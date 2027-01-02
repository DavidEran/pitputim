import { pickBoard } from './pick'
import type { Rng } from './random'
import { tooClose } from './label'
import { inPicture, isAlone, isCompany } from './shown'
import type { Snapshot, WordInfo } from './snapshot'

/** The flashlight (spec §9, G7): pictures on one dark wall. */
const MOST = 6
/** With fewer left in the dark, the answer would be found without listening. */
const LEAST_HIDDEN = 3

/** The pictures of a wall. The first `ask` words are the ones to look for. */
export function darkWall(s: Snapshot, asked: Set<string>, rng: Rng): { words: WordInfo[]; ask: number } {
  const words = pickBoard(s, MOST, rng, asked)
  // With only a few pictures there is no other way than to ask for most of them.
  const ask = Math.max(words.length - LEAST_HIDDEN + 1, Math.min(2, words.length - 1))
  // The only boy on the wall would be found by "a boy". One of those that are not asked makes room for another boy.
  for (let free = words.length - 1; free >= ask; free--) {
    const target = words.slice(0, ask).find((w) => isAlone(w, words))
    const rest = words.filter((_, i) => i !== free)
    const company = target && s.inPlay.find((w) => isCompany(target, w) && !rest.some((o) => o === w || tooClose(o.word, w.word) || inPicture(o, w)))
    if (company) words[free] = company
  }
  return { words, ask }
}
