import { cardFor, type Card } from '../engine/cards'
import { darkWall } from '../engine/light'
import { shuffle } from '../engine/random'
import { choose, type Choices } from '../game/choose'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const WALLS = 2

export interface LightView {
  wall: number
  /** Where every picture hangs. */
  places: Card[]
  /** Pictures that were found stay lit. */
  found: string[]
  choices: Choices | null
}

/** A flashlight in the dark (spec §9, G7): a word is said, and the child looks for its picture. */
export function createLight(run: Run) {
  const view = createStore<LightView>({ wall: 0, places: [], found: [], choices: null })
  const taps = new Inbox<string>()

  async function play(): Promise<void> {
    const asked = new Set<string>()
    for (let wall = 1; wall <= WALLS; wall++) {
      const { words, ask } = darkWall(run.snapshot, asked, run.rng)
      const cards = words.map((w) => cardFor(w, run.rng))
      view.set({ wall, places: shuffle(cards, run.rng), found: [], choices: null })
      for (const card of cards.slice(0, ask)) {
        if (run.timeUp()) return run.finish('time')
        asked.add(card.wordId)
        const { places, found } = view.get()
        const hidden = places.filter((c) => !found.includes(c.wordId))
        await choose(run, taps, (choices) => view.set({ choices }), hidden, card)
        view.set({ found: [...found, card.wordId] })
      }
      await run.wait(400)
    }
    run.finish('completed')
  }

  return { view, taps, play }
}
