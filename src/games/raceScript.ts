import { cardFor, layOut, nextPosition, pickDistractors } from '../engine/cards'
import { pickWords } from '../engine/pick'
import { choose, type Choices } from '../game/choose'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const OPTIONS = 3
const MOVE_MS = 950

export interface RaceView {
  turn: 'child' | 'parent'
  turnNumber: number
  choices: Choices | null
  child: number
  parent: number
  moving: 'child' | 'parent' | null
}

/**
 * The race (spec §9, G3): turns, with no clock and no speed. The child moves on
 * every turn and goes first, so the child always wins.
 */
export function createRace(run: Run) {
  const squares = run.settings.raceSquares
  const view = createStore<RaceView>({ turn: 'child', turnNumber: 0, choices: null, child: 0, parent: 0, moving: null })
  const taps = new Inbox<string>()

  async function move(who: 'child' | 'parent') {
    view.set({ [who]: view.get()[who] + 1, moving: who })
    await Promise.all([run.sound('drive'), run.wait(MOVE_MS)])
    view.set({ moving: null })
  }

  async function play(): Promise<void> {
    const pool = run.snapshot.inPlay
    const words = pickWords(run.snapshot, squares * 2, run.rng)
    const places: number[] = []
    let next = 0

    const deal = (turn: RaceView['turn']) => {
      const target = words[next++ % words.length]
      const size = Math.min(OPTIONS, pool.length)
      const place = nextPosition(places, size, run.rng)
      places.push(place)
      const card = cardFor(target, run.rng)
      const others = pickDistractors(target, pool, size - 1, run.rng).map((w) => cardFor(w, run.rng))
      view.set({ turn, turnNumber: view.get().turnNumber + 1, choices: null })
      return { card, cards: layOut(card, others, place) }
    }
    const show = (choices: Choices) => view.set({ choices })

    for (;;) {
      if (run.timeUp()) return run.finish('time')
      const mine = deal('child')
      await choose(run, taps, show, mine.cards, mine.card)
      await move('child')
      if (view.get().child >= squares) break

      // The parent may miss on purpose: a wrong card passes the turn.
      const theirs = deal('parent')
      run.newTrial()
      run.view.set({ hint: 'התור שלך' })
      const choices: Choices = {
        cards: theirs.cards,
        targetId: theirs.card.wordId,
        dimmed: [],
        hintTarget: false,
        picked: false,
      }
      show(choices)
      await run.wait(450)
      void run.say(theirs.card.wordId)
      const picked = await run.tap(taps)
      run.view.set({ hint: '' })
      if (picked === theirs.card.wordId) {
        show({ ...choices, picked: true })
        await run.sound('chime')
        await move('parent')
      } else {
        show({ ...choices, dimmed: [picked] })
        await run.wait(900)
      }
    }
    await run.wait(700)
    run.finish('completed')
  }

  return { view, taps, play, squares }
}
