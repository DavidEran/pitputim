import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { closeAbandonedRuns } from './db/store'
import type { GameId } from './db/types'
import { startScript, GameScreen, type Game } from './game/GameScreen'
import { loadKit, startRun, type Kit } from './game/kit'
import { GAME_LIST } from './games/games'
import { CONTINUE_KEY, readDevice, shouldShowInstallGuide } from './platform/device'
import { describeError, recordError } from './platform/errors'
import { browserStore } from './platform/kv'
import { AlbumScreen } from './screens/AlbumScreen'
import { InstallGuide } from './screens/InstallGuide'
import { MainScreen } from './screens/MainScreen'
import { PortraitOverlay } from './screens/PortraitOverlay'
import { ParentArea } from './parent/ParentArea'
import { usePwaUpdate } from './pwa/usePwaUpdate'
import { FirstRun } from './setup/FirstRun'

type Screen =
  | { name: 'loading' }
  | { name: 'main'; kit: Kit }
  | { name: 'game'; game: Game }
  | { name: 'album'; stickers: string[] }
  | { name: 'parent'; start?: 'add-cards' }
  | { name: 'setup' }

export default function App() {
  const device = useMemo(readDevice, [])
  const [continued, setContinued] = useState(() => sessionStorage.getItem(CONTINUE_KEY) === '1')
  const guide = shouldShowInstallGuide({ ...device, continued })
  const [screen, setScreen] = useState<Screen>({ name: 'loading' })
  const [failure, setFailure] = useState<unknown>()
  const { needRefresh, update } = usePwaUpdate()

  // A child taps the end screen many times: one load, or a late one would close the next game.
  const goingHome = useRef(false)
  const home = useCallback(() => {
    if (goingHome.current) return
    goingHome.current = true
    loadKit()
      .then((kit) => setScreen(kit ? { name: 'main', kit } : { name: 'setup' }), setFailure)
      .finally(() => {
        goingHome.current = false
      })
  }, [])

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
    if (!guide) closeAbandonedRuns().then(home, setFailure)
  }, [guide, home])

  if (failure) throw failure

  function play(kit: Kit, game: GameId) {
    setScreen({ name: 'game', game: startScript(GAME_LIST[game](startRun(kit, game))) })
  }

  function content() {
    if (guide) return <InstallGuide onContinue={() => setContinued(true)} />
    switch (screen.name) {
      case 'loading':
        return null
      case 'setup':
        return <FirstRun onDone={() => setScreen({ name: 'parent', start: 'add-cards' })} />
      case 'game':
        return <GameScreen game={screen.game} onExit={home} />
      case 'album':
        return <AlbumScreen stickers={screen.stickers} onBack={home} />
      case 'parent':
        return <ParentArea start={screen.start} onExit={home} needRefresh={needRefresh} update={update} />
      case 'main':
        return (
          <MainScreen
            kit={screen.kit}
            onPlay={(game) => play(screen.kit, game)}
            onAlbum={() => setScreen({ name: 'album', stickers: screen.kit.stickers })}
            onOpenParent={() => setScreen({ name: 'parent' })}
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
