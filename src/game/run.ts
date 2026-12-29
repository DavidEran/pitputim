import type { Child, EndReason, GameId, Said, SaidHow, Session, Settings, StickerReason, Trial, WorldId } from '../db/types'
import { dayKey } from '../engine/days'
import { wordResults, type WordResult } from '../engine/progress'
import type { Rng } from '../engine/random'
import type { Snapshot, WordInfo } from '../engine/snapshot'
import { createStore, type Inbox } from './store'

/** No new trial starts after this much active time, so a run stays under 5 minutes (spec §5.2). */
export const TIME_CAP_MS = 270_000

/** How long the app waits for the parent to say a word that has no recording. */
const SILENT_WORD_MS = 1500

/** How long a picture stays without its word, so the child can remember it and say it. */
export const THINK_MS = 5000

export type SoundName = 'chime' | 'oops' | 'pop' | 'whoosh' | 'fanfare' | 'tick'

export type Player = 'child' | 'parent'
export type Winner = Player | 'tie'

export interface EarnedSticker {
  sticker: string
  reason: StickerReason
  setName?: string
}

/** How a run ended: what the end screen shows. */
export interface Ended {
  /** Without it nothing was played, and there is nothing to show. */
  played: boolean
  /** Played to its end, and not stopped by the parent. */
  completed: boolean
  results: WordResult[]
  stickers: EarnedSticker[]
  winner?: Winner
}

/** What a run needs from the outside. Tests pass stand-ins. */
export interface RunDeps {
  now(): number
  newId(): string
  rng: Rng
  appVersion: string
  /** The world of this run: its racer and its celebration. */
  world: WorldId
  /** Plays to the end. Says whether something cut it off. */
  play(clip: Blob): Promise<{ interrupted: boolean }>
  stopAudio(): void
  sound(name: SoundName): Blob
  /** The recording of a word, if there is one. */
  clip(wordId: string): Blob | undefined
  save: {
    session(session: Session): void
    dropSession(id: string): void
    trial(trial: Trial): void
    /** The stickers that were earned, already stored. */
    stickers(session: Session, trials: Trial[], ended: EndReason, winner?: Winner): EarnedSticker[]
    settings(change: Partial<Settings>): void
    said(said: Said): void
    unsaid(id: string): void
  }
}

export interface RunView {
  /** 'menu' when a parent paused, 'help' when they asked how to play, 'away' when the app was left. */
  paused: false | 'menu' | 'help' | 'away'
  /** A word without a recording, for the parent to say now. */
  sayNow: string
  ended: Ended | null
  /** The words that were said aloud, and how, as marked on the end screen. */
  said: Record<string, SaidHow | undefined>
}

export type TrialDetails = Omit<Trial, 'id' | 'childId' | 'sessionId' | 'dayKey' | 'game' | 'ts' | 'probe'>

const timer = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * One run of a mini-game: its clock, its voice, its log and its end. Everything a
 * script awaits here stops during a pause, and never continues after the end.
 */
export class Run {
  readonly view = createStore<RunView>({ paused: false, sayNow: '', ended: null, said: {} })
  readonly session: Session
  /** Logs the trial that was cut off, when a parent ends the run in the middle of it. */
  unfinished: (() => void) | null = null

  private activeBefore = 0
  private activeSince: number | null
  private pauses = 0
  private onPause: (() => void)[] = []
  private onResume: (() => void)[] = []
  private trials: Trial[] = []
  /** Changes whenever something else is played. */
  private voice: object = {}
  private spoken: { wordId: string; source: 'clip' | 'silent'; endedAt?: number } | null = null
  private replays = 0

  constructor(
    readonly game: GameId,
    readonly snapshot: Snapshot,
    readonly child: Pick<Child, 'id' | 'name' | 'settings'>,
    readonly deps: RunDeps,
  ) {
    const startedAt = deps.now()
    this.activeSince = startedAt
    this.session = {
      id: deps.newId(),
      childId: child.id,
      dayKey: dayKey(startedAt),
      game,
      startedAt,
      appVersion: deps.appVersion,
    }
    deps.save.session(this.session)
  }

  get settings(): Settings {
    return this.child.settings
  }

  get rng(): Rng {
    return this.deps.rng
  }

  word(id: string): WordInfo {
    return this.snapshot.info.get(id)!
  }

  // ---------- Time ----------

  /** Milliseconds played, without pauses. */
  activeMs(): number {
    return this.activeBefore + (this.activeSince === null ? 0 : this.deps.now() - this.activeSince)
  }

  timeUp(): boolean {
    return this.activeMs() >= TIME_CAP_MS
  }

  /** The clock starts here, and not on the screen where the size of the game was chosen. */
  startClock(): void {
    this.activeBefore = 0
    this.activeSince = this.deps.now()
  }

  pause(why: 'menu' | 'help' | 'away'): void {
    const { paused, ended } = this.view.get()
    if (paused || ended) return
    this.activeBefore = this.activeMs()
    this.activeSince = null
    this.pauses++
    this.view.set({ paused: why })
    this.onPause.splice(0).forEach((f) => f())
    this.deps.stopAudio()
  }

  resume(): void {
    if (!this.view.get().paused) return
    this.activeSince = this.deps.now()
    this.view.set({ paused: false })
    this.onResume.splice(0).forEach((f) => f())
  }

