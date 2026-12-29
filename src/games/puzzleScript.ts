import { cardFor, type Card } from '../engine/cards'
import { cut, gridFor, pickPuzzleWord, scatter, type Grid, type Pieces, type Sides, type Spot, type Table } from '../engine/puzzle'
import { pickOne } from '../engine/random'
import type { Run } from '../game/run'
import { createStore, Inbox } from '../game/store'

export interface PuzzleView {
  /** Null while the number of pieces is chosen. */
  card: Card | null
  /** Width divided by height. 0 until the picture is there. */
  aspect: number
  grid: Grid
  /** The four sides of every piece. */
  sides: Sides[]
  placed: number[]
  /** The place of every piece. Pieces that look the same and are cut the same can trade places. */
  homes: number[]
  /** Pieces with the same number look the same. */
  looks: number[]
  solved: boolean
}

export interface Picture {
  /** Width divided by height. */
  aspect: number
  /** Which pieces look the same when it is cut like this. */
  looks: (grid: Grid) => number[]
}

/** The puzzle (spec §9, G4): a reward, not a test. No clock, no limit, and it can't fail. */
export function createPuzzle(run: Run, load: (card: Card) => Promise<Picture>) {
  const view = createStore<PuzzleView>({
    card: null,
    aspect: 0,
    grid: { cols: 0, rows: 0 },
    sides: [],
    placed: [],
    homes: [],
    looks: [],
    solved: false,
  })
  /** The number of pieces that was chosen. */
  const chosen = new Inbox<Pieces>()
  let helpsUsed = 0
  let onSolved = () => {}

  /** The places that a piece fits: its own, and those of loose pieces that look and are cut just like it. */
  function placesFor(piece: number): number[] {
    const { homes, looks, sides, placed } = view.get()
    return homes.filter(
      (_, other) => !placed.includes(other) && looks[other] === looks[piece] && sides[other].every((s, i) => s === sides[piece][i]),
    )
  }

  function place(piece: number, home = view.get().homes[piece]): void {
    const { placed, homes, solved } = view.get()
    if (solved || placed.includes(piece)) return
    const now = [...placed, piece]
    const trade = homes.map((h) => (h === home ? homes[piece] : h))
    trade[piece] = home
    view.set({ placed: now, homes: trade })
    if (now.length === homes.length) onSolved()
    else void run.sound('click')
  }

  /** The parent's help: one piece finds its place. */
  function help(): void {
    const { placed, homes, solved } = view.get()
    const left = homes.map((_, i) => i).filter((p) => !placed.includes(p))
    if (solved || !left.length) return
    helpsUsed++
    place(pickOne(left, run.rng))
  }

  async function play(): Promise<void> {
    const w = pickPuzzleWord(run.snapshot, run.rng)
    const card = cardFor(w, run.rng)
    const picture = await load(card)
    view.set({ aspect: picture.aspect })
    const size = await run.tap(chosen)
    if (size !== run.settings.puzzlePieces) run.deps.save.settings({ puzzlePieces: size })
    run.startClock()
    const grid = gridFor(size, picture.aspect)
    const looks = picture.looks(grid)
    const log = (completed: boolean) =>
      run.log({
        kind: 'activity',
        wordId: w.word.id,
        imageId: card.imageId,
        puzzle: { pieces: looks.length, durationMs: Math.round(run.activeMs()), helpsUsed, completed },
      })
    const solved = new Promise<void>((resolve) => {
      onSolved = resolve
    })
    view.set({ card, grid, sides: cut(grid, run.rng), homes: looks.map((_, i) => i), looks })
    run.unfinished = () => {
      // Opened by mistake and left at once is not a puzzle that was too hard.
      if (view.get().placed.length) log(false)
    }
    await solved
    run.unfinished = null
    log(true)
    await run.sound('click')
    view.set({ solved: true })
    await run.sound('chime')
    await run.wait(300)
    await run.say(w.word.id)
    await run.wait(1500)
    run.finish('completed')
  }

  return { view, chosen, placesFor, place, help, play, pile: (t: Table): Spot[] => scatter(t, view.get().homes.length, run.rng) }
}
