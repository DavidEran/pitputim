import { deal } from '../engine/cards'
import { firstRound, OptionCount, secondRound } from '../engine/find'
import { questionsOf } from '../engine/length'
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

    async function trial(target: WordInfo, round: 1 | 2) {
      const { card, cards } = deal(target, pool, count.value, places, run.rng)
      view.set({ trial: view.get().trial + 1 })
      const right = await choose(run, taps, (choices) => view.set({ choices }), cards, card, { details: () => ({ round }) })
      count.answered(right)
      if (!right) missed.add(target.word.id)
    }

    const questions = questionsOf('find', run.settings.length, pool.length)
    run.setRoad(questions)
    const words = firstRound(run.snapshot, questions, run.rng)
    for (const w of words) await trial(w, 1)
    const second = secondRound(run.snapshot, words, missed, questions - words.length, run.rng)
    for (const w of second) await trial(w, words.includes(w) ? 2 : 1)
    run.finish('completed')
  }

  return { view, taps, play }
}