  /** Settles at once while the run goes on, after a pause ends, and never once the run is over. */
  private running(): Promise<void> {
    const { paused, ended } = this.view.get()
    if (ended) return new Promise(() => {})
    if (!paused) return Promise.resolve()
    return new Promise<void>((resolve) => this.onResume.push(resolve)).then(() => this.running())
  }

  async wait(ms: number): Promise<void> {
    let left = ms
    await this.running()
    while (left > 0) {
      const from = this.activeMs()
      await Promise.race([timer(left), new Promise<void>((resolve) => this.onPause.push(resolve))])
      left -= this.activeMs() - from
      await this.running()
    }
  }

  /** Waits for a tap. A tap during a pause can't happen, since the pause covers the screen. */
  async tap<T>(inbox: Inbox<T>): Promise<T> {
    const value = await inbox.next()
    await this.running()
    return value
  }

  /** Quiet, to remember a word and say it. A tap ends it early. Returns whether it did. */
  moment(tap: Promise<void>): Promise<boolean> {
    return Promise.race([this.wait(THINK_MS).then(() => false), tap.then(() => true)])
  }

  // ---------- Sound ----------

  private async playThrough(clip: Blob): Promise<void> {
    for (;;) {
      await this.running()
      const before = this.pauses
      const { interrupted } = await this.deps.play(clip)
      // Cut off by a pause: say it again afterwards.
      if (interrupted && this.pauses !== before) continue
      await this.running()
      return
    }
  }

  sound(name: SoundName): Promise<void> {
    this.voice = {}
    return this.playThrough(this.deps.sound(name))
  }

  /** Says the word, or shows it to the parent to say. */
  async say(wordId: string): Promise<void> {
    this.voice = {}
    const clip = this.deps.clip(wordId)
    const spoken = { wordId, source: clip ? ('clip' as const) : ('silent' as const) }
    this.spoken = spoken
    this.view.set({ sayNow: clip ? '' : this.word(wordId).word.label })
    if (clip) {
      await this.playThrough(clip)
      if (this.spoken === spoken) this.spoken = { ...spoken, endedAt: this.activeMs() }
    } else {
      await this.wait(SILENT_WORD_MS)
    }
  }

  /** After a mistake: a low sound, and then the word again, unless the game went on meanwhile. */
  async mistake(wordId: string): Promise<void> {
    const voice = (this.voice = {})
    await this.playThrough(this.deps.sound('oops'))
    if (this.voice === voice) await this.say(wordId)
  }

  /** The recording is playing right now, so another sound would cut it off. */
  saying(): boolean {
    return this.spoken?.source === 'clip' && this.spoken.endedAt === undefined
  }

  canReplay(wordId: string): boolean {
    return this.deps.clip(wordId) !== undefined
  }

  /** The ear button. */
  replay(wordId: string): void {
    this.replays++
    void this.say(wordId)
  }

  /** Starts counting a trial's replays, and forgets the word spoken before it. */
  newTrial(): void {
    this.replays = 0
    this.spoken = null
    this.view.set({ sayNow: '' })
  }

  /** How the word was heard, for the trial's log. Called at the first tap. */
  heard(): Pick<Trial, 'audioSource' | 'replays' | 'responseMs'> {
    const { spoken, replays } = this
    return {
      replays,
      ...(spoken ? { audioSource: spoken.source } : {}),
      ...(spoken?.endedAt === undefined ? {} : { responseMs: Math.round(this.activeMs() - spoken.endedAt) }),
    }
  }

  // ---------- Log ----------

  log(details: TrialDetails): void {
    const { id, childId, dayKey, game } = this.session
    const trial: Trial = {
      id: this.deps.newId(),
      childId,
      sessionId: id,
      dayKey,
      game,
      probe: false,
      ts: this.deps.now(),
      ...details,
    }
    this.trials.push(trial)
    this.deps.save.trial(trial)
  }

  // ---------- The end ----------

  finish(reason: Exclude<EndReason, 'abandoned'>, winner?: Winner): void {
    if (this.view.get().ended) return
    const activeMs = Math.round(this.activeMs())
    this.activeBefore = activeMs
    this.activeSince = null
    this.deps.stopAudio()
    const session = { ...this.session, endedAt: this.deps.now(), activeMs, endedReason: reason }
    this.deps.save.session(session)
    this.view.set({
      ended: {
        played: true,
        completed: reason !== 'parent',
        results: wordResults(this.trials),
        stickers: this.deps.save.stickers(session, this.trials, reason, winner),
        winner,
      },
      paused: false,
      sayNow: '',
    })
    if (reason !== 'parent') void this.deps.play(this.deps.sound('fanfare'))
  }

  /** A parent ends the run (spec §5.2). */
  quit(): void {
    if (this.view.get().ended) return
    this.unfinished?.()
    if (this.trials.length) return this.finish('parent')
    this.deps.stopAudio()
    this.deps.save.dropSession(this.session.id)
    this.view.set({ ended: { played: false, completed: false, results: [], stickers: [] }, paused: false })
  }

  /** On the end screen, a parent marks how a word was said aloud, or takes the mark back. */
  markSaid(wordId: string, how: SaidHow | undefined): void {
    const { id: sessionId, childId, dayKey } = this.session
    const id = `${sessionId}-${wordId}`
    this.view.set({ said: { ...this.view.get().said, [wordId]: how } })
    if (how) this.deps.save.said({ id, childId, wordId, dayKey, ts: this.deps.now(), sessionId, how })
    else this.deps.save.unsaid(id)
  }
}
