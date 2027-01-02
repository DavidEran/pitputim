import type { Trial } from '../db/types'
import type { Card } from '../engine/cards'
import type { Run, TrialDetails } from './run'
import type { Inbox } from './store'

/** A row of cards with one right answer. */
export interface Choices {
  cards: Card[]
  targetId: string
  /** Wrong cards that were tapped. They stop responding. */
  dimmed: string[]
  /** The right card wiggles after a second mistake. */
  hintTarget: boolean
  picked: boolean
}

/** The cards are seen before the word is said, and before a tap counts: a finger may be there already. */
const LOOK_MS = 450

/** After this many mistakes, the right card shows itself. */
const MISTAKES_TO_HINT = 2

export interface ChooseOptions {
  /** When the word is said for the first time: before the first tap, or only with the right card. */
  speak?: 'start' | 'end'
  /** The celebration of a right answer, instead of the chime. */
  reward?: () => Promise<unknown>
  /** Whether the word is said once more with the right card. In the quick games it isn't, unless the tap cut it off or there was a mistake. */
  again?: boolean
  /** What the game logs about the trial besides the answer. */
  details?: () => Partial<TrialDetails>
  /** Whether it is a question, and the answer is kept. With one card left nobody can be wrong. */
  counts?: boolean
}

/**
 * Shows the cards, says the word, and waits until the child taps the right card
 * (spec §8.4). A wrong card gets an X, and it stays quiet: the ear button says the
 * word again. The right one gets a V and a small dance. After a mistake its word is
 * always said, so the last thing heard and seen belong together. Returns whether the
 * first tap was right.
 */
export async function choose(
  run: Run,
  inbox: Inbox<string>,
  show: (choices: Choices) => void,
  cards: Card[],
  target: Card,
  { speak = 'start', reward = () => run.sound('chime'), again = true, details, counts = true }: ChooseOptions = {},
): Promise<boolean> {
  let state: Choices = { cards, targetId: target.wordId, dimmed: [], hintTarget: false, picked: false }
  const update = (change: Partial<Choices>) => {
    state = { ...state, ...change }
    show(state)
  }
  let first: Pick<Trial, 'chosenWordId' | 'chosenPosition' | 'audioSource' | 'replays' | 'responseMs'> | undefined
  let attempts = 0
  const save = () => {
    if (!first || !counts) return
    run.log({
      kind: 'selection',
      wordId: target.wordId,
      imageId: target.imageId,
      options: cards.map((c, position) => ({ ...c, position })),
      firstTryCorrect: first.chosenWordId === target.wordId,
      attempts,
      ...first,
      ...details?.(),
    })
  }

  run.newTrial()
  update({})
  run.unfinished = save
  await run.wait(LOOK_MS)
  if (speak === 'start') void run.say(target.wordId)
  for (;;) {
    const wordId = await run.tap(inbox)
    if (state.dimmed.includes(wordId)) continue
    attempts++
    first ??= {
      ...run.heard(),
      chosenWordId: wordId,
      chosenPosition: cards.findIndex((c) => c.wordId === wordId),
    }
    if (wordId === target.wordId) break
    const dimmed = [...state.dimmed, wordId]
    update({ dimmed, hintTarget: dimmed.length >= MISTAKES_TO_HINT })
    void run.mistake()
  }
  run.unfinished = null
  save()
  update({ picked: true, hintTarget: false })
  const cut = run.saying()
  await reward()
  if (again || cut || state.dimmed.length) await run.say(target.wordId)
  await run.step()
  return first.chosenWordId === target.wordId
}
