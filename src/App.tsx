import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { addReadyStories, chooseChild, closeAbandonedRuns, updateChild } from './db/store'
import type { AvatarLook, Child, GameId } from './db/types'
import { shortageOf } from './engine/menu'
import { startScript, GameScreen, type Game } from './game/GameScreen'
import { loadKit, playAnyway, startRun, type Kit } from './game/kit'
import { GAME_LIST } from './games/games'
import { CONTINUE_KEY, readDevice, shouldShowInstallGuide } from './platform/device'
import { describeError, recordError } from './platform/errors'
import { browserStore } from './platform/kv'
import { AlbumScreen } from './screens/AlbumScreen'
import { AvatarScreen } from './screens/AvatarScreen'
import { InstallGuide } from './screens/InstallGuide'
import { MainScreen } from './screens/MainScreen'
import { PortraitOverlay } from './screens/PortraitOverlay'
import { ParentArea, type ParentStart } from './parent/ParentArea'
import { usePwaUpdate } from './pwa/usePwaUpdate'
import { FirstRun } from './setup/FirstRun'

type Screen =
  | { name: 'loading' }
  | { name: 'main'; kit: Kit }
  | { name: 'game'; game: Game }
  | { name: 'album'; kit: Kit }
  | { name: 'avatar'; child: Child }
  | { name: 'parent'; start?: ParentStart }
  | { name: 'setup' }

export default function App() {
  const device = useMemo(readDevice, [])
  const [continued, setContinued] = useState(() => sessionStorage.getItem(CONTINUE_KEY) === '1')
  const guide = shouldShowInstallGuide({ ...device, continued })
  const [screen, setScreen] = useState<Screen>({ name: 'loading' })
  const [failure, setFailure] = useState<unknown>()
  const { needRefresh, update } = usePwaUpdate()

  // A child taps many times: one load, or a late one would close the next game.
  const loading = useRef(false)
  const reload = useCallback((next: (kit: Kit | undefined) => Screen) => {
    if (loading.current) return
    loading.current = true
    loadKit()
      .then((kit) => setScreen(next(kit)), setFailure)
      .finally(() => {
        loading.current = false
      })
  }, [])
  const mainScreen = (kit: Kit | undefined): Screen => (kit ? { name: 'main', kit } : { name: 'setup' })
  const home = useCallback(() => reload(mainScreen), [reload])

  // The app stays open for days, and a new day changes what is recommended.
  useEffect(() => {
    if (screen.name !== 'main') return
    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      loadKit().then(
        (kit) => kit && setScreen((now) => (now.name === 'main' ? { name: 'main', kit } : now)),
        (e: unknown) => recordError(browserStore(), 'refresh', describeError(e)),
      )
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [screen.name])

  useEffect(() => {
    if (!guide) Promise.all([closeAbandonedRuns(), addReadyStories()]).then(home, setFailure)
  }, [guide, home])

  if (failure) throw failure

  const play = (kit: Kit, game: GameId): Screen => ({
    name: 'game',
    game: startScript(GAME_LIST[game](startRun(kit, game))),
  })

  function content() {
    if (guide) return <InstallGuide onContinue={() => setContinued(true)} />
    switch (screen.name) {
      case 'loading':
        return null
      case 'setup':
        return <FirstRun onDone={() => setScreen({ name: 'parent', start: 'add-cards' })} />
      case 'game':
        return (
          <GameScreen
            key={screen.game.run.session.id}
            game={screen.game}
            onExit={home}
            // With the sticker that was just earned.
            onAlbum={() => reload((kit) => (kit ? { name: 'album', kit } : mainScreen(kit)))}
            // With what was just learned, and with new words.
            onAgain={() =>
              reload((kit) => (kit && !shortageOf(kit.snapshot, screen.game.run.game) ? play(kit, screen.game.run.game) : mainScreen(kit)))
            }
          />
        )
      case 'album':
        return <AlbumScreen kit={screen.kit} onBack={home} />
      case 'avatar': {
        const save = (avatar: AvatarLook) => updateChild(screen.child.id, { avatar })
        return (
          <AvatarScreen child={screen.child} onSave={(look) => save(look).catch(setFailure)} onDone={(look) => save(look).then(home, setFailure)} />
        )
      }
      case 'parent':
        return <ParentArea start={screen.start} onExit={home} needRefresh={needRefresh} update={update} />
      case 'main':
        return (
          <MainScreen
            kit={screen.kit}
            onPlay={(game) => setScreen(play(screen.kit, game))}
            onPlayAnyway={(game) => {
              playAnyway(screen.kit, game)
              setScreen(play(screen.kit, game))
            }}
            onAlbum={() => setScreen({ name: 'album', kit: screen.kit })}
            onAvatar={() => setScreen({ name: 'avatar', child: screen.kit.child })}
            onOpenParent={(start) => setScreen({ name: 'parent', start })}
            onChild={(id) => chooseChild(id).then(home, setFailure)}
          />
        )
    }
  }

  return (
    <>
      {content()}
      <PortraitOverlay />
    </>
  )
}
