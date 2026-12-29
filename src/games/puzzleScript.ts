import { cardFor, type Card } from '../engine/cards'
import { pickPuzzleWord, trayOrder, type Pieces } from '../engine/puzzle'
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
  /** The place of every piece. Pieces that look the same can trade places. */
  homes: number[]
  /** Pieces with the same number look the same. */
  looks: number[]
  solved: boolean
}

export interface Picture {
  /** Width divided by height. */
  aspect: number
  /** Which pieces look the same, when it is cut into so many in a row. */
  looks: (size: number) => number[]
}

/** The puzzle (spec §9, G4): a reward, not a test. No clock is shown, and it can't fail. */
export function createPuzzle(run: Run, load: (card: Card) => Promise<Picture>) {
  const view = createStore<PuzzleView>({ card: null, aspect: 1, size: 0, tray: [], placed: [], homes: [], looks: [], solved: false })
  /** The number of pieces that was chosen. */
  const chosen = new Inbox<Pieces>()
  let helpsUsed = 0
  let onSolved = () => {}

  function place(piece: number, home = view.get().homes[piece]): void {
    const { placed, tray, homes, solved } = view.get()
    if (solved || placed.includes(piece)) return
    const now = [...placed, piece]
    const trade = homes.map((h) => (h === home ? homes[piece] : h))
    trade[piece] = home
    view.set({ placed: now, homes: trade })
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
    const w = pickPuzzleWord(run.snapshot, run.rng)
    const card = cardFor(w, run.rng)
    const picture = await load(card)
    const pieces = await run.tap(chosen)
    if (pieces !== run.settings.puzzlePieces) run.deps.save.settings({ puzzlePieces: pieces })
    run.startClock()
    const log = (completed: boolean) =>
      run.log({
        kind: 'activity',
        wordId: w.word.id,
        imageId: card.imageId,
        puzzle: { pieces, durationMs: Math.round(run.activeMs()), helpsUsed, completed },
      })
    const solved = new Promise<boolean>((resolve) => {
      onSolved = () => resolve(true)
    })
    const size = Math.sqrt(pieces)
    const looks = picture.looks(size)
    view.set({ card, aspect: picture.aspect, size, tray: trayOrder(pieces, run.rng), homes: looks.map((_, i) => i), looks })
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
