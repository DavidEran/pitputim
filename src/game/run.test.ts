import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { DEFAULT_SETTINGS, type GameId, type NamingEvent, type Session, type Settings, type Trial } from '../db/types'
import { cardSet, NOW, seeded, snapshot, word } from '../engine/testData'
import { createFind } from '../games/findScript'
import { createMissing } from '../games/missingScript'
import { createPuzzle } from '../games/puzzleScript'
import { createRace } from '../games/raceScript'
import { createReveal } from '../games/revealScript'
import { createTeach } from '../games/teachScript'
import { createTrueFalse } from '../games/trueFalseScript'
import { Run, TIME_CAP_MS } from './run'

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
    namings: [] as NamingEvent[],
    stickers: 0,
    said: [] as string[],
  }
  const clips = new Map(names.map((n) => [new Blob([n]), n]))
  let cut: (() => void) | null = null
  let serial = 0
  const run = new Run(
    game,
    snapshot({ words, sets: [cardSet('a', names)] }),
    { id: 'c', gender: 'girl', settings: { ...DEFAULT_SETTINGS, ...settings } },
    {
      now: Date.now,
      newId: () => `id${serial++}`,
      rng: seeded(5),
      appVersion: 'test',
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
      sound: () => new Blob(['sound']),
      clip: (id) => (options.silent?.includes(id) ? undefined : [...clips].find(([, n]) => n === id)?.[0]),
      save: {
        session: (s) => saved.sessions.push(s),
        dropSession: (id) => saved.dropped.push(id),
        trial: (t) => saved.trials.push(t),
        naming: (n) => saved.namings.push(n),
        sticker: () => {
          saved.stickers++
          return '🚛'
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
    expect(saved.stickers).toBe(1)
    const rounds = (r: number) => saved.trials.filter((t) => t.round === r).map((t) => t.wordId).sort()
    expect(rounds(1)).toEqual(['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7'])
    expect(rounds(2)).toEqual(['w0', 'w5', 'w6', 'w7'])
    const [w0] = saved.trials.filter((t) => t.wordId === 'w0')
    expect(w0).toMatchObject({ kind: 'selection', firstTryCorrect: false, attempts: 2, audioSource: 'clip' })
    expect(w0.chosenWordId).not.toBe('w0')
    expect(w0.options!.map((o) => o.wordId)).toContain('w0')
    // One naming moment per word, however often it comes up.
    expect(saved.namings.map((n) => n.wordId).sort()).toEqual(rounds(1))
    expect(run.timeUp()).toBe(false)
  })

  test('Teach says each word before naming it, and a tap moves on', async () => {
    const { run, saved, playOut } = setup('teach', {}, { words: 3 })
    const game = createTeach(run)
    void game.play()
    await playOut(() => {
      if (game.view.get().step === 2) game.taps.send()
    })
    expect(saved.trials).toHaveLength(3)
    expect(saved.trials.every((t) => t.kind === 'activity' && t.firstTryCorrect === undefined)).toBe(true)
    expect(saved.namings).toHaveLength(2)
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

  test('Race: the child wins, and the parent turns are not logged', async () => {
    const { run, saved, playOut } = setup('race', { raceSquares: 4 })
    const game = createRace(run)
    void game.play()
    let parentTurns = 0
    await playOut(() => {
      const { choices: c, turn } = game.view.get()
      if (!c || c.picked) return
      if (turn === 'parent' && !c.dimmed.length) parentTurns++
      game.taps.send(turn === 'child' ? c.targetId : c.cards.find((x) => x.wordId !== c.targetId)!.wordId)
    })
    expect(game.view.get()).toMatchObject({ child: 4, parent: 0 })
    expect(parentTurns).toBeGreaterThan(0)
    expect(saved.trials).toHaveLength(4)
    expect(saved.namings).toHaveLength(0)
  })

  test('Puzzle: solved alone, or with the parent placing pieces', async () => {
    for (const helped of [false, true]) {
      const { run, saved, playOut } = setup('puzzle')
      const game = createPuzzle(run, async () => 1.4)
      void game.play()
      await playOut(() => {
        const { tray, placed } = game.view.get()
        if (helped && placed.length < 2) game.help()
        else {
          const next = tray.find((p) => !placed.includes(p))
          if (next !== undefined) game.place(next)
        }
      })
      expect(saved.trials).toHaveLength(1)
      expect(saved.trials[0].puzzle).toMatchObject({ pieces: 4, completed: true, helpsUsed: helped ? 2 : 0 })
      expect(saved.namings).toHaveLength(1)
    }
  })

  test('Puzzle: at the time cap the rest falls into place', async () => {
    const { run, saved, playOut, end } = setup('puzzle')
    const game = createPuzzle(run, async () => 1)
    void game.play()
    await playOut(() => {})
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
    const hints = new Set<string>()
    await playOut(() => {
      const { choices, round, board, coveredId } = game.view.get()
      boards[round] = board.length
      hints.add(run.view.get().hint)
      if (!choices || choices.picked) return
      expect(coveredId).toBe(choices.targetId)
      expect(choices.cards.filter((c) => board.some((b) => b.wordId === c.wordId))).toHaveLength(1)
      game.taps.send(choices.targetId)
    })
    expect(boards.slice(1)).toEqual([3, 3, 3, 4, 4])
    expect(saved.trials).toHaveLength(5)
    expect(saved.trials.every((t) => t.kind === 'selection' && t.firstTryCorrect)).toBe(true)
    expect(new Set(saved.trials.map((t) => t.wordId)).size).toBe(5)
    expect(hints).toContain('עצמי עיניים!')
    expect(saved.namings).toHaveLength(0)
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
    expect(run.view.get()).toMatchObject({ ended: {}, paused: false })
    expect(saved).toMatchObject({ dropped: [run.session.id], trials: [], stickers: 0 })
  })

  test('ended by the parent keeps the mistake that was just made, and earns a sticker', async () => {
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
    expect(run.view.get().ended).toEqual({ sticker: '🚛' })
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
    expect(run.view.get().hint).toBe(targetId)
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

  test('skips the wait when the parent taps the card', async () => {
    const { run, saved } = setup('teach', { namingPauseMs: 5000 }, { words: 1 })
    void run.naming({ wordId: 'w0', imageId: 'w0-image' })
    await vi.advanceTimersByTimeAsync(500)
    run.namingTap.send()
    await vi.advanceTimersByTimeAsync(10)
    expect(run.view.get().naming?.phase).toBe('say')
    expect(saved.namings[0]).toMatchObject({ skippedByParent: true })
  })
})
