import { cardFor, type Card } from '../engine/cards'
import { pickRewardWords } from '../engine/puzzle'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const CARDS = 3

/** Rubbed this much, and the rest of the mud goes by itself. */
export const ENOUGH = 0.72

/** Scratch and reveal (spec §9, G5): rub the mud off, and see what's under it. */
export function createReveal(run: Run) {
  const view = createStore<{ card: Card | null; step: number; clean: boolean }>({ card: null, step: 0, clean: false })
  /** How much is clean, as a share, sent while the child rubs. */
  const rubbed = new Inbox<number>()

  async function play(): Promise<void> {
    const words = pickRewardWords(run.snapshot, 'reveal', CARDS, run.snapshot.today, run.rng)
    for (const w of words) {
      if (run.timeUp()) return run.finish('time')
      const card = cardFor(w, run.rng)
      const id = w.word.id
      const from = run.activeMs()
      const log = (completed: boolean) =>
        run.log({
          kind: 'activity',
          wordId: id,
          imageId: card.imageId,
          reveal: { durationMs: Math.round(run.activeMs() - from), completed },
        })
      run.newTrial()
      run.view.set({ hint: 'מה זה מתחיל להיות?' })
      view.set({ card, step: view.get().step + 1, clean: false })
      while ((await run.tap(rubbed)) < ENOUGH) run.unfinished = () => log(false)
      run.unfinished = null
      log(true)
      view.set({ clean: true })
      run.view.set({ hint: '' })
      await run.sound('whoosh')
      await run.wait(500)
      if (run.settings.namingPrompt) await run.naming(card)
      else {
        await run.say(id)
        await run.wait(1200)
      }
    }
    run.finish('completed')
  }

  return { view, rubbed, play }
}
