import { cardFor, type Card } from '../engine/cards'
import { pickRewardWords, trayOrder, type Pieces } from '../engine/puzzle'
import { pickOne } from '../engine/random'
import { TIME_CAP_MS, type Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

export interface PuzzleView {
  /** Null while the number of pieces is chosen. */
  card: Card | null
  /** Width divided by height. */
  aspect: number
  /** Pieces in a row, and in a column. */
  size: number
  /** The pieces in the order they lie in the tray. */
  tray: number[]
  placed: number[]
  solved: boolean
}

/** The puzzle (spec §9, G4): a reward, not a test. No clock is shown, and it can't fail. */
export function createPuzzle(run: Run, aspectOf: (card: Card) => Promise<number>) {
  const view = createStore<PuzzleView>({ card: null, aspect: 1, size: 0, tray: [], placed: [], solved: false })
  /** The number of pieces that was chosen. */
  const chosen = new Inbox<Pieces>()
  let helpsUsed = 0
  let onSolved = () => {}

  function place(piece: number): void {
    const { placed, tray, solved } = view.get()
    if (solved || placed.includes(piece)) return
    const now = [...placed, piece]
    view.set({ placed: now })
    if (now.length === tray.length) onSolved()
    else void run.sound('pop')
  }

  /** The parent's help: one piece finds its place. */
  function help(): void {
    const { placed, tray, solved } = view.get()
    const left = tray.filter((p) => !placed.includes(p))
    if (solved || !left.length) return
    helpsUsed++
    place(pickOne(left, run.rng))
  }

  async function play(): Promise<void> {
    const [w] = pickRewardWords(run.snapshot, 'puzzle', 1, run.snapshot.today, run.rng)
    const card = cardFor(w, run.rng)
    const aspect = await aspectOf(card)
    const pieces = await run.tap(chosen)
    if (pieces !== run.settings.puzzlePieces) run.deps.save.settings({ puzzlePieces: pieces })
    const from = run.activeMs()
    const log = (completed: boolean) =>
      run.log({
        kind: 'activity',
        wordId: w.word.id,
        imageId: card.imageId,
        puzzle: { pieces, durationMs: Math.round(run.activeMs() - from), helpsUsed, completed },
      })
    const solved = new Promise<boolean>((resolve) => {
      onSolved = () => resolve(true)
    })
    view.set({ card, aspect, size: Math.sqrt(pieces), tray: trayOrder(pieces, run.rng) })
    run.unfinished = () => {
      // Opened by mistake and left at once is not a puzzle that was too hard.
      if (view.get().placed.length) log(false)
    }
    const completed = await Promise.race([solved, run.wait(TIME_CAP_MS - run.activeMs()).then(() => false)])
    run.unfinished = null
    log(completed)
    // At the time cap, the pieces that are left fly into place.
    view.set({ placed: view.get().tray, solved: true })
    await run.sound('chime')
    await run.wait(400)
    await run.say(w.word.id)
    await run.wait(1200)
    run.finish(completed ? 'completed' : 'time')
  }

  return { view, chosen, place, help, play }
}
