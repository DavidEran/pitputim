import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { DEFAULT_SETTINGS, type GameId, type Session, type Settings, type Trial, type WordKind } from '../db/types'
import { shortageOf } from '../engine/menu'
import type { Grid } from '../engine/puzzle'
import { cardSet, NOW, seeded, snapshot, storySet, storyWords, word } from '../engine/testData'
import { createBubbles } from '../games/bubblesScript'
import { createFind } from '../games/findScript'
import { createLight } from '../games/lightScript'
import { createMemory, type Pairs } from '../games/memoryScript'
import { createMissing } from '../games/missingScript'
import { createPuzzle } from '../games/puzzleScript'
import { createRace, LOCK_MS } from '../games/raceScript'
import { createPeek, quickFind } from '../games/peekScript'
import { createSort } from '../games/sortScript'
import { createStory } from '../games/storyScript'
import { createTeach } from '../games/teachScript'
import { createTrueFalse } from '../games/trueFalseScript'
import type { Choices } from './choose'
import { Run, THINK_MS, TIME_CAP_MS, type Player, type SoundName, type Winner } from './run'

/** Plays whole games with a made-up clock, voice and player. */

const CLIP_MS = 500

beforeEach(() => {
  vi.useFakeTimers({ now: NOW })
})
afterEach(() => {
  vi.useRealTimers()
})

