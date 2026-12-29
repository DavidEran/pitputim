import { cardFor, layOut, nextPosition, type Card } from '../engine/cards'
import { questionsOf } from '../engine/length'
import { knownWords, orFamiliar } from '../engine/menu'
import { missingRound } from '../engine/missing'
import { choose, type Choices } from '../game/choose'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const BOARD = 3
const ROUNDS_TO_ADD = 3
export const COUNTDOWN = 3
const COUNT_MS = 1000

export interface MissingView {
  round: number
  board: Card[]
  /** How many of the board's cards were dealt so far. */
  dealt: number
  /** The curtain, while the child's eyes are closed: seconds left, or null when it is open. */
  countdown: number | null
  coveredId: string | null
  /** "What's missing?": first quiet, then a hint for the parent to give, and then the cards to choose from. */
  asking: null | 'quiet' | 'hint' | 'choices'
  choices: Choices | null
}

/**
 * What's missing? (spec §9, G6): look at the cards, close your eyes, and one gets
 * covered. The quiet before the choices invites the child to say it from memory, and
 * the hint after it is the beginning of the word, which a parent says.
 */
export function createMissing(run: Run) {
  const view = createStore<MissingView>({
    round: 0,
    board: [],
    dealt: 0,
    countdown: null,
    coveredId: null,
    asking: null,
    choices: null,
  })
  const taps = new Inbox<string>()
  /** A tap on the covered card: the word was said already. */
  const skips = new Inbox<void>()

  async function play(): Promise<void> {
    const known = orFamiliar(knownWords(run.snapshot), run.snapshot)
    const used = new Set<string>()
    const places: number[] = []
    let right = 0

    const rounds = questionsOf('missing', run.settings.length, known.length)
    run.setRoad(rounds)
    for (let round = 1; round <= rounds; round++) {
      const size = right >= ROUNDS_TO_ADD ? BOARD + 1 : BOARD
      const { board, target, others } = missingRound(known, run.snapshot.inPlay, size, used, run.rng)
      used.add(target.word.id)
      const cards = board.map((w) => cardFor(w, run.rng))
      const targetCard = cards[board.indexOf(target)]

      view.set({ round, board: cards, dealt: 0, countdown: null, coveredId: null, asking: null, choices: null })
      for (const card of cards) {
        view.set({ dealt: view.get().dealt + 1 })
        await run.wait(350)
        await run.say(card.wordId)
        await run.wait(250)
      }
      await run.wait(600)

      run.newTrial()
      await run.sound('whoosh')
      for (let left = COUNTDOWN; left > 0; left--) {
        view.set({ countdown: left })
        void run.sound('tick')
        await run.wait(COUNT_MS)
        // Covered only once the curtain has closed.
        view.set({ coveredId: targetCard.wordId })
      }
      view.set({ countdown: null, asking: 'quiet' })
      if (!(await run.moment(run.tap(skips)))) {
        view.set({ asking: 'hint' })
        await run.moment(run.tap(skips))
      }

      const place = nextPosition(places, others.length + 1, run.rng)
      places.push(place)
      const options = layOut(targetCard, others.map((w) => cardFor(w, run.rng)), place)
      view.set({ asking: 'choices' })
      const first = await choose(run, taps, (choices) => view.set({ choices }), options, targetCard, { speak: 'end' })
      if (first) right++
      view.set({ coveredId: null, asking: null })
      await run.wait(900)
    }
    run.finish('completed')
  }

  return { view, taps, skips, play }
}
