import { deal, type Card } from '../engine/cards'
import { lengthOf } from '../engine/length'
import { pickWords } from '../engine/pick'
import { choose, type Choices } from '../game/choose'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const OPTIONS = 3
/** The picture hides behind this many covers. */
export const COVERS = 9

/** Whoever finds it with this many covers off, or fewer, gets a celebration. */
const QUICK = 3
/** The covers turn green and jump, one after the other. */
const CHEER_MS = 1500

export interface PeekView {
  round: number
  card: Card | null
  /** The covers that are off. */
  open: number[]
  choices: Choices | null
}

/** Found at the first guess with only a few covers off: how many. Otherwise 0. */
export const quickFind = ({ open, choices }: PeekView): number =>
  choices?.picked && !choices.dimmed.length && open.length <= QUICK ? open.length : 0

/**
 * Who is hiding? (spec §9, G9): every tap takes off a cover, and the child guesses
 * among three cards. Nobody says the word before it is found, so this shows what
 * the child sees and not which words are understood.
 */
export function createPeek(run: Run) {
  const view = createStore<PeekView>({ round: 0, card: null, open: [], choices: null })
  const taps = new Inbox<string>()
  /** How much was open at the first guess. */
  let uncovered = 0

  function uncover(cover: number): void {
    const { open, choices } = view.get()
    if (choices?.picked || open.includes(cover)) return
    view.set({ open: [...open, cover] })
    void run.sound('pop')
  }

  /** A guess counts once there is something to see. */
  function guess(wordId: string): void {
    const { open } = view.get()
    if (!open.length) return
    uncovered ||= open.length
    taps.send(wordId)
  }

  async function play(): Promise<void> {
    const places: number[] = []
    const words = pickWords(run.snapshot, lengthOf('peek', run.settings.length), run.rng)
    run.setRoad(words.length)
    for (const w of words) {
      const { card, cards } = deal(w, run.snapshot.inPlay, OPTIONS, places, run.rng)
      view.set({ round: view.get().round + 1, card, open: [], choices: null })
      uncovered = 0
      await choose(run, taps, (choices) => view.set({ choices }), cards, card, {
        speak: 'end',
        reward: () => Promise.all([run.sound('chime'), run.wait(quickFind(view.get()) ? CHEER_MS : 0)]),
        details: () => ({ kind: 'judgment', peek: { uncovered } }),
      })
    }
    run.finish('completed')
  }

  return { view, uncover, guess, play }
}
