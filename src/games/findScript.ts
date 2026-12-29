import { cardFor, layOut, nextPosition, pickDistractors } from '../engine/cards'
import { OptionCount, secondRound } from '../engine/find'
import { pickWords } from '../engine/pick'
import type { WordInfo } from '../engine/snapshot'
import { choose, type Choices } from '../game/choose'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

/** Find the card (spec §9, G1): a word is said, and the child taps its card. */
export function createFind(run: Run) {
  const view = createStore<{ choices: Choices | null; trial: number }>({ choices: null, trial: 0 })
  const taps = new Inbox<string>()

  async function play(): Promise<void> {
    const pool = run.snapshot.inPlay
    const count = new OptionCount(run.settings.findOptions)
    const places: number[] = []
    const missed = new Set<string>()
    const named = new Set<string>()

    async function trial(target: WordInfo, round: 1 | 2) {
      const size = Math.min(count.value, pool.length)
      const place = nextPosition(places, size, run.rng)
      places.push(place)
      const card = cardFor(target, run.rng)
      const others = pickDistractors(target, pool, size - 1, run.rng).map((w) => cardFor(w, run.rng))
      const cards = layOut(card, others, place)
      view.set({ trial: view.get().trial + 1 })
      const right = await choose(run, taps, (choices) => view.set({ choices }), cards, card, { round })
      count.answered(right)
      if (!right) missed.add(target.word.id)
      if (!named.has(target.word.id)) {
        named.add(target.word.id)
        await run.naming(card)
      }
      await run.wait(200)
    }

    const words = pickWords(run.snapshot, run.settings.findWordsPerRun, run.rng)
    for (const w of words) {
      if (run.timeUp()) return run.finish('time')
      await trial(w, 1)
    }
    for (const w of secondRound(words, missed, run.rng)) {
      if (run.timeUp()) return run.finish('time')
      await trial(w, 2)
    }
    run.finish('completed')
  }

  return { view, taps, play }
}
