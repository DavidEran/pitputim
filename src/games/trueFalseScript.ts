import { cardFor, type Card } from '../engine/cards'
import { questionsOf } from '../engine/length'
import { orFamiliar, sureWords } from '../engine/menu'
import { trueFalseTrials } from '../engine/trueFalse'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

export interface TrueFalseView {
  card: Card | null
  /** What the ear button says. */
  spokenId: string
  trial: number
  expected: boolean
  /** The word was said, so there is something to answer. */
  asked: boolean
  /** The wrong button was tapped, and it dims. */
  missed: boolean
  answered: boolean
  /** After the answer, what the picture really shows is said. Without the buttons: an X next to the right word looks like a "no" to it. */
  naming: boolean
}

/** True or false (spec §9, G2): one card, one word. Do they belong together? */
export function createTrueFalse(run: Run) {
  const view = createStore<TrueFalseView>({
    card: null,
    spokenId: '',
    trial: 0,
    expected: true,
    asked: false,
    missed: false,
    answered: false,
    naming: false,
  })
  const taps = new Inbox<boolean>()

  async function play(): Promise<void> {
    const words = orFamiliar(sureWords(run.snapshot), run.snapshot)
    const questions = questionsOf('truefalse', run.settings.length, words.length)
    run.setRoad(questions)
    for (const { card: shown, spoken, expected } of trueFalseTrials(words, questions, run.rng)) {
      const card = cardFor(shown, run.rng)
      const spokenId = spoken.word.id
      run.newTrial()
      view.set({
        card,
        spokenId,
        expected,
        trial: view.get().trial + 1,
        asked: false,
        missed: false,
        answered: false,
        naming: false,
      })
      await run.wait(450)
      view.set({ asked: true })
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
        void run.mistake()
        while ((await run.tap(taps)) !== expected);
        attempts++
        run.unfinished = null
      }
      save()
      view.set({ answered: true })
      const cut = run.saying()
      await run.sound('chime')
      // After a "no", what the picture really shows, so the last thing heard and seen belong
      // together. The same picture stays: another one looks like a question that nobody can
      // answer. After a "yes" its word was just heard, unless the tap cut it off or was wrong.
      if (!expected || cut || view.get().missed) {
        view.set({ naming: true })
        await run.say(card.wordId)
      }
      await run.step()
    }
    run.finish('completed')
  }

  return { view, taps, play }
}
