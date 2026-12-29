import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { DEFAULT_SETTINGS, type GameId, type Said, type Session, type Settings, type Trial } from '../db/types'
import { cardSet, NOW, seeded, snapshot, word } from '../engine/testData'
import { createFind } from '../games/findScript'
import { createMissing } from '../games/missingScript'
import { createPuzzle } from '../games/puzzleScript'
import { createRace, LOCK_MS } from '../games/raceScript'
import { createReveal } from '../games/revealScript'
import { createTeach } from '../games/teachScript'
import { createTrueFalse } from '../games/trueFalseScript'
import { Run, TIME_CAP_MS, type Player, type SoundName } from './run'

/** Plays whole games with a made-up clock, voice and player. */

const CLIP_MS = 500

beforeEach(() => {
  vi.useFakeTimers({ now: NOW })
})
afterEach(() => {
  vi.useRealTimers()
})

function setup(game: GameId, settings: Partial<Settings> = {}, options: { silent?: string[]; words?: number } = {}) {
  const names = Array.from({ length: options.words ?? 8 }, (_, i) => `w${i}`)
  const words = names.map((id, i) => word(id, i < 5 ? { knownSince: 1 } : {}))
  const saved = {
    sessions: [] as Session[],
    dropped: [] as string[],
    trials: [] as Trial[],
    stickers: [] as (Player | undefined)[],
    marked: [] as Said[],
    settings: {} as Partial<Settings>,
    sounds: [] as SoundName[],
    /** The recordings that were played. */
    said: [] as string[],
  }
  const clips = new Map(names.map((n) => [new Blob([n]), n]))
  let cut: (() => void) | null = null
  let serial = 0
  const run = new Run(
    game,
    snapshot({ words, sets: [cardSet('a', names)] }),
    { id: 'c', name: '', settings: { ...DEFAULT_SETTINGS, ...settings } },
    {
      now: Date.now,
      newId: () => `id${serial++}`,
      rng: seeded(5),
      appVersion: 'test',
      world: 'vehicles',
      play(clip) {
        cut?.()
        const said = clips.get(clip)
        if (said) saved.said.push(said)
        return new Promise((resolve) => {
          const timer = setTimeout(() => {
            cut = null
            resolve({ interrupted: false })
          }, CLIP_MS)
          cut = () => {
            clearTimeout(timer)
            cut = null
            resolve({ interrupted: true })
          }
        })
      },
      stopAudio: () => cut?.(),
      sound(name) {
        saved.sounds.push(name)
        return new Blob(['sound'])
      },
      clip: (id) => (options.silent?.includes(id) ? undefined : [...clips].find(([, n]) => n === id)?.[0]),
      save: {
        session: (s) => saved.sessions.push(s),
        dropSession: (id) => saved.dropped.push(id),
        trial: (t) => saved.trials.push(t),
        settings: (change) => Object.assign(saved.settings, change),
        said: (x) => saved.marked.push(x),
        unsaid: (id) => saved.marked.splice(saved.marked.findIndex((x) => x.id === id), 1),
        stickers: (_session, _trials, _ended, winner) => {
          saved.stickers.push(winner)
          return [{ sticker: '🚛', reason: 'perfect' }]
        },
      },
    },
  )
  /** Calls `act` every 200 ms until the run ends. */
  async function playOut(act: () => void, limitMs = 10 * 60_000) {
    for (let t = 0; t < limitMs && !run.view.get().ended; t += 200) {
      act()
      await vi.advanceTimersByTimeAsync(200)
    }
    expect(run.view.get().ended).not.toBeNull()
  }
  return { run, saved, playOut, isPlaying: () => cut !== null, end: () => saved.sessions[saved.sessions.length - 1] }
}

