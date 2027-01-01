import { audio } from '../audio/audio'
import { db, newId } from '../db/db'
import { getChild, getChildren, getParentLock, loadGameData, saveAlbum, updateChild, updateSettings } from '../db/store'
import type { Child, GameId, PlaceId, RacerId, Spot, StickerAward, StickerReason } from '../db/types'
import { completedSets, isPerfect, type Award } from '../engine/awards'
import { lengthOf } from '../engine/length'
import { recommendGame } from '../engine/menu'
import { storiesInPlay } from '../engine/stories'
import { buildSnapshot, type GameData, type Snapshot } from '../engine/snapshot'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { arrange } from '../theme/album'
import { homesOf } from '../theme/places'
import { sound } from '../theme/sounds'
import { nextSticker } from '../theme/stickers'
import { loadClips, loadPhotos } from './media'
import { racerOf, racersInOrder } from './players'
import { Run, type EarnedSticker } from './run'

/** Everything the main screen and the games need, loaded together so a game starts at once. */
export interface Kit {
  child: Child
  children: Child[]
  /** The child's racer, on the main screen and in the next game. */
  racer: RacerId
  data: GameData
  snapshot: Snapshot
  clips: Map<string, Blob>
  /** The earned stickers, oldest first. */
  stickers: StickerAward[]
  recommended?: GameId
  /** The parent area opens only with a long press. */
  locked: boolean
}

export async function loadKit(): Promise<Kit | undefined> {
  const [active, children, locked] = await Promise.all([getChild(), getChildren(), getParentLock()])
  if (!active) return undefined
  const [data, collected] = await Promise.all([
    loadGameData(active.id),
    db.stickers.where('childId').equals(active.id).sortBy('ts'),
  ])
  const { child, stickers } = withAlbum(active, collected)
  const snapshot = buildSnapshot(data, child, Date.now())
  const cards = [...snapshot.inPlay, ...storiesInPlay(snapshot.stories).flatMap((s) => s.pictures)]
  const [clips] = await Promise.all([loadClips(cards.map((w) => w.word)), loadPhotos(cards.flatMap((w) => w.images))])
  return {
    child,
    children,
    racer: racerOf(child, Math.random),
    data,
    snapshot,
    clips,
    stickers,
    recommended: recommendGame(snapshot, child.start?.plan?.goal),
    locked,
  }
}

/** A child always has a page to stick on. The first one comes from what the child likes, also if that changed before there were any stickers. */
function withAlbum(child: Child, stickers: StickerAward[]): Pick<Kit, 'child' | 'stickers'> {
  const first = child.album?.[0]
  if (first && (stickers.length || homesOf(child.worlds).some((p) => p.id === first))) return { child, stickers }
  const made = arrange(stickers, child.worlds)
  keep(saveAlbum(child.id, made.album, made.stickers))
  return { child: { ...child, album: made.album }, stickers: made.stickers }
}

/** Saves in the background. A failed save must not stop the game, but it goes into the error report. */
function keep(work: Promise<unknown>): void {
  work.catch((e: unknown) => recordError(browserStore(), 'save', describeError(e)))
}

/** The parent read the advice and wants to play now. From here on the game opens at once. */
export const playAnyway = ({ child }: Kit, game: GameId): void =>
  keep(updateSettings(child.id, { playAnyway: [...child.settings.playAnyway, game] }))

/** Gives the next sticker, and stores it. It waits in the album until the child sticks it. A completed set brings a special one. */
export function giveSticker(kit: Kit, reason: StickerReason, about: Pick<StickerAward, 'sessionId' | 'setId'> = {}): StickerAward {
  const { child, stickers } = kit
  const collection = { stickers, album: child.album ?? [], worlds: child.worlds, racers: racersInOrder(child) }
  const sticker = nextSticker(collection, Math.random, reason === 'set')
  // Two that are earned in the same moment keep their order.
  const ts = Math.max(Date.now(), (stickers.at(-1)?.ts ?? 0) + 1)
  const award: StickerAward = { id: newId(), childId: child.id, sticker, reason, ts, ...about }
  kit.stickers = [...stickers, award]
  keep(db.stickers.add(award))
  return award
}

/** Puts a sticker on a page of the album, or somewhere else on it. */
export function stick(kit: Kit, id: string, at: Spot): void {
  kit.stickers = kit.stickers.map((s) => (s.id === id ? { ...s, at } : s))
  keep(db.stickers.update(id, { at }))
}

/** Starts the next page of the album. */
export function openPage(kit: Kit, place: PlaceId): void {
  const album = [...(kit.child.album ?? []), place]
  kit.child = { ...kit.child, album }
  keep(updateChild(kit.child.id, { album }))
}

export function startRun(kit: Kit, game: GameId): Run {
  const { child, data, snapshot } = kit
  const earned = ({ sticker, reason, setId }: StickerAward): EarnedSticker => ({
    sticker,
    reason,
    setName: data.sets.find((s) => s.id === setId)?.name,
  })
  return new Run(game, snapshot, child, {
    now: Date.now,
    newId,
    rng: Math.random,
    appVersion: `${__APP_VERSION__} (${__BUILD_SHA__})`,
    racer: kit.racer,
    play: async (clip) => ({ interrupted: (await audio.playClip(clip)).outcome === 'interrupted' }),
    stopAudio: audio.stop,
    sound,
    clip: (wordId) => kit.clips.get(wordId),
    save: {
      session: (s) => keep(db.sessions.put(s)),
      dropSession: (id) => keep(db.sessions.delete(id)),
      trial: (t) => keep(db.trials.add(t)),
      settings: (change) => keep(updateSettings(child.id, change)),
      stickers(session, trials, ended, winner) {
        const awards: Award[] = []
        if (isPerfect(game, trials, ended, lengthOf(game, child.settings.length))) awards.push({ reason: 'perfect' })
        if (game === 'race' && winner === 'child') awards.push({ reason: 'race' })
        const after = buildSnapshot({ ...data, trials: [...data.trials, ...trials] }, child, Date.now())
        const rewarded = new Set(kit.stickers.flatMap((s) => (s.setId ? [s.setId] : [])))
        for (const set of completedSets(data.sets, snapshot, after, rewarded)) awards.push({ reason: 'set', set })
        return awards.map(({ reason, set }) => earned(giveSticker(kit, reason, { sessionId: session.id, ...(set && { setId: set.id }) })))
      },
      gift: (session) => earned(giveSticker(kit, 'parent', { sessionId: session.id })),
    },
  })
}
