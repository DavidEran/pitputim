import { audio } from '../audio/audio'
import { db, newId } from '../db/db'
import { getChild, loadGameData } from '../db/store'
import type { Child, GameId } from '../db/types'
import { availableGames, recommendGame } from '../engine/menu'
import { buildSnapshot, type Snapshot } from '../engine/snapshot'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { sound } from '../theme/sounds'
import { nextSticker } from '../theme/theme'
import { loadClips, loadPhotos } from './media'
import { Run } from './run'

/** Everything the main screen and the games need, loaded together so a game starts at once. */
export interface Kit {
  child: Child
  snapshot: Snapshot
  clips: Map<string, Blob>
  stickers: string[]
  games: GameId[]
  recommended?: GameId
}

export async function loadKit(): Promise<Kit | undefined> {
  const child = await getChild()
  if (!child) return undefined
  const [data, awards] = await Promise.all([loadGameData(), db.stickers.orderBy('ts').toArray()])
  const snapshot = buildSnapshot(data, child.settings.practiceScope, Date.now())
  const [clips] = await Promise.all([
    loadClips(snapshot.inPlay.map((w) => w.word)),
    loadPhotos(snapshot.inPlay.flatMap((w) => w.images)),
  ])
  return {
    child,
    snapshot,
    clips,
    stickers: awards.map((a) => a.sticker),
    games: availableGames(snapshot),
    recommended: recommendGame(snapshot, child.settings.teachByDefault),
  }
}

/** Saves in the background. A failed save must not stop the game, but it goes into the error report. */
function keep(work: Promise<unknown>): void {
  work.catch((e: unknown) => recordError(browserStore(), 'save', describeError(e)))
}

export function startRun(kit: Kit, game: GameId): Run {
  return new Run(game, kit.snapshot, kit.child.settings, kit.child.id, {
    now: Date.now,
    newId,
    rng: Math.random,
    appVersion: `${__APP_VERSION__} (${__BUILD_SHA__})`,
    play: async (clip) => ({ interrupted: (await audio.playClip(clip)).outcome === 'interrupted' }),
    stopAudio: audio.stop,
    sound,
    clip: (wordId) => kit.clips.get(wordId),
    save: {
      session: (s) => keep(db.sessions.put(s)),
      dropSession: (id) => keep(db.sessions.delete(id)),
      trial: (t) => keep(db.trials.add(t)),
      naming: (n) => keep(db.namings.add(n)),
      sticker: (sessionId) => {
        const sticker = nextSticker(kit.stickers, Math.random)
        keep(db.stickers.add({ id: newId(), sessionId, sticker, ts: Date.now() }))
        return sticker
      },
    },
  })
}
