import { cardFor, type Card } from '../engine/cards'
import { lengthOf } from '../engine/length'
import { needsTeaching } from '../engine/menu'
import { pickWords } from '../engine/pick'
import { sortByKeys } from '../engine/random'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const BETWEEN_MS = 700
/** A tap this soon after the last change is the same tap, or was meant for what was there before. */
const TOO_SOON_MS = 450

export interface TeachView {
  card: Card | null
  step: number
  /** 'quiet': the picture is there, and its word was not said yet. 'ready': on to the next card. */
  phase: 'quiet' | 'saying' | 'ready'
}

/**
 * Meet the words (spec §9, G0): one big card at a time. A new word is said twice. A
 * word that the child met before comes in quiet first, to remember it, until a parent
 * taps to hear it. A setting makes it also come by itself. After that the card waits,
 * for as long as it takes to talk about it.
 * No wrong answers.
 */
export function createTeach(run: Run) {
  const view = createStore<TeachView>({ card: null, step: 0, phase: 'saying' })
  /** A tap anywhere says the word, if it was not said yet. After that it moves on to the next card. */
  const taps = new Inbox<void>()
  const nextTap = () => run.wait(TOO_SOON_MS).then(() => run.tap(taps))

  async function play(): Promise<void> {
    const { current, inPlay } = run.snapshot
    const from = { current: current.length ? current : inPlay, review: [] }
    const order = pickWords(from, inPlay.length, run.rng)
    const words = sortByKeys(order, (w) => [needsTeaching(w) ? 0 : 1, w.stage, w.lastSeen], run.rng).slice(
      0,
      lengthOf('teach', run.settings.length),
    )
    run.setRoad(words.length)

    for (const w of words) {
      const card = cardFor(w, run.rng)
      const id = w.word.id
      const met = !needsTeaching(w)
      run.newTrial()
      view.set({ card, step: view.get().step + 1, phase: met ? 'quiet' : 'saying' })
      if (met) {
        const tap = nextTap()
        await (run.settings.teachSays === 'auto' ? run.moment(tap) : tap)
        view.set({ phase: 'saying' })
      }
      let moveOn = false
      const tapped = nextTap().then(() => {
        moveOn = true
      })
      const steps = met
        ? [() => run.say(id)]
        : [() => run.wait(450), () => run.say(id), () => run.wait(BETWEEN_MS), () => run.say(id)]
      for (const step of steps) {
        await Promise.race([step(), tapped])
        if (moveOn) {
          // Not another moment of this word over the next picture.
          run.deps.stopAudio()
          break
        }
      }
      run.log({ kind: 'activity', wordId: id, imageId: card.imageId })
      if (!moveOn) {
        view.set({ phase: 'ready' })
        await tapped
      }
      // Nothing to wait for: the tap asked for the next card.
      void run.step()
    }
    run.finish('completed')
  }

  return { view, taps, play }
}
