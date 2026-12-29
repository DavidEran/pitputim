import { cardFor, type Card } from '../engine/cards'
import { knownWords } from '../engine/menu'
import { trueFalseTrials } from '../engine/trueFalse'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const TRIALS = 8

export interface TrueFalseView {
  card: Card | null
  /** What the ear button says. */
  spokenId: string
  trial: number
  expected: boolean
  /** The wrong button was tapped: it dims, and the right one wiggles. */
  missed: boolean
  answered: boolean
  /** After a "no": the card that belongs to the word. */
  correction: boolean
}

/** True or false (spec §9, G2): one card, one word. Do they belong together? */
export function createTrueFalse(run: Run) {
  const view = createStore<TrueFalseView>({
    card: null,
    spokenId: '',
    trial: 0,
    expected: true,
    missed: false,
    answered: false,
    correction: false,
  })
  const taps = new Inbox<boolean>()

  async function play(): Promise<void> {
    const known = knownWords(run.snapshot)
    const named = new Set<string>()
    for (const { card: shown, spoken, expected } of trueFalseTrials(known, TRIALS, run.rng)) {
      if (run.timeUp()) return run.finish('time')
      const card = cardFor(shown, run.rng)
      const spokenId = spoken.word.id
      run.newTrial()
      view.set({
        card,
        spokenId,
        expected,
        trial: view.get().trial + 1,
        missed: false,
        answered: false,
        correction: false,
      })
      await run.wait(450)
      void run.say(spokenId)

      const answered = await run.tap(taps)
      const heard = run.heard()
      let attempts = 1
      const save = () =>
        run.log({
          kind: 'judgment',
          wordId: spokenId,
          imageId: card.imageId,
          firstTryCorrect: answered === expected,
          attempts,
          tf: { cardWordId: card.wordId, audioWordId: spokenId, expected, answered },
          ...heard,
        })
      if (answered !== expected) {
        run.unfinished = save
        view.set({ missed: true })
        void run.say(spokenId)
        while ((await run.tap(taps)) !== expected);
        attempts++
        run.unfinished = null
      }
      save()
      view.set({ answered: true, missed: false })
      await run.sound('chime')

      if (!expected) {
        // The word gets its own card, so the last thing heard and seen belong together.
        await run.wait(250)
        view.set({ card: cardFor(spoken, run.rng), correction: true })
        await run.wait(500)
        await run.say(spokenId)
        await run.wait(900)
      } else if (!named.has(spokenId)) {
        named.add(spokenId)
        await run.naming(card)
      }
      await run.wait(250)
    }
    run.finish('completed')
  }

  return { view, taps, play }
}
