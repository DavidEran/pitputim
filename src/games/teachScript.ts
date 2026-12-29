import { cardFor, type Card } from '../engine/cards'
import { needsTeaching } from '../engine/menu'
import { pickWords } from '../engine/pick'
import { sortByKeys } from '../engine/random'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const MAX_CARDS = 10
const BETWEEN_MS = 700

/** Meet the words (spec §9, G0): one big card at a time, said twice. No wrong answers. */
export function createTeach(run: Run) {
  const view = createStore<{ card: Card | null; step: number }>({ card: null, step: 0 })
  /** A tap anywhere moves on to the next card. */
  const taps = new Inbox<void>()

  async function play(): Promise<void> {
    const { current, inPlay } = run.snapshot
    const from = { current: current.length ? current : inPlay, review: [] }
    const order = pickWords(from, inPlay.length, run.rng)
    const words = sortByKeys(order, (w) => [needsTeaching(w) ? 0 : 1, w.stage, w.lastSeen], run.rng).slice(0, MAX_CARDS)

    for (const w of words) {
      if (run.timeUp()) return run.finish('time')
      const card = cardFor(w, run.rng)
      const id = w.word.id
      run.newTrial()
      view.set({ card, step: view.get().step + 1 })
      let moveOn = false
      const tapped = run.tap(taps).then(() => {
        moveOn = true
      })
      const steps = [
        () => run.wait(450),
        () => run.say(id),
        () => run.wait(BETWEEN_MS),
        () => run.say(id),
        () => run.wait(BETWEEN_MS),
      ]
      for (const step of steps) {
        await Promise.race([step(), tapped])
        if (moveOn) {
          // Not another moment of this word over the next picture.
          run.deps.stopAudio()
          break
        }
      }
      run.log({ kind: 'activity', wordId: id, imageId: card.imageId })
      if (moveOn) continue
      if (run.settings.namingPrompt) await run.naming(card)
      else await tapped
    }
    run.finish('completed')
  }

  return { view, taps, play }
}
