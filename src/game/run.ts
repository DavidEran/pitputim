import type { Child, EndReason, GameId, NamingEvent, Session, Settings, Trial } from '../db/types'
import type { Card } from '../engine/cards'
import { dayKey } from '../engine/days'
import type { Rng } from '../engine/random'
import type { Snapshot, WordInfo } from '../engine/snapshot'
import { createStore, Inbox } from './store'

/** No new trial starts after this much active time, so a run stays under 5 minutes (spec §5.2). */
export const TIME_CAP_MS = 270_000

/** How long the app waits for the parent to say a word that has no recording. */
const SILENT_WORD_MS = 1500

/** How long the naming animation lasts. Matches the CSS. */
export const DUMP_MS = 1900

export type SoundName = 'chime' | 'pop' | 'whoosh' | 'truck' | 'drive' | 'fanfare' | 'tick'

/** What a run needs from the outside. Tests pass stand-ins. */
export interface RunDeps {
  now(): number
  newId(): string
  rng: Rng
  appVersion: string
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
    naming(event: NamingEvent): void
    /** Picks and stores a sticker for the run, and returns it. */
    sticker(sessionId: string): string
  }
}

export interface RunView {
  /** 'menu' when a parent paused, 'away' when the app was left. */
  paused: false | 'menu' | 'away'
  /** Small print for the parent: what to say now. */
  hint: string
  naming: { card: Card; phase: 'ask' | 'say' | 'dump' } | null
  /** Set when the run is over. Without a sticker, nothing was played. */
  ended: { sticker?: string } | null
}

type TrialDetails = Omit<Trial, 'id' | 'sessionId' | 'dayKey' | 'game' | 'ts' | 'probe'>

const timer = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * One run of a mini-game: its clock, its voice, its log and its end. Everything a
 * script awaits here stops during a pause, and never continues after the end.
 */
export class Run {
  readonly view = createStore<RunView>({ paused: false, hint: '', naming: null, ended: null })
  /** Taps on the big card during the "what is this?" moment. */
  readonly namingTap = new Inbox<void>()
  readonly session: Session
  /** Logs the trial that was cut off, when a parent ends the run in the middle of it. */
  unfinished: (() => void) | null = null

  private activeBefore = 0
  private activeSince: number | null
  private pauses = 0
  private onPause: (() => void)[] = []
  private onResume: (() => void)[] = []
  private played = false
  private spoken: { wordId: string; source: 'clip' | 'silent'; endedAt?: number } | null = null
  private replays = 0

  constructor(
    readonly game: GameId,
    readonly snapshot: Snapshot,
    readonly child: Pick<Child, 'id' | 'gender' | 'settings'>,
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

  pause(why: 'menu' | 'away'): void {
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
    return this.playThrough(this.deps.sound(name))
  }

  /** Says the word, or shows it to the parent to say. */
  async say(wordId: string): Promise<void> {
    const clip = this.deps.clip(wordId)
    const spoken = { wordId, source: clip ? ('clip' as const) : ('silent' as const) }
    this.spoken = spoken
    if (clip) {
      await this.playThrough(clip)
      if (this.spoken === spoken) this.spoken = { ...spoken, endedAt: this.activeMs() }
    } else {
      this.view.set({ hint: this.word(wordId).word.label })
      await this.wait(SILENT_WORD_MS)
    }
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
    this.view.set({ hint: '' })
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
    this.played = true
    const { id, dayKey, game } = this.session
    this.deps.save.trial({
      id: this.deps.newId(),
      sessionId: id,
      dayKey,
      game,
      probe: false,
      ts: this.deps.now(),
      ...details,
    })
  }

  // ---------- The naming moment (spec §8.5) ----------

  /**
   * The card grows and waits while the parent asks and the child may answer. Then
   * the app says the word, and the truck takes the card. Nothing is required.
   */
  async naming(card: Card): Promise<void> {
    if (!this.settings.namingPrompt) return
    const { category, label } = this.word(card.wordId).word
    const ask = category === 'verb' ? 'מה עושים פה?' : category === 'adjective' && label ? `איך זה? (${label})` : 'מה זה?'
    this.view.set({ naming: { card, phase: 'ask' }, hint: ask })
    const skipped = await Promise.race([
      this.wait(this.settings.namingPauseMs).then(() => false),
      this.tap(this.namingTap).then(() => true),
    ])
    this.played = true
    this.deps.save.naming({
      id: this.deps.newId(),
      sessionId: this.session.id,
      dayKey: this.session.dayKey,
      wordId: card.wordId,
      ts: this.deps.now(),
      skippedByParent: skipped,
    })
    this.view.set({ naming: { card, phase: 'say' }, hint: '' })
    await this.say(card.wordId)
    this.view.set({ naming: { card, phase: 'dump' }, hint: '' })
    void this.sound('truck')
    await this.wait(DUMP_MS)
    this.view.set({ naming: null })
  }

  // ---------- The end ----------

  finish(reason: Exclude<EndReason, 'abandoned'>): void {
    if (this.view.get().ended) return
    const activeMs = Math.round(this.activeMs())
    this.activeBefore = activeMs
    this.activeSince = null
    this.deps.stopAudio()
    this.deps.save.session({ ...this.session, endedAt: this.deps.now(), activeMs, endedReason: reason })
    const sticker = this.deps.save.sticker(this.session.id)
    this.view.set({ ended: { sticker }, paused: false, naming: null, hint: '' })
    void this.deps.play(this.deps.sound('fanfare'))
  }

  /** A parent ends the run. It still earns a sticker, unless nothing was played (spec §5.2). */
  quit(): void {
    if (this.view.get().ended) return
    this.unfinished?.()
    if (this.played) return this.finish('parent')
    this.deps.stopAudio()
    this.deps.save.dropSession(this.session.id)
    this.view.set({ ended: {}, paused: false })
  }
}
