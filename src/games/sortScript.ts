import type { WordKind } from '../db/types'
import { cardFor, type Card } from '../engine/cards'
import { sortRun, type Kinds } from '../engine/sort'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

/** The card is seen before its word is said. */
const LOOK_MS = 450
const NEXT_MS = 300

export interface SortView {
  /** The baskets. */
  kinds: Kinds | null
  trial: number
  card: Card | null
  /** The basket that was wrong for this card. */
  wrong: WordKind | null
  /** The basket that the card is in. */
  placed: WordKind | null
  /** What each basket holds from before. */
  inside: Partial<Record<WordKind, Card[]>>
}

/** What belongs where? (spec §9, G10): the child drags every card to one of two baskets. */
export function createSort(run: Run) {
  const view = createStore<SortView>({ kinds: null, trial: 0, card: null, wrong: null, placed: null, inside: {} })
  const drops = new Inbox<WordKind>()

  async function play(): Promise<void> {
    const { kinds, cards } = sortRun(run.snapshot, run.rng)
    view.set({ kinds })
    for (const { word, kind } of cards) {
      if (run.timeUp()) return run.finish('time')
      const card = cardFor(word, run.rng)
      run.newTrial()
      view.set({ card, trial: view.get().trial + 1, wrong: null, placed: null })
      await run.wait(LOOK_MS)
      void run.say(card.wordId)

      const chosen = await run.tap(drops)
      const heard = run.heard()
      let attempts = 1
      const save = () =>
        run.log({
          // Baskets ask what a thing is for, and not whether the word was understood.
          kind: 'judgment',
          ...card,
          firstTryCorrect: chosen === kind,
          attempts,
          sort: { kinds, chosen },
          ...heard,
        })
      if (chosen !== kind) {
        run.unfinished = save
        view.set({ wrong: chosen })
        void run.mistake(card.wordId)
        while ((await run.tap(drops)) !== kind);
        attempts++
        run.unfinished = null
      }
      save()
      view.set({ placed: kind, wrong: null })
      await run.sound('chime')
      await run.say(card.wordId)
      await run.wait(NEXT_MS)
      const { inside } = view.get()
      view.set({ inside: { ...inside, [kind]: [...(inside[kind] ?? []), card] } })
    }
    run.finish('completed')
  }

  return { view, drops, play }
}