function setup(game: GameId, settings: Partial<Settings> = {}, options: { silent?: string[]; words?: number; known?: number; kinds?: WordKind[]; seed?: number; stories?: string[] } = {}) {
  const names = Array.from({ length: options.words ?? 8 }, (_, i) => `w${i}`)
  const words = names.map((id, i) => word(id, { ...(i < (options.known ?? 5) && { knownSince: 1 }), kind: options.kinds?.[i % 2] }))
  const saved = {
    sessions: [] as Session[],
    dropped: [] as string[],
    trials: [] as Trial[],
    stickers: [] as (Winner | undefined)[],
    /** The stickers that the parent gave. */
    gifts: 0,
    settings: {} as Partial<Settings>,
    sounds: [] as SoundName[],
    /** The recordings that were played. */
    said: [] as string[],
  }
  const stories = options.stories ?? []
  const told = stories.flatMap((id) => storyWords(id))
  const clips = new Map([...names, ...told.map((w) => w.id)].map((n) => [new Blob([n]), n]))
  let cut: (() => void) | null = null
  let serial = 0
  const run = new Run(
    game,
    snapshot({ words: [...words, ...told], sets: [cardSet('a', names), ...stories.map((id) => storySet(id))] }),
    { id: 'c', name: '', settings: { ...DEFAULT_SETTINGS, paint: 'green', rivalPaint: 'orange', ...settings } },
    {
      now: Date.now,
      newId: () => `id${serial++}`,
      rng: seeded(options.seed ?? 5),
      appVersion: 'test',
      racer: 'vehicles',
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
        gift: () => {
          saved.gifts++
          return { sticker: '🚒', reason: 'parent' }
        },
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
  test('Find: five words, then the missed one again and the new ones', async () => {
    const { run, saved, playOut, end } = setup('find')
    const game = createFind(run)
    void game.play()
    let missedOnce = false
    await playOut(() => {
      const c = game.view.get().choices
      if (!c || c.picked) return
      const wrong = c.cards.find((x) => x.wordId !== c.targetId)!
      if (!missedOnce && c.dimmed.length === 0) game.taps.send(wrong.wordId)
      else game.taps.send(c.targetId)
      if (c.dimmed.length) missedOnce = true
    })
    expect(end()).toMatchObject({ endedReason: 'completed' })
    expect(saved.stickers).toEqual([undefined])
    const rounds = (r: number) => saved.trials.filter((t) => t.round === r).map((t) => t.wordId)
    expect(new Set(rounds(1)).size).toBe(5)
    expect(rounds(2)).toHaveLength(3)
    const [first] = saved.trials
    expect(first).toMatchObject({ kind: 'selection', firstTryCorrect: false, attempts: 2, audioSource: 'clip' })
    expect(first.chosenWordId).not.toBe(first.wordId)
    expect(first.options!.map((o) => o.wordId)).toContain(first.wordId)
    expect(rounds(2)).toContain(first.wordId)
    expect(run.view.get().road).toEqual({ length: 8, done: 8 })
    const { completed, results, stickers } = run.view.get().ended!
    expect({ completed, stickers }).toEqual({ completed: true, stickers: [{ sticker: '🚛', reason: 'perfect' }] })
    expect(results.filter((x) => !x.right).map((x) => x.wordId)).toEqual([first.wordId])
    expect(run.timeUp()).toBe(false)
  })

  test('the length of a game is one setting, and the road shows it', async () => {
    const lengths = { find: [createFind, 14], light: [createLight, 14], bubbles: [createBubbles, 14], missing: [createMissing, 8] } as const
    for (const [id, [create, length]] of Object.entries(lengths)) {
      const { run, saved, playOut, end } = setup(id as GameId, { length: 14 }, { words: 10, known: 10 })
      const game = create(run)
      void game.play()
      let before = 0
      await playOut(() => {
        const { done } = run.view.get().road
        // One step at a time, and only after a question.
        expect(done - before).toBeLessThanOrEqual(1)
        expect(done).toBeLessThanOrEqual(saved.trials.length)
        before = done
        const c = game.view.get().choices
        if (c && !c.picked) game.taps.send(c.targetId)
      })
      expect(saved.trials).toHaveLength(length)
      expect(run.view.get().road).toEqual({ length, done: length })
      expect(end()).toMatchObject({ endedReason: 'completed' })
    }
  })

  test('waiting for a child who talks never ends a game with a road', async () => {
    const { run, playOut, end } = setup('find')
    const game = createFind(run)
    void game.play()
    let t = 0
    await playOut(() => {
      const c = game.view.get().choices
      if (c && !c.picked && (t += 200) % 60_000 === 0) game.taps.send(c.targetId)
    }, 30 * 60_000)
    expect(end()).toMatchObject({ endedReason: 'completed' })
    expect(end().activeMs).toBeGreaterThan(TIME_CAP_MS)
  })

  test('Teach says a new word twice, and waits for a tap', async () => {
    const { run, saved, playOut } = setup('teach', {}, { words: 3, known: 0 })
    const game = createTeach(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(game.view.get()).toMatchObject({ step: 1, phase: 'ready' })
    expect(saved.said).toHaveLength(2)
    await playOut(() => {
      if (game.view.get().phase === 'ready') game.taps.send()
    })
    expect(saved.trials).toHaveLength(3)
    expect(saved.trials.every((t) => t.kind === 'activity' && t.firstTryCorrect === undefined)).toBe(true)
    expect(saved.said).toHaveLength(6)
  })

  test('Teach: a word that was met before waits for a tap, however long it takes', async () => {
    const { run, saved, isPlaying } = setup('teach', {}, { words: 2, known: 2 })
    const game = createTeach(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(game.view.get()).toMatchObject({ step: 1, phase: 'quiet' })
    expect(saved.said).toEqual([])
    game.taps.send()
    await vi.advanceTimersByTimeAsync(10)
    expect(game.view.get()).toMatchObject({ step: 1, phase: 'saying' })
    expect(isPlaying()).toBe(true)
    // Once, and then the card stays until the next tap.
    await vi.advanceTimersByTimeAsync(20_000)
    expect(game.view.get()).toMatchObject({ step: 1, phase: 'ready' })
    expect(saved.said).toHaveLength(1)
    game.taps.send()
    await vi.advanceTimersByTimeAsync(20_000)
    expect(game.view.get()).toMatchObject({ step: 2, phase: 'quiet' })
    expect(saved.said).toHaveLength(1)
  })

  test('Teach: with the setting, a word that was met before also comes by itself', async () => {
    const { run, saved, isPlaying } = setup('teach', { teachSays: 'auto' }, { words: 3, known: 3 })
    const game = createTeach(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(THINK_MS - 100)
    expect(game.view.get()).toMatchObject({ step: 1, phase: 'quiet' })
    expect(saved.said).toEqual([])
    // Then the word comes by itself, once.
    await vi.advanceTimersByTimeAsync(5000)
    expect(game.view.get()).toMatchObject({ step: 1, phase: 'ready' })
    expect(saved.said).toHaveLength(1)
    game.taps.send()
    await vi.advanceTimersByTimeAsync(1000)
    expect(game.view.get()).toMatchObject({ step: 2, phase: 'quiet' })
    // A tap in the quiet says the word. A second one, right after it, does not skip the card.
    game.taps.send()
    await vi.advanceTimersByTimeAsync(200)
    game.taps.send()
    await vi.advanceTimersByTimeAsync(10)
    expect(game.view.get()).toMatchObject({ step: 2, phase: 'saying' })
    expect(isPlaying()).toBe(true)
    // Nor does a double tap on the arrow end the quiet of the next one.
    await vi.advanceTimersByTimeAsync(5000)
    game.taps.send()
    await vi.advanceTimersByTimeAsync(200)
    game.taps.send()
    await vi.advanceTimersByTimeAsync(1000)
    expect(game.view.get()).toMatchObject({ step: 3, phase: 'quiet' })
  })

  test('Teach goes quiet when a tap moves on', async () => {
    const { run, saved, isPlaying } = setup('teach', {}, { words: 3, known: 0 })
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
    const { run, saved, playOut, isPlaying } = setup('race', { length: 6 })
    const game = createRace(run)
    void game.play()
    await playOut(() => {
      const { sides, round, targetId } = game.view.get()
      if (!sides || sides.child.picked || sides.parent.picked || isPlaying()) return
      expect(sides.child.cards.map((c) => c.wordId).sort()).toEqual(sides.parent.cards.map((c) => c.wordId).sort())
      const place = (who: Player) => sides[who].cards.findIndex((c) => c.wordId === targetId)
      expect(place('child')).not.toBe(place('parent'))
      game.taps.send({ who: round % 3 === 0 ? 'parent' : 'child', wordId: targetId })
    })
    // A right answer moves on at once, and does not say the word again.
    expect(saved.said).toHaveLength(5)
    expect(game.view.get()).toMatchObject({ child: 4, parent: 1, winner: 'child' })
    expect(saved.stickers).toEqual(['child'])
    expect(run.view.get().ended).toMatchObject({ winner: 'child', completed: true })
    expect(saved.trials.map((t) => t.kind)).toEqual(['selection', 'selection', 'activity', 'selection', 'selection'])
  })

  test('Race: a mistake locks one side for two seconds, and the parent can win', async () => {
    const { run, saved, playOut } = setup('race', { length: 6 })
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
    // After a mistake the word is heard once more with the right card, whoever tapped it.
    expect(saved.said.filter((id) => id === targetId)).toHaveLength(2)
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

  test('Race: it starts when both players have a color, and they can change it later', async () => {
    const { run, saved } = setup('race', { paint: 'blue', rivalPaint: undefined })
    const game = createRace(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(run.view.get().paused).toBe('colors')
    expect(saved.said).toEqual([])
    game.setColors({ child: 'pink', parent: 'blue' })
    expect(saved.settings).toEqual({ paint: 'pink', rivalPaint: 'blue' })
    await vi.advanceTimersByTimeAsync(1000)
    expect(run.view.get()).toMatchObject({ paused: false, paints: { child: 'pink', parent: 'blue' } })
    expect(saved.said).toHaveLength(1)

    const again = setup('race', { paint: 'pink', rivalPaint: 'blue' })
    void createRace(again.run).play()
    await vi.advanceTimersByTimeAsync(1000)
    expect(again.run.view.get().paused).toBe(false)
    expect(again.saved.said).toHaveLength(1)
  })

  /** Every piece looks different, unless `looks` says otherwise. */
  const picture =
    (aspect: number, looks = ({ cols, rows }: Grid) => Array.from({ length: cols * rows }, (_, i) => i)) =>
    async () => ({ aspect, looks })

  test('Puzzle: two pieces trade places only if they look the same and are cut the same', async () => {
    let traded = 0
    let refused = 0
    for (let seed = 1; seed < 40; seed++) {
      const { run } = setup('puzzle', {}, { seed })
      // All the pieces look the same.
      const game = createPuzzle(run, picture(1, () => new Array(16).fill(0)))
      void game.play()
      await vi.advanceTimersByTimeAsync(100)
      game.chosen.send(16)
      await vi.advanceTimersByTimeAsync(100)
      const { sides } = game.view.get()
      const same = (a: number, b: number) => String(sides[a]) === String(sides[b])
      for (let piece = 0; piece < 16; piece++) {
        expect(game.placesFor(piece)).toEqual(sides.map((_, i) => i).filter((i) => same(i, piece)))
      }
      const twin = game.placesFor(5).find((h) => h !== 5)
      if (twin === undefined) {
        refused++
        continue
      }
      traded++
      game.place(5, twin)
      expect(game.view.get().homes[5]).toBe(twin)
      expect(game.view.get().homes[twin]).toBe(5)
      expect(game.placesFor(twin)).toContain(5)
      expect(game.placesFor(twin)).not.toContain(twin)
    }
    expect(traded).toBeGreaterThan(0)
    expect(refused).toBeGreaterThan(0)
  })

  test('Puzzle: solved alone, or with the parent placing pieces', async () => {
    for (const helped of [false, true]) {
      const { run, saved, playOut } = setup('puzzle')
      const game = createPuzzle(run, picture(1.4))
      void game.play()
      await playOut(() => {
        const { card, homes, placed } = game.view.get()
        if (!card) game.chosen.send(9)
        else if (helped && placed.length < 2) game.help()
        else {
          const next = homes.findIndex((_, p) => !placed.includes(p))
          if (next >= 0) game.place(next)
        }
      })
      expect(saved.trials).toHaveLength(1)
      // A wide picture gets one more column.
      expect(saved.trials[0].puzzle).toMatchObject({ pieces: 12, completed: true, helpsUsed: helped ? 2 : 0 })
      expect(saved.settings).toEqual({ puzzlePieces: 9 })
      expect(saved.said).toHaveLength(1)
      expect(saved.sounds.filter((s) => s === 'click')).toHaveLength(12)
    }
  })

  test('Puzzle: nobody finishes it for the child, however long it takes', async () => {
    const { run, saved, end } = setup('puzzle')
    const game = createPuzzle(run, picture(1))
    void game.play()
    await vi.advanceTimersByTimeAsync(100)
    game.chosen.send(4)
    await vi.advanceTimersByTimeAsync(100)
    game.place(0)
    await vi.advanceTimersByTimeAsync(20 * 60_000)
    expect(game.view.get()).toMatchObject({ solved: false, placed: [0] })
    run.quit()
    expect(end()).toMatchObject({ endedReason: 'parent' })
    expect(saved.trials[0].puzzle).toMatchObject({ completed: false })
  })

  test('The flashlight: two walls, and pictures that were found are not in question any more', async () => {
    const { run, saved, playOut, end } = setup('light')
    const game = createLight(run)
    void game.play()
    let missed = false
    await playOut(() => {
      const { choices: c, places, found } = game.view.get()
      if (!c || c.picked) return
      expect(places).toHaveLength(6)
      expect(c.cards.map((x) => x.wordId)).toEqual(places.map((x) => x.wordId).filter((id) => !found.includes(id)))
      if (!missed && !c.dimmed.length) return game.taps.send(c.cards.find((x) => x.wordId !== c.targetId)!.wordId)
      missed = true
      game.taps.send(c.targetId)
    })
    expect(end()).toMatchObject({ endedReason: 'completed' })
    expect(saved.trials.map((t) => t.options!.length)).toEqual([6, 5, 4, 3, 6, 5, 4, 3])
    expect(new Set(saved.trials.map((t) => t.wordId)).size).toBe(8)
    expect(saved.trials.filter((t) => !t.firstTryCorrect)).toHaveLength(1)
    expect(saved.trials.every((t) => t.kind === 'selection')).toBe(true)
  })

  test('Bubbles: eight words, each one among four different pictures', async () => {
    for (const words of [8, 3]) {
      const { run, saved, playOut, isPlaying } = setup('bubbles', {}, { words })
      const game = createBubbles(run)
      void game.play()
      await playOut(() => {
        const { choices: c, bubbles } = game.view.get()
        if (!c || c.picked || isPlaying()) return
        // It takes a while to come up, so the newest bubble is never the answer.
        const newest = Math.max(...bubbles.map((b) => b.id))
        if (newest >= bubbles.length) expect(bubbles.find((b) => b.card.wordId === c.targetId)!.id).toBeLessThan(newest)
        game.taps.send(c.targetId)
      })
      // With three words, each of them is asked twice.
      const count = Math.min(8, 2 * words)
      expect(saved.trials).toHaveLength(count)
      expect(new Set(saved.trials.map((t) => t.wordId)).size).toBe(words)
      for (const t of saved.trials) {
        expect(t).toMatchObject({ kind: 'selection', firstTryCorrect: true })
        expect(new Set(t.options!.map((o) => o.wordId)).size).toBe(Math.min(4, words))
      }
      expect(saved.sounds.filter((s) => s === 'pop')).toHaveLength(count)
      // Once each: a bubble that popped does not say its word again.
      expect(saved.said).toHaveLength(count)
    }
  })

  test('Bubbles and Race: a word that the tap cut off is heard once in full', async () => {
    const bubbles = setup('bubbles')
    const pop = createBubbles(bubbles.run)
    void pop.play()
    await vi.advanceTimersByTimeAsync(600)
    expect(bubbles.isPlaying()).toBe(true)
    const { targetId } = pop.view.get().choices!
    pop.taps.send(targetId)
    await vi.advanceTimersByTimeAsync(1200)
    expect(bubbles.saved.said).toEqual([targetId, targetId])

    const { run, saved, isPlaying } = setup('race')
    const race = createRace(run)
    void race.play()
    await vi.advanceTimersByTimeAsync(600)
    expect(isPlaying()).toBe(true)
    const asked = race.view.get().targetId
    race.taps.send({ who: 'child', wordId: asked })
    await vi.advanceTimersByTimeAsync(1500)
    expect(saved.said).toEqual([asked, asked])
  })

  test('Who is hiding: no guess before something is seen, and no word before it is found', async () => {
    const { run, saved, playOut } = setup('peek')
    const game = createPeek(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(1000)
    const { targetId, cards } = game.view.get().choices!
    game.guess(targetId)
    await vi.advanceTimersByTimeAsync(100)
    expect(game.view.get().choices!.picked).toBe(false)
    game.uncover(4)
    game.uncover(4)
    game.uncover(0)
    expect(game.view.get().open).toEqual([4, 0])
    game.guess(cards.find((c) => c.wordId !== targetId)!.wordId)
    await vi.advanceTimersByTimeAsync(2000)
    expect(saved.said).toEqual([])
    game.uncover(1)
    await playOut(() => {
      const { open, choices } = game.view.get()
      if (!open.length) game.uncover(2)
      else game.guess(choices!.targetId)
    })
    expect(saved.trials).toHaveLength(5)
    // Not a sign that the word is understood.
    expect(saved.trials.every((t) => t.kind === 'judgment')).toBe(true)
    expect(saved.trials.map((t) => t.peek!.uncovered)).toEqual([2, 1, 1, 1, 1])
    expect(saved.trials.map((t) => t.firstTryCorrect)).toEqual([false, true, true, true, true])
    expect(saved.said).toEqual(saved.trials.map((t) => t.wordId))
  })

  test('Who is hiding: finding it with a few covers off is celebrated', async () => {
    for (const covers of [1, 3, 4]) {
      const { run, saved } = setup('peek')
      const game = createPeek(run)
      void game.play()
      await vi.advanceTimersByTimeAsync(1000)
      for (let i = 0; i < covers; i++) game.uncover(i)
      expect(quickFind(game.view.get())).toBe(0)
      game.guess(game.view.get().choices!.targetId)
      await vi.advanceTimersByTimeAsync(1000)
      expect(quickFind(game.view.get())).toBe(covers < 4 ? covers : 0)
      // The picture is still behind the covers that jump, so its word waits.
      expect(saved.said).toHaveLength(covers < 4 ? 0 : 1)
    }
  })

  test('Who is hiding: after a wrong guess nothing jumps', async () => {
    const { run } = setup('peek')
    const game = createPeek(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(1000)
    game.uncover(4)
    const { targetId, cards } = game.view.get().choices!
    game.guess(cards.find((c) => c.wordId !== targetId)!.wordId)
    await vi.advanceTimersByTimeAsync(1500)
    game.guess(targetId)
    await vi.advanceTimersByTimeAsync(100)
    expect(game.view.get().choices!.picked).toBe(true)
    expect(quickFind(game.view.get())).toBe(0)
  })

  test('What belongs where: a wrong basket is wrong until the card is in the right one', async () => {
    const { run, saved, playOut } = setup('sort', {}, { kinds: ['food', 'clothes'] })
    const game = createSort(run)
    void game.play()
    const kindOf = (id: string): WordKind => (Number(id.slice(1)) % 2 ? 'clothes' : 'food')
    await playOut(() => {
      const { card, kinds, trial, wrong, placed } = game.view.get()
      if (!card || placed) return
      const right = kindOf(card.wordId)
      game.drops.send(trial === 2 && !wrong ? kinds!.find((k) => k !== right)! : right)
    })
    expect(saved.trials).toHaveLength(8)
    expect(saved.trials.map((t) => t.attempts)).toEqual([1, 2, 1, 1, 1, 1, 1, 1])
    expect(saved.trials[1]).toMatchObject({ kind: 'judgment', firstTryCorrect: false })
    expect(saved.trials[1].sort!.chosen).not.toBe(kindOf(saved.trials[1].wordId))
    const { inside } = game.view.get()
    expect(inside.food!.map((c) => kindOf(c.wordId))).toEqual(Array(4).fill('food'))
    expect(inside.clothes).toHaveLength(4)
  })

  /** Plays memory. `knows` says whether the one whose turn it is finds the pair. */
  async function playMemory(pairs: Pairs, knows: (turn: Player) => boolean) {
    const all = setup('memory')
    const game = createMemory(all.run)
    void game.play()
    const turns: Player[] = []
    await all.playOut(() => {
      const { deck, open, taken, turn } = game.view.get()
      if (!deck.length) return game.chosen.send(pairs)
      if (open.length === 2) return
      const closed = deck.map((_, i) => i).filter((i) => !taken[i] && !open.includes(i))
      if (!open.length) return game.taps.send(closed[0])
      turns.push(turn)
      const same = closed.find((i) => deck[i].wordId === deck[open[0]].wordId)!
      game.taps.send(knows(turn) ? same : (closed.find((i) => i !== same) ?? same))
    })
    return { ...all, game, turns }
  }

  test('Memory: a pair goes to whoever found it, who then goes on', async () => {
    const { run, saved, end, game } = await playMemory(6, (turn) => turn === 'child')
    expect(end()).toMatchObject({ endedReason: 'completed' })
    expect(run.view.get().ended).toMatchObject({ winner: 'child' })
    expect(game.view.get().deck).toHaveLength(12)
    expect(saved.settings).toEqual({ memoryPairs: 6 })
    expect(saved.trials).toHaveLength(6)
    expect(saved.trials.every((t) => t.kind === 'activity' && t.memory!.by === 'child')).toBe(true)
    expect(new Set(saved.trials.map((t) => t.wordId)).size).toBe(6)
    // Every card that is turned over says its word.
    expect(saved.said).toHaveLength(12)
  })

  test('Memory: two different cards turn back, and the turn goes to the other', async () => {
    let turns = 0
    const { run, saved, turns: order } = await playMemory(6, () => ++turns % 2 === 0)
    expect(order.slice(0, 5)).toEqual(['child', 'parent', 'parent', 'child', 'child'])
    // The last two cards are a pair in any case.
    expect(saved.trials.map((t) => t.memory!.by)).toEqual(['parent', 'child', 'parent', 'child', 'parent', 'parent'])
    expect(run.view.get().ended).toMatchObject({ winner: 'parent', completed: true })
  })

  test('Memory: time spent on choosing the size is not play', async () => {
    const { run, saved, end } = setup('memory')
    const game = createMemory(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(TIME_CAP_MS + 1000)
    game.chosen.send(3)
    await vi.advanceTimersByTimeAsync(1000)
    expect(run.view.get().ended).toBeNull()
    expect(run.activeMs()).toBe(1000)
    expect(saved.trials).toEqual([])
    expect(end().endedAt).toBeUndefined()
  })

  test('Memory: only the open card is for the parent to say', async () => {
    const { run } = setup('memory', {}, { silent: ['w0', 'w1', 'w2'], words: 4 })
    const game = createMemory(run)
    void game.play()
    game.chosen.send(3)
    await vi.advanceTimersByTimeAsync(100)
    const { deck } = game.view.get()
    const silent = deck.findIndex((c) => c.wordId !== 'w3')
    const recorded = deck.findIndex((c) => c.wordId === 'w3')
    game.taps.send(silent)
    await vi.advanceTimersByTimeAsync(100)
    expect(run.view.get().sayNow).toBe(deck[silent].wordId)
    game.taps.send(recorded === -1 ? deck.findIndex((c) => c.wordId !== deck[silent].wordId) : recorded)
    await vi.advanceTimersByTimeAsync(100)
    expect(run.view.get().sayNow).not.toBe(deck[silent].wordId)
    await vi.advanceTimersByTimeAsync(5000)
    expect(game.view.get().turn).toBe('parent')
    expect(run.view.get().sayNow).toBe('')
  })

  test('Memory: as many pairs each is a tie', async () => {
    let found = 0
    const { run } = await playMemory(6, (turn) => turn === 'parent' || ++found <= 3)
    expect(run.view.get().ended).toMatchObject({ winner: 'tie' })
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

  test('True/False: a word is never said without a way to answer', async () => {
    const { run, saved, playOut, isPlaying } = setup('truefalse')
    const game = createTrueFalse(run)
    void game.play()
    const pictures = new Map<number, string>()
    let words = 0
    await playOut(() => {
      const { card, trial, asked, answered, naming, expected } = game.view.get()
      if (!card) return
      // The buttons are there for the question, and not for the name of the picture after it.
      if (!answered) expect(naming).toBe(false)
      if (answered && saved.said.length > words) expect(naming).toBe(true)
      // One picture from the question to its answer.
      expect(card.wordId).toBe(pictures.get(trial) ?? card.wordId)
      pictures.set(trial, card.wordId)
      // Whatever is said without an answer to give is the name of the picture.
      if (saved.said.length > words && (answered || !asked)) expect(saved.said[saved.said.length - 1]).toBe(card.wordId)
      words = saved.said.length
      if (asked && !answered && !isPlaying()) game.taps.send(expected)
    })
    expect(pictures.size).toBe(8)
    expect(saved.trials.some((t) => !t.tf!.expected)).toBe(true)
    // After a "yes" the game goes on at once. After a "no" it says what the picture shows.
    expect(saved.said).toEqual(saved.trials.flatMap(({ tf }) => (tf!.expected ? [tf!.audioWordId] : [tf!.audioWordId, tf!.cardWordId])))
  })

  test('True/False: a word that the tap cut off is said again, also after a "yes"', async () => {
    const { run, saved, playOut } = setup('truefalse')
    const game = createTrueFalse(run)
    void game.play()
    await playOut(() => {
      const { asked, answered, expected } = game.view.get()
      if (asked && !answered) game.taps.send(expected)
    })
    expect(saved.trials.some((t) => t.tf!.expected)).toBe(true)
    expect(saved.said).toEqual(saved.trials.flatMap(({ tf }) => [tf!.audioWordId, tf!.cardWordId]))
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

  test("What's missing: quiet, a hint, and only then the answers", async () => {
    const { run, saved } = setup('missing')
    const game = createMissing(run)
    void game.play()
    const until = async (asking: string) => {
      for (let t = 0; t < 30_000 && game.view.get().asking !== asking; t += 50) await vi.advanceTimersByTimeAsync(50)
      expect(game.view.get().asking).toBe(asking)
    }
    await until('quiet')
    const from = Date.now()
    await until('hint')
    expect(game.view.get()).toMatchObject({ choices: null })
    await until('choices')
    expect(Date.now() - from).toBeGreaterThanOrEqual(2 * THINK_MS)
    expect(Date.now() - from).toBeLessThan(2 * THINK_MS + 200)

    // A finger that is there already does not answer.
    const wrong = game.view.get().choices!.cards.find((c) => c.wordId !== game.view.get().coveredId)!
    game.taps.send(wrong.wordId)
    await vi.advanceTimersByTimeAsync(500)
    expect(game.view.get().choices!.dimmed).toEqual([])
    game.taps.send(game.view.get().coveredId!)
    await vi.advanceTimersByTimeAsync(100)
    expect(saved.trials).toMatchObject([{ firstTryCorrect: true, attempts: 1 }])

    // The word was said already: a tap on the covered card goes straight to the answers.
    await until('quiet')
    game.skips.send()
    await vi.advanceTimersByTimeAsync(10)
    expect(game.view.get().asking).toBe('choices')
  })
})

/** Nothing is locked: a parent may play with only a few words, and with none that is known. */
describe('a story', () => {
  const pictures = ['t_tower_1', 't_tower_2', 't_tower_3']

  test('is heard, put in order and told', async () => {
    const { run, saved, playOut, end } = setup('story', {}, { stories: ['tower', 'cat'] })
    const game = createStory(run)
    void game.play()
    const phases = new Set<string>()
    await playOut(() => {
      const { phase, ready, choices } = game.view.get()
      phases.add(phase)
      if (phase === 'pick') game.picks.send(game.stories.find((s) => s.story === 'tower')!)
      if (phase === 'hear' && ready) game.nexts.send()
      if (choices && !choices.picked) {
        const wrong = choices.cards.find((c) => c.wordId !== choices.targetId)!
        // One mistake, in the first question.
        game.taps.send(choices.cards.length === 3 && !choices.dimmed.length ? wrong.wordId : choices.targetId)
      }
      if (phase === 'tell') game.ends.send('alone')
    })
    expect([...phases]).toEqual(['pick', 'hear', 'order', 'tell'])
    // Heard from the first to the last, and then once more as each of them finds its place.
    expect(saved.said).toEqual([...pictures, ...pictures])
    expect(end()).toMatchObject({ endedReason: 'completed', story: { setId: 'story-tower', told: 'alone' } })
    const answers = saved.trials.filter((t) => t.kind === 'judgment')
    expect(answers.map((t) => [t.wordId, t.firstTryCorrect])).toEqual([
      ['t_tower_1', false],
      ['t_tower_2', true],
    ])
    // Nothing here says that a word is understood.
    expect(saved.trials.some((t) => t.kind === 'selection')).toBe(false)
    const { length, done } = run.view.get().road
    expect(done).toBe(length)
  })

  test('the last picture waits for the child too, and nobody is right or wrong about it', async () => {
    const { run, saved } = setup('story', {}, { stories: ['tower'] })
    const game = createStory(run)
    void game.play()
    for (let t = 0; t < 60_000 && game.view.get().choices?.cards.length !== 1; t += 200) {
      const { phase, choices } = game.view.get()
      if (phase === 'hear') game.nexts.send()
      else if (choices && !choices.picked) game.taps.send(choices.targetId)
      await vi.advanceTimersByTimeAsync(200)
    }
    const said = saved.said.length
    await vi.advanceTimersByTimeAsync(120_000)
    expect(game.view.get()).toMatchObject({ phase: 'order', shown: 2 })
    expect(saved.said).toHaveLength(said)
    game.taps.send('t_tower_3')
    await vi.advanceTimersByTimeAsync(300)
    expect(game.view.get().shown).toBe(3)
    await vi.advanceTimersByTimeAsync(5000)
    expect(saved.said.slice(said)).toEqual(['t_tower_3'])
    expect(game.view.get().phase).toBe('tell')
    expect(saved.trials.filter((t) => t.kind === 'judgment').map((t) => t.wordId)).toEqual(['t_tower_1', 't_tower_2'])
  })

  test('the pictures never lie in the right order from the start', async () => {
    for (let seed = 1; seed < 25; seed++) {
      const { run } = setup('story', {}, { stories: ['tower'], seed })
      const game = createStory(run)
      void game.play()
      for (let t = 0; t < 30_000 && !game.view.get().choices; t += 200) {
        game.nexts.send()
        await vi.advanceTimersByTimeAsync(200)
      }
      expect(game.view.get().choices!.cards.map((c) => c.wordId)).not.toEqual(pictures)
      run.quit()
    }
  })

  test('with only one story there is nothing to choose, and one that was left in the middle was not told', async () => {
    const { run, end } = setup('story', {}, { stories: ['tower'] })
    const game = createStory(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(3000)
    expect(game.view.get().phase).toBe('hear')
    game.nexts.send()
    await vi.advanceTimersByTimeAsync(3000)
    run.quit()
    expect(end()).toMatchObject({ endedReason: 'parent', story: { setId: 'story-tower' } })
    expect(end().story!.told).toBeUndefined()
  })

  test('the arrow moves on also in the middle of a sentence', async () => {
    const { run, isPlaying } = setup('story', {}, { stories: ['tower'] })
    const game = createStory(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(700)
    expect(isPlaying()).toBe(true)
    game.nexts.send()
    await vi.advanceTimersByTimeAsync(50)
    expect(isPlaying()).toBe(false)
    await vi.advanceTimersByTimeAsync(700)
    expect(game.view.get().shown).toBe(2)
  })
})

describe('with the fewest words', () => {
  type Few = { game: GameId; words: number; act: (run: Run) => { play: () => Promise<void>; act: () => void } }
  const tapRight = (g: { play: () => Promise<void>; view: { get: () => { choices: Choices | null } }; taps: { send: (id: string) => void } }) => ({
    play: g.play,
    act: () => {
      const c = g.view.get().choices
      if (!c || c.picked) return
      expect(c.cards.length).toBeGreaterThan(1)
      g.taps.send(c.targetId)
    },
  })
  const games: Few[] = [
    { game: 'find', words: 2, act: (run) => tapRight(createFind(run)) },
    { game: 'light', words: 2, act: (run) => tapRight(createLight(run)) },
    { game: 'light', words: 3, act: (run) => tapRight(createLight(run)) },
    { game: 'bubbles', words: 2, act: (run) => tapRight(createBubbles(run)) },
    { game: 'missing', words: 3, act: (run) => tapRight(createMissing(run)) },
    { game: 'missing', words: 4, act: (run) => tapRight(createMissing(run)) },
    {
      game: 'race',
      words: 2,
      act: (run) => {
        const g = createRace(run)
        return { play: g.play, act: () => g.taps.send({ who: 'child', wordId: g.view.get().targetId }) }
      },
    },
    {
      game: 'peek',
      words: 2,
      act: (run) => {
        const g = createPeek(run)
        const act = () => {
          g.uncover(0)
          g.guess(g.view.get().choices?.targetId ?? '')
        }
        return { play: g.play, act }
      },
    },
    {
      game: 'truefalse',
      words: 2,
      act: (run) => {
        const g = createTrueFalse(run)
        return { play: g.play, act: () => g.view.get().asked && !g.view.get().answered && g.taps.send(g.view.get().expected) }
      },
    },
    {
      game: 'memory',
      words: 2,
      act: (run) => {
        const g = createMemory(run)
        const act = () => {
          const { deck, open, taken } = g.view.get()
          if (!deck.length) return g.chosen.send(2)
          const next = deck.findIndex((c, i) => !taken[i] && !open.includes(i) && (!open.length || c.wordId === deck[open[0]].wordId))
          if (open.length < 2) g.taps.send(next)
        }
        return { play: g.play, act }
      },
    },
    {
      game: 'sort',
      words: 2,
      act: (run) => {
        const g = createSort(run)
        const act = () => {
          const { card, placed } = g.view.get()
          if (card && !placed) g.drops.send(card.wordId === 'w0' ? 'food' : 'dishes')
        }
        return { play: g.play, act }
      },
    },
  ]

  test.each(games)('$game plays to its end with $words', async ({ game, words, act }) => {
    const { run, saved, playOut, end } = setup(game, {}, { words, known: 0, kinds: ['food', 'dishes'] })
    expect(shortageOf(run.snapshot, game)).toBeUndefined()
    const g = act(run)
    void g.play()
    await playOut(g.act)
    expect(end()).toMatchObject({ endedReason: 'completed' })
    expect(saved.trials.length).toBeGreaterThan(1)
    expect(saved.trials.every((t) => t.firstTryCorrect !== false)).toBe(true)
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

  test('the race takes no new word after the time cap', async () => {
    const { run, playOut, end } = setup('race')
    const game = createRace(run)
    void game.play()
    let t = 0
    await playOut(() => {
      const { sides, targetId } = game.view.get()
      if (sides && !sides.child.picked && (t += 200) % 80_000 === 0) game.taps.send({ who: 'child', wordId: targetId })
    })
    expect(end()).toMatchObject({ endedReason: 'time' })
  })

  test('after a mistake it is quiet, until somebody taps the ear', async () => {
    const { run, saved } = setup('find')
    const game = createFind(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(2000)
    const { cards, targetId } = game.view.get().choices!
    const wrong = cards.filter((c) => c.wordId !== targetId).map((c) => c.wordId)
    game.taps.send(wrong[0])
    await vi.advanceTimersByTimeAsync(5000)
    expect(saved.sounds).toEqual(['oops'])
    expect(saved.said).toEqual([targetId])
    // The ear button calls, and a tap on it says the word.
    expect(run.view.get().missed).toBe(true)
    run.replay(targetId)
    await vi.advanceTimersByTimeAsync(CLIP_MS + 100)
    expect(run.view.get().missed).toBe(false)
    expect(saved.said).toEqual([targetId, targetId])
    expect(game.view.get().choices).toMatchObject({ dimmed: [wrong[0]], hintTarget: false })
    game.taps.send(wrong[1])
    await vi.advanceTimersByTimeAsync(100)
    expect(game.view.get().choices!.hintTarget).toBe(true)
    // With the right card the word is always heard again.
    game.taps.send(targetId)
    await vi.advanceTimersByTimeAsync(2 * CLIP_MS + 100)
    expect(run.view.get().missed).toBe(false)
    expect(saved.sounds).toEqual(['oops', 'oops', 'chime'])
    expect(saved.said).toEqual([targetId, targetId, targetId])
  })

  test('a mistake in the middle of the word lets it be heard to its end', async () => {
    const { run, saved, isPlaying } = setup('race')
    const game = createRace(run)
    void game.play()
    await vi.advanceTimersByTimeAsync(600)
    const { targetId, sides } = game.view.get()
    expect(isPlaying()).toBe(true)
    // The parent is too quick, and the child still hears the word.
    game.taps.send({ who: 'parent', wordId: sides!.parent.cards.find((c) => c.wordId !== targetId)!.wordId })
    await vi.advanceTimersByTimeAsync(100)
    expect(game.view.get().sides!.parent.locked).toBe(true)
    expect(isPlaying()).toBe(true)
    expect(run.view.get().missed).toBe(true)
    await vi.advanceTimersByTimeAsync(CLIP_MS)
    expect(run.saying()).toBe(false)
    expect(saved.sounds).toEqual([])
    expect(saved.said).toEqual([targetId])
  })

  test('a sticker from the parent joins the ones that were earned', async () => {
    const { run, saved, playOut } = setup('find')
    const game = createFind(run)
    void game.play()
    run.gift()
    expect(saved.gifts).toBe(0)
    await playOut(() => {
      const c = game.view.get().choices
      if (c && !c.picked) game.taps.send(c.targetId)
    })
    run.gift()
    expect(saved.gifts).toBe(1)
    expect(run.view.get().ended!.stickers.map((x) => x.reason)).toEqual(['perfect', 'parent'])
  })
})