describe('whole runs', () => {
  test('Find: every word once, then the new and the missed ones again', async () => {
    const { run, saved, playOut, end } = setup('find')
    const game = createFind(run)
    void game.play()
    let missedOnce = false
    await playOut(() => {
      const c = game.view.get().choices
      if (!c || c.picked) return
      const wrong = c.cards.find((x) => x.wordId !== c.targetId && c.targetId === 'w0')
      if (wrong && !missedOnce && c.dimmed.length === 0) game.taps.send(wrong.wordId)
      else game.taps.send(c.targetId)
      if (c.dimmed.length) missedOnce = true
    })
    expect(end()).toMatchObject({ endedReason: 'completed' })
    expect(saved.stickers).toEqual([undefined])
    const rounds = (r: number) => saved.trials.filter((t) => t.round === r).map((t) => t.wordId).sort()
    expect(rounds(1)).toEqual(['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7'])
    expect(rounds(2)).toEqual(['w0', 'w5', 'w6', 'w7'])
    const [w0] = saved.trials.filter((t) => t.wordId === 'w0')
    expect(w0).toMatchObject({ kind: 'selection', firstTryCorrect: false, attempts: 2, audioSource: 'clip' })
    expect(w0.chosenWordId).not.toBe('w0')
    expect(w0.options!.map((o) => o.wordId)).toContain('w0')
    const { completed, results, stickers } = run.view.get().ended!
    expect({ completed, stickers }).toEqual({ completed: true, stickers: [{ sticker: '🚛', reason: 'perfect' }] })
    expect(results.filter((x) => !x.right).map((x) => x.wordId)).toEqual(['w0'])
    expect(results).toHaveLength(8)
    expect(run.timeUp()).toBe(false)
  })

  test('Teach says each word twice, and waits for a tap', async () => {
    const { run, saved, playOut } = setup('teach', {}, { words: 3 })
    const game = createTeach(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(game.view.get()).toMatchObject({ step: 1, ready: true })
    expect(saved.said).toHaveLength(2)
    await playOut(() => {
      if (game.view.get().ready) game.taps.send()
    })
    expect(saved.trials).toHaveLength(3)
    expect(saved.trials.every((t) => t.kind === 'activity' && t.firstTryCorrect === undefined)).toBe(true)
    expect(saved.said).toHaveLength(6)
  })

  test('Teach goes quiet when a tap moves on', async () => {
    const { run, saved, isPlaying } = setup('teach', {}, { words: 3 })
    const game = createTeach(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(600)
    expect(saved.said).toHaveLength(1)
    expect(isPlaying()).toBe(true)
    game.taps.send()
    await vi.advanceTimersByTimeAsync(10)
    expect(game.view.get().step).toBe(2)
    expect(isPlaying()).toBe(false)
  })

  test('Race: whoever is first moves a step, and only the answers of the child are logged', async () => {
    const { run, saved, playOut } = setup('race', { raceSquares: 4 })
    const game = createRace(run)
    void game.play()
    await playOut(() => {
      const { sides, round, targetId } = game.view.get()
      if (!sides || sides.child.picked || sides.parent.picked) return
      expect(sides.child.cards.map((c) => c.wordId).sort()).toEqual(sides.parent.cards.map((c) => c.wordId).sort())
      const place = (who: Player) => sides[who].cards.findIndex((c) => c.wordId === targetId)
      expect(place('child')).not.toBe(place('parent'))
      game.taps.send({ who: round % 3 === 0 ? 'parent' : 'child', wordId: targetId })
    })
    expect(game.view.get()).toMatchObject({ child: 4, parent: 1, winner: 'child' })
    expect(saved.stickers).toEqual(['child'])
    expect(run.view.get().ended).toMatchObject({ winner: 'child', completed: true })
    expect(saved.trials.map((t) => t.kind)).toEqual(['selection', 'selection', 'activity', 'selection', 'selection'])
  })

  test('Race: a mistake locks one side for two seconds, and the parent can win', async () => {
    const { run, saved, playOut } = setup('race', { raceSquares: 4 })
    const game = createRace(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(1500)
    const { targetId, sides } = game.view.get()
    const wrong = sides!.child.cards.find((c) => c.wordId !== targetId)!.wordId
    game.taps.send({ who: 'child', wordId: wrong })
    await vi.advanceTimersByTimeAsync(100)
    expect(game.view.get().sides!.child).toMatchObject({ locked: true, dimmed: [wrong] })
    expect(game.view.get().sides!.parent).toMatchObject({ locked: false, dimmed: [] })
    expect(saved.sounds).toEqual(['oops'])
    game.taps.send({ who: 'child', wordId: targetId })
    await vi.advanceTimersByTimeAsync(LOCK_MS - 200)
    expect(game.view.get().child).toBe(0)
    await vi.advanceTimersByTimeAsync(200)
    expect(game.view.get().sides!.child.locked).toBe(false)
    await playOut(() => {
      const { targetId, sides } = game.view.get()
      if (sides && !sides.parent.picked) game.taps.send({ who: 'parent', wordId: targetId })
    })
    expect(run.view.get().ended).toMatchObject({ winner: 'parent' })
    expect(saved.trials[0]).toMatchObject({ kind: 'selection', firstTryCorrect: false, chosenWordId: wrong, attempts: 1 })
    expect(saved.trials.slice(1).every((t) => t.kind === 'activity')).toBe(true)
  })

  test('Race: the players can change places', () => {
    const { run, saved } = setup('race')
    const game = createRace(run)
    game.swap()
    expect(game.view.get().childSide).toBe('left')
    expect(saved.settings).toEqual({ raceSide: 'left' })
  })

  test('Puzzle: solved alone, or with the parent placing pieces', async () => {
    for (const helped of [false, true]) {
      const { run, saved, playOut } = setup('puzzle')
      const game = createPuzzle(run, async () => 1.4)
      void game.play()
      await playOut(() => {
        const { card, tray, placed } = game.view.get()
        if (!card) game.chosen.send(9)
        else if (helped && placed.length < 2) game.help()
        else {
          const next = tray.find((p) => !placed.includes(p))
          if (next !== undefined) game.place(next)
        }
      })
      expect(saved.trials).toHaveLength(1)
      expect(saved.trials[0].puzzle).toMatchObject({ pieces: 9, completed: true, helpsUsed: helped ? 2 : 0 })
      expect(saved.settings).toEqual({ puzzlePieces: 9 })
      expect(saved.said).toHaveLength(1)
    }
  })

  test('Puzzle: at the time cap the rest falls into place', async () => {
    const { run, saved, playOut, end } = setup('puzzle')
    const game = createPuzzle(run, async () => 1)
    void game.play()
    await playOut(() => {
      if (!game.view.get().card) game.chosen.send(4)
    })
    expect(saved.trials[0].puzzle).toMatchObject({ completed: false })
    expect(game.view.get()).toMatchObject({ solved: true })
    expect(end()).toMatchObject({ endedReason: 'time' })
    expect(end().activeMs).toBeGreaterThanOrEqual(TIME_CAP_MS)
    expect(end().activeMs).toBeLessThan(300_000)
  })

  test('Reveal: three cards', async () => {
    const { run, saved, playOut } = setup('reveal')
    const game = createReveal(run)
    void game.play()
    let share = 0
    let step = 0
    await playOut(() => {
      if (game.view.get().step !== step) [share, step] = [0, game.view.get().step]
      game.rubbed.send((share += 0.2))
    })
    expect(saved.trials.map((t) => t.reveal!.completed)).toEqual([true, true, true])
    expect(new Set(saved.trials.map((t) => t.wordId)).size).toBe(3)
  })

  test('True/False: eight answers about known words, kept apart from choosing', async () => {
    const { run, saved, playOut } = setup('truefalse')
    const game = createTrueFalse(run)
    void game.play()
    await playOut(() => {
      const { expected, trial, missed } = game.view.get()
      game.taps.send(trial === 1 && !missed ? !expected : expected)
    })
    expect(saved.trials).toHaveLength(8)
    expect(saved.trials.every((t) => t.kind === 'judgment')).toBe(true)
    expect(saved.trials.map((t) => t.firstTryCorrect)).toEqual([false, ...Array(7).fill(true)])
    for (const { tf } of saved.trials) {
      expect(tf!.cardWordId === tf!.audioWordId).toBe(tf!.expected)
      expect(['w0', 'w1', 'w2', 'w3', 'w4']).toContain(tf!.audioWordId)
    }
  })

  test("What's missing: five rounds, and a fourth card after three right answers", async () => {
    const { run, saved, playOut } = setup('missing')
    const game = createMissing(run)
    void game.play()
    const boards: number[] = []
    await playOut(() => {
      const { choices, round, board, coveredId } = game.view.get()
      boards[round] = board.length
      if (!choices || choices.picked) return
      expect(coveredId).toBe(choices.targetId)
      expect(choices.cards.filter((c) => board.some((b) => b.wordId === c.wordId))).toHaveLength(1)
      game.taps.send(choices.targetId)
    })
    expect(boards.slice(1)).toEqual([3, 3, 3, 4, 4])
    expect(saved.trials).toHaveLength(5)
    expect(saved.trials.every((t) => t.kind === 'selection' && t.firstTryCorrect)).toBe(true)
    expect(new Set(saved.trials.map((t) => t.wordId)).size).toBe(5)
    // Every card is named when it is dealt, and the answer once more.
    expect(saved.said).toHaveLength(3 + 3 + 3 + 4 + 4 + 5)
  })
})

describe('a run', () => {
  test('stops for a pause, and does not count the time', async () => {
    const { run, saved } = setup('find')
    const game = createFind(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(600) // The word has started.
    expect(saved.said).toHaveLength(1)
    run.pause('away')
    await vi.advanceTimersByTimeAsync(60_000)
    expect(run.activeMs()).toBe(600)
    expect(saved.said).toHaveLength(1)
    run.resume()
    await vi.advanceTimersByTimeAsync(100)
    // Cut off in the middle, so it's said again.
    expect(saved.said).toHaveLength(2)
    expect(saved.said[1]).toBe(saved.said[0])
    await vi.advanceTimersByTimeAsync(CLIP_MS + 300)
    game.taps.send(game.view.get().choices!.targetId)
    await vi.advanceTimersByTimeAsync(0)
    expect(saved.trials[0].responseMs).toBe(400)
  })

  test('waits the full time even when it is paused in the middle', async () => {
    const { run } = setup('find')
    let done = false
    void run.wait(1000).then(() => (done = true))
    await vi.advanceTimersByTimeAsync(700)
    run.pause('menu')
    await vi.advanceTimersByTimeAsync(5000)
    run.resume()
    await vi.advanceTimersByTimeAsync(250)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(100)
    expect(done).toBe(true)
  })

  test('left before anything was played leaves no trace', async () => {
    const { run, saved } = setup('find')
    const game = createFind(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(300)
    run.pause('menu')
    run.quit()
    expect(run.view.get()).toMatchObject({ ended: { played: false }, paused: false })
    expect(saved).toMatchObject({ dropped: [run.session.id], trials: [], stickers: [] })
  })

  test('ended by the parent keeps the mistake that was just made', async () => {
    const { run, saved, end } = setup('find')
    const game = createFind(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(1500)
    const c = game.view.get().choices!
    game.taps.send(c.cards.find((x) => x.wordId !== c.targetId)!.wordId)
    await vi.advanceTimersByTimeAsync(100)
    run.pause('menu')
    run.quit()
    expect(saved.trials).toHaveLength(1)
    expect(saved.trials[0]).toMatchObject({ firstTryCorrect: false, attempts: 1 })
    expect(end()).toMatchObject({ endedReason: 'parent' })
    expect(run.view.get().ended).toMatchObject({ played: true, completed: false, results: [{ right: false }] })
    // Nothing goes on behind the end screen.
    await vi.advanceTimersByTimeAsync(60_000)
    expect(saved.trials).toHaveLength(1)
  })

  test('shows the parent a word that has no recording, and logs no response time', async () => {
    const { run, saved } = setup('find', {}, { silent: Array.from({ length: 8 }, (_, i) => `w${i}`) })
    const game = createFind(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(2500)
    const { targetId } = game.view.get().choices!
    expect(run.view.get().sayNow).toBe(targetId)
    expect(run.canReplay(targetId)).toBe(false)
    game.taps.send(targetId)
    await vi.advanceTimersByTimeAsync(0)
    expect(saved.trials[0]).toMatchObject({ audioSource: 'silent' })
    expect(saved.trials[0].responseMs).toBeUndefined()
  })

  test('counts replays, and measures from the last one', async () => {
    const { run, saved } = setup('find')
    const game = createFind(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(2000)
    const { targetId } = game.view.get().choices!
    run.replay(targetId)
    await vi.advanceTimersByTimeAsync(CLIP_MS + 700)
    game.taps.send(targetId)
    await vi.advanceTimersByTimeAsync(0)
    expect(saved.trials[0]).toMatchObject({ replays: 1, responseMs: 700 })
  })

  test('takes no new trial after the time cap', async () => {
    const { run, playOut, end } = setup('find', { findWordsPerRun: 8 })
    const game = createFind(run)
    void game.play()
    let t = 0
    await playOut(() => {
      const c = game.view.get().choices
      if (c && !c.picked && (t += 200) % 50_000 === 0) game.taps.send(c.targetId)
    })
    expect(end()).toMatchObject({ endedReason: 'time' })
  })

  test('after a mistake, a low sound and then the word again', async () => {
    const { run, saved } = setup('find')
    const game = createFind(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(2000)
    const { cards, targetId } = game.view.get().choices!
    const wrong = cards.filter((c) => c.wordId !== targetId).map((c) => c.wordId)
    game.taps.send(wrong[0])
    await vi.advanceTimersByTimeAsync(CLIP_MS + 100)
    expect(saved.sounds).toEqual(['oops'])
    expect(saved.said).toEqual([targetId, targetId])
    expect(game.view.get().choices).toMatchObject({ dimmed: [wrong[0]], hintTarget: false })
    game.taps.send(wrong[1])
    await vi.advanceTimersByTimeAsync(100)
    expect(game.view.get().choices!.hintTarget).toBe(true)
    // The right answer comes before the word was repeated, so it is said only once more.
    game.taps.send(targetId)
    await vi.advanceTimersByTimeAsync(2 * CLIP_MS + 100)
    expect(saved.sounds).toEqual(['oops', 'oops', 'chime'])
    expect(saved.said).toEqual([targetId, targetId, targetId])
  })

  test('at the end, a word that was said is marked and unmarked', async () => {
    const { run, saved } = setup('teach', {}, { words: 1 })
    const game = createTeach(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(5000)
    run.quit()
    run.toggleSaid('w0')
    expect(run.view.get().said).toEqual(['w0'])
    expect(saved.marked).toMatchObject([{ childId: 'c', wordId: 'w0', sessionId: run.session.id }])
    run.toggleSaid('w0')
    expect(saved.marked).toEqual([])
  })
})
