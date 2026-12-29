import { audio } from '../audio/audio'
import { db, newId } from '../db/db'
import { getChild, getChildren, loadGameData, updateSettings } from '../db/store'
import type { Child, GameId, StickerAward, WorldId } from '../db/types'
import { completedSets, isPerfect, type Award } from '../engine/awards'
import { recommendGame } from '../engine/menu'
import { buildSnapshot, type GameData, type Snapshot } from '../engine/snapshot'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { sound } from '../theme/sounds'
import { nextSticker } from '../theme/worlds'
import { loadClips, loadPhotos } from './media'
import { Run } from './run'

/** Everything the main screen and the games need, loaded together so a game starts at once. */
export interface Kit {
  child: Child
  children: Child[]
  /** One of the child's worlds, another one every time. */
  world: WorldId
  data: GameData
  snapshot: Snapshot
  clips: Map<string, Blob>
  /** The earned stickers, oldest first. */
  stickers: StickerAward[]
  recommended?: GameId
}

export async function loadKit(): Promise<Kit | undefined> {
  const [child, children] = await Promise.all([getChild(), getChildren()])
  if (!child) return undefined
  const [data, stickers] = await Promise.all([
    loadGameData(child.id),
    db.stickers.where('childId').equals(child.id).sortBy('ts'),
  ])
  const snapshot = buildSnapshot(data, child, Date.now())
  const [clips] = await Promise.all([
    loadClips(snapshot.inPlay.map((w) => w.word)),
    loadPhotos(snapshot.inPlay.flatMap((w) => w.images)),
  ])
  return {
    child,
    children,
    world: child.worlds[Math.floor(Math.random() * child.worlds.length)] ?? 'vehicles',
    data,
    snapshot,
    clips,
    stickers,
    recommended: recommendGame(snapshot),
  }
}

/** Saves in the background. A failed save must not stop the game, but it goes into the error report. */
function keep(work: Promise<unknown>): void {
  work.catch((e: unknown) => recordError(browserStore(), 'save', describeError(e)))
}

/** The parent read the advice and wants to play now. From here on the game opens at once. */
export const playAnyway = ({ child }: Kit, game: GameId): void =>
  keep(updateSettings(child.id, { playAnyway: [...child.settings.playAnyway, game] }))

export function startRun(kit: Kit, game: GameId): Run {
  const { child, data, snapshot } = kit
  return new Run(game, snapshot, child, {
    now: Date.now,
    newId,
    rng: Math.random,
    appVersion: `${__APP_VERSION__} (${__BUILD_SHA__})`,
    world: kit.world,
    play: async (clip) => ({ interrupted: (await audio.playClip(clip)).outcome === 'interrupted' }),
    stopAudio: audio.stop,
    sound,
    clip: (wordId) => kit.clips.get(wordId),
    save: {
      session: (s) => keep(db.sessions.put(s)),
      dropSession: (id) => keep(db.sessions.delete(id)),
      trial: (t) => keep(db.trials.add(t)),
      settings: (change) => keep(updateSettings(child.id, change)),
      said: (s) => keep(db.said.put(s)),
      unsaid: (id) => keep(db.said.delete(id)),
      stickers(session, trials, ended, winner) {
        const awards: Award[] = []
        if (isPerfect(game, trials, ended)) awards.push({ reason: 'perfect' })
        if (game === 'race' && winner === 'child') awards.push({ reason: 'race' })
        const after = buildSnapshot({ ...data, trials: [...data.trials, ...trials] }, child, Date.now())
        const rewarded = new Set(kit.stickers.flatMap((s) => (s.setId ? [s.setId] : [])))
        for (const set of completedSets(data.sets, snapshot, after, rewarded)) awards.push({ reason: 'set', set })

        const collected = kit.stickers.map((s) => s.sticker)
        return awards.map(({ reason, set }) => {
          const sticker = nextSticker(collected, child.worlds, Math.random)
          collected.push(sticker)
          keep(
            db.stickers.add({
              id: newId(),
              childId: child.id,
              sessionId: session.id,
              sticker,
              reason,
              ...(set && { setId: set.id }),
              ts: Date.now(),
            }),
          )
          return { sticker, reason, setName: set?.name }
        })
      },
    },
  })
}
