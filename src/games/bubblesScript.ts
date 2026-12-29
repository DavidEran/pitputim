import { IN_THE_AIR, nextBubble, nextTarget } from '../engine/bubbles'
import { cardFor, type Card } from '../engine/cards'
import { questionsOf } from '../engine/length'
import { pickBoard } from '../engine/pick'
import type { WordInfo } from '../engine/snapshot'
import { choose, type Choices } from '../game/choose'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

/** The popped picture shrinks away. */
const LEAVE_MS = 220

export interface Bubble {
  id: number
  card: Card
  leaving: boolean
}

export interface BubblesView {
  /** One in every column. */
  bubbles: Bubble[]
  choices: Choices | null
}

/** Bubbles (spec §9, G8): pictures float up, and the child pops the one that was said. */
export function createBubbles(run: Run) {
  const view = createStore<BubblesView>({ bubbles: [], choices: null })
  const taps = new Inbox<string>()

  async function play(): Promise<void> {
    let serial = 0
    const rise = (w: WordInfo): Bubble => ({ id: serial++, card: cardFor(w, run.rng), leaving: false })
    const asked = new Set<string>()
    let air = pickBoard(run.snapshot, IN_THE_AIR, run.rng)
    let newcomer: WordInfo | undefined
    view.set({ bubbles: air.map(rise) })

    const rounds = questionsOf('bubbles', run.settings.length, run.snapshot.inPlay.length)
    run.setRoad(rounds)
    for (let round = 1; round <= rounds; round++) {
      const target = nextTarget(air, newcomer, asked, run.rng)
      const column = air.indexOf(target)
      asked.add(target.word.id)
      const cards = view.get().bubbles.map((b) => b.card)
      await choose(run, taps, (choices) => view.set({ choices }), cards, cards[column], {
        reward: async () => {
          await run.sound('pop')
          await run.sound('chime')
        },
        again: false,
      })

      const change = (bubble: Bubble) => view.set({ bubbles: view.get().bubbles.map((b, i) => (i === column ? bubble : b)) })
      change({ ...view.get().bubbles[column], leaving: true })
      await run.wait(LEAVE_MS)
      if (round === rounds) break
      newcomer = nextBubble(run.snapshot, air.filter((w) => w !== target), asked, run.rng)
      air = air.map((w, i) => (i === column ? newcomer! : w))
      change(rise(newcomer))
    }
    run.finish('completed')
  }

  return { view, taps, play }
}
