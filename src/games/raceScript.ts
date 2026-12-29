import { deal, type Card } from '../engine/cards'
import { lengthOf } from '../engine/length'
import { pickWords } from '../engine/pick'
import { shuffle } from '../engine/random'
import type { Choices } from '../game/choose'
import { needsPaints } from '../game/players'
import type { Paints, Player, Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

const OPTIONS = 3
/** The cards are seen before the word is said. */
const LOOK_MS = 450
/** A step up, and a moment to see who took it. */
const MOVE_MS = 1300
/** A wrong tap costs time: that side waits this long. */
export const LOCK_MS = 2000

export interface RaceSide extends Choices {
  /** Waits after a mistake. */
  locked: boolean
}

export interface RaceView {
  round: number
  targetId: string
  sides: Record<Player, RaceSide> | null
  /** Steps so far. */
  child: number
  parent: number
  moving: Player | null
  winner: Player | null
  childSide: 'right' | 'left'
  /** Both players have chosen a color. */
  colored: boolean
}

/** The same cards in another order: nobody finds the card by looking at the other side. */
function otherOrder(cards: Card[], target: Card, rng: () => number): Card[] {
  const place = cards.indexOf(target)
  for (;;) {
    const order = shuffle(cards, rng)
    if (order.indexOf(target) !== place) return order
  }
}

/**
 * The race (spec §9, G3): the child against the parent, at the same time. Both see
 * the same cards and hear the same word, and whoever taps it first moves a step.
 */
export function createRace(run: Run) {
  const squares = lengthOf('race', run.settings.length)
  const view = createStore<RaceView>({
    round: 0,
    targetId: '',
    sides: null,
    child: 0,
    parent: 0,
    moving: null,
    winner: null,
    childSide: run.settings.raceSide,
    colored: !needsPaints(run.settings),
  })
  const taps = new Inbox<{ who: Player; wordId: string }>()

  function update(who: Player, change: Partial<RaceSide>) {
    const { sides } = view.get()
    if (sides) view.set({ sides: { ...sides, [who]: { ...sides[who], ...change } } })
  }

  /** One word: until someone taps it. Returns who did. */
  async function playRound(target: Card, cards: Card[]): Promise<Player> {
    const round = view.get().round + 1
    const side = (order: Card[]): RaceSide => ({
      cards: order,
      targetId: target.wordId,
      dimmed: [],
      hintTarget: false,
      picked: false,
      locked: false,
    })
    const sides = { child: side(cards), parent: side(otherOrder(cards, target, run.rng)) }
    run.newTrial()
    view.set({ round, targetId: target.wordId, sides, moving: null })

    // Only the child is measured. If the parent was faster, there was no answer.
    let first: { wordId: string; heard: ReturnType<Run['heard']> } | undefined
    let attempts = 0
    const save = () =>
      run.log({
        kind: first ? 'selection' : 'activity',
        wordId: target.wordId,
        imageId: target.imageId,
        ...(first && {
          options: cards.map((c, position) => ({ ...c, position })),
          chosenWordId: first.wordId,
          chosenPosition: cards.findIndex((c) => c.wordId === first!.wordId),
          firstTryCorrect: first.wordId === target.wordId,
          attempts,
          ...first.heard,
        }),
      })
    run.unfinished = () => {
      if (first) save()
    }

    await run.wait(LOOK_MS)
    void run.say(target.wordId)
    for (;;) {
      const { who, wordId } = await run.tap(taps)
      const { locked, dimmed } = view.get().sides![who]
      if (locked || dimmed.includes(wordId)) continue
      if (who === 'child') {
        attempts++
        first ??= { wordId, heard: run.heard() }
      }
      if (wordId === target.wordId) {
        run.unfinished = null
        save()
        update(who, { picked: true })
        return who
      }
      update(who, { locked: true, dimmed: [...dimmed, wordId] })
      void run.mistake()
      void run.wait(LOCK_MS).then(() => {
        if (view.get().round === round) update(who, { locked: false })
      })
    }
  }

  async function play(): Promise<void> {
    if (!view.get().colored) run.pause('colors')
    await run.wait(0)
    const pool = run.snapshot.inPlay
    const words = pickWords(run.snapshot, squares * 2, run.rng)
    const places: number[] = []
    for (let next = 0; ; next++) {
      if (run.timeUp()) return run.finish('time')
      const { card, cards } = deal(words[next % words.length], pool, OPTIONS, places, run.rng)
      const who = await playRound(card, cards)
      const steps = view.get()[who] + 1
      view.set({ [who]: steps, moving: who })
      const { sides } = view.get()
      // Tapped before the word was over, or after a mistake: it is heard once in full, with the right card.
      const again = run.saying() || sides!.child.dimmed.length + sides!.parent.dimmed.length > 0
      await Promise.all([run.sound('chime'), run.wait(MOVE_MS)])
      if (again) await run.say(card.wordId)
      if (steps >= squares) {
        view.set({ winner: who })
        await run.wait(900)
        return run.finish('completed', who)
      }
    }
  }

  /** The players change places. */
  function swap(): void {
    const childSide = view.get().childSide === 'right' ? 'left' : 'right'
    view.set({ childSide })
    run.deps.save.settings({ raceSide: childSide })
  }

  /** The colors were chosen, before the race or in the middle of it. */
  function setColors(paints: Paints): void {
    run.setPaints(paints)
    view.set({ colored: true })
    run.resume()
  }

  return { view, taps, play, swap, setColors, squares }
}
