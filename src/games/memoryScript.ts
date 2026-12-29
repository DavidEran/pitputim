import { cardFor, type Card } from '../engine/cards'
import { pickBoard } from '../engine/pick'
import { shuffle } from '../engine/random'
import type { Settings } from '../db/types'
import type { Player, Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

export type Pairs = Settings['memoryPairs']
/** Two different cards stay open this long after the second word. */
const LOOK_MS = 900

export interface MemoryView {
  /** Empty while the number of pairs is chosen. */
  deck: Card[]
  /** The places of the open cards. */
  open: number[]
  /** Who took the card at each place. */
  taken: Partial<Record<number, Player>>
  turn: Player
  /** The pair that was just found. */
  match: boolean
}

export const other = (who: Player): Player => (who === 'child' ? 'parent' : 'child')

/** The pairs that a player has collected, in no special order. */
export const pairsOf = ({ deck, taken }: MemoryView, who: Player): Card[] => [
  ...new Map(deck.filter((_, i) => taken[i] === who).map((c) => [c.wordId, c])).values(),
]

/** Memory (spec §9, G11): the child and the parent take turns, and every card says its word. */
export function createMemory(run: Run) {
  const view = createStore<MemoryView>({ deck: [], open: [], taken: {}, turn: 'child', match: false })
  const chosen = new Inbox<Pairs>()
  const taps = new Inbox<number>()

  /** Waits for a card that lies face down, turns it over and starts saying its word. */
  async function turnOver(): Promise<{ card: Card; said: Promise<void> }> {
    for (;;) {
      const place = await run.tap(taps)
      const { deck, open, taken } = view.get()
      if (open.includes(place) || taken[place]) continue
      view.set({ open: [...open, place] })
      return { card: deck[place], said: run.say(deck[place].wordId) }
    }
  }

  async function play(): Promise<void> {
    const pairs = await run.tap(chosen)
    if (pairs !== run.settings.memoryPairs) run.deps.save.settings({ memoryPairs: pairs })
    run.startClock()
    const cards = pickBoard(run.snapshot, pairs, run.rng).map((w) => cardFor(w, run.rng))
    view.set({ deck: shuffle([...cards, ...cards], run.rng) })

    const count = (who: Player) => pairsOf(view.get(), who).length
    const done = () => count('child') + count('parent') === cards.length
    while (!done() && !run.timeUp()) {
      run.newTrial()
      const first = await turnOver()
      const second = await turnOver()
      await second.said
      const { open, taken, turn } = view.get()
      if (first.card.wordId === second.card.wordId) {
        run.log({ kind: 'activity', ...first.card, memory: { pairs, by: turn } })
        view.set({ match: true })
        await run.sound('chime')
        await run.wait(450)
        // Whoever finds a pair goes on.
        view.set({ open: [], match: false, taken: { ...taken, [open[0]]: turn, [open[1]]: turn } })
        await run.wait(350)
      } else {
        await run.wait(LOOK_MS)
        void run.sound('whoosh')
        view.set({ open: [], turn: other(turn) })
        await run.wait(350)
      }
    }
    const lead = count('child') - count('parent')
    run.finish(done() ? 'completed' : 'time', lead > 0 ? 'child' : lead < 0 ? 'parent' : 'tie')
  }

  return { view, chosen, taps, play }
}
