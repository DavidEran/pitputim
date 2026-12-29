import type { Trial } from '../db/types'
import type { Card } from '../engine/cards'
import type { Run } from './run'
import type { Inbox } from './store'

/** A row of cards with one right answer. */
export interface Choices {
  cards: Card[]
  targetId: string
  /** Wrong cards that were tapped. They stop responding. */
  dimmed: string[]
  /** The right card wiggles after a mistake. */
  hintTarget: boolean
  picked: boolean
}

/** The cards are seen before the word is said. */
const LOOK_MS = 450

/** How long the picked card shines before the game goes on. */
const PICKED_MS = 1000

/**
 * Shows the cards, says the word, and waits until the child taps the right card
 * (spec §8.4). A wrong card dims, the right one wiggles and the word is said again,
 * with no other penalty. Returns whether the first tap was right.
 */
export async function choose(
  run: Run,
  inbox: Inbox<string>,
  show: (choices: Choices) => void,
  cards: Card[],
  target: Card,
  options: { round?: 1 | 2; say?: boolean; log?: boolean } = {},
): Promise<boolean> {
  let state: Choices = { cards, targetId: target.wordId, dimmed: [], hintTarget: false, picked: false }
  const update = (change: Partial<Choices>) => {
    state = { ...state, ...change }
    show(state)
  }
  let first: Pick<Trial, 'chosenWordId' | 'chosenPosition' | 'audioSource' | 'replays' | 'responseMs'> | undefined
  let attempts = 0
  const save = () => {
    if (options.log === false || !first) return
    run.log({
      kind: 'selection',
      ...(options.round ? { round: options.round } : {}),
      wordId: target.wordId,
      imageId: target.imageId,
      options: cards.map((c, position) => ({ ...c, position })),
      firstTryCorrect: first.chosenWordId === target.wordId,
      attempts,
      ...first,
    })
  }

  run.newTrial()
  update({})
  run.unfinished = save
  if (options.say !== false) {
    await run.wait(LOOK_MS)
    void run.say(target.wordId)
  }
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
    update({ dimmed: [...state.dimmed, wordId], hintTarget: true })
    void run.say(target.wordId)
  }
  run.unfinished = null
  save()
  update({ picked: true, hintTarget: false })
  await Promise.all([run.sound('chime'), run.wait(PICKED_MS)])
  return first.chosenWordId === target.wordId
}
