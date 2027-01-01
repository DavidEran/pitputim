import type { ToldHow } from '../db/types'
import { cardFor, type Card } from '../engine/cards'
import { shuffle, type Rng } from '../engine/random'
import { PICTURES, storiesInPlay, type StoryInfo } from '../engine/stories'
import { choose, type Choices } from '../game/choose'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

/** A picture is seen before its sentence is said. */
const LOOK_MS = 500
/** A tap this soon after the last one is the same tap. */
const TOO_SOON_MS = 450

export interface StoryView {
  phase: 'pick' | 'hear' | 'order' | 'tell'
  story: StoryInfo | null
  /** Its three pictures, in order. */
  cards: Card[]
  /** How many of them are in their place. */
  shown: number
  /** The sentence of the last picture was said. */
  ready: boolean
  /** The loose pictures, and which of them comes now. */
  choices: Choices | null
}

/** The pictures in any order but the right one. */
function mixed(cards: Card[], rng: Rng): Card[] {
  const order = shuffle(cards, rng)
  return order.some((c, i) => c !== cards[i]) ? order : [...order.slice(1), order[0]]
}

/**
 * A story in three pictures (spec §9, G12). It is heard first, picture by picture. Then
 * the pictures get mixed up, and the child puts them in order: what came first, and what
 * then. And at the end the child tells it, with a question for every picture. Telling is
 * what the game is for. The order only helps to remember.
 */
export function createStory(run: Run) {
  const stories = storiesInPlay(run.snapshot.stories)
  const view = createStore<StoryView>({ phase: 'pick', story: null, cards: [], shown: 0, ready: false, choices: null })
  const picks = new Inbox<StoryInfo>()
  const nexts = new Inbox<void>()
  const taps = new Inbox<string>()
  const ends = new Inbox<ToldHow>()

  async function hear(cards: Card[]): Promise<void> {
    for (const [i, card] of cards.entries()) {
      run.newTrial()
      view.set({ shown: i + 1, ready: false })
      const tapped = run.wait(TOO_SOON_MS).then(() => run.tap(nexts))
      const said = run.wait(LOOK_MS).then(() => run.say(card.wordId)).then(() => view.set({ ready: true }))
      await Promise.race([said, tapped])
      await tapped
      run.deps.stopAudio()
      run.log({ kind: 'activity', ...card })
      await run.step()
    }
  }

  async function order(cards: Card[]): Promise<void> {
    run.newTrial()
    view.set({ phase: 'order', shown: 0 })
    void run.sound('whoosh')
    let loose = mixed(cards, run.rng)
    for (const [i, card] of cards.slice(0, -1).entries()) {
      await choose(run, taps, (choices) => view.set({ choices }), loose, card, {
        speak: 'end',
        reward: () => {
          view.set({ shown: i + 1 })
          return run.sound('chime')
        },
        details: () => ({ kind: 'judgment' }),
      })
      loose = loose.filter((c) => c !== card)
      view.set({ choices: null })
    }
    // Only one is left, and it goes to its place by itself.
    run.newTrial()
    view.set({ shown: cards.length })
    await run.sound('pop')
    await run.say(cards[cards.length - 1].wordId)
    await run.step()
  }

  async function play(): Promise<void> {
    const story = stories.length > 1 ? await run.tap(picks) : stories[0]
    const cards = story.pictures.map((w) => cardFor(w, run.rng))
    run.startClock()
    run.session.story = { setId: story.id }
    run.deps.save.session(run.session)
    run.setRoad(2 * PICTURES + 1)
    view.set({ phase: 'hear', story, cards })
    await hear(cards)
    await order(cards)
    run.newTrial()
    view.set({ phase: 'tell' })
    await run.wait(TOO_SOON_MS)
    run.session.story = { setId: story.id, told: await run.tap(ends) }
    await run.step()
    run.finish('completed')
  }

  return { view, stories, picks, nexts, taps, ends, play }
}
