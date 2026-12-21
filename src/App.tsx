import { useMemo, useState } from 'react'
import { DiagnosticsScreen } from './diagnostics/DiagnosticsScreen'
import { CONTINUE_KEY, readDevice, shouldShowInstallGuide } from './platform/device'
import { usePwaUpdate } from './pwa/usePwaUpdate'
import { InstallGuide } from './screens/InstallGuide'
import { MainScreen } from './screens/MainScreen'
import { ParentArea } from './screens/ParentArea'
import { PortraitOverlay } from './screens/PortraitOverlay'
import { ErrorBoundary } from './ui/ErrorBoundary'

type Screen = 'main' | 'parent' | 'diagnostics'

export default function App() {
  const device = useMemo(readDevice, [])
  const [continued, setContinued] = useState(() => sessionStorage.getItem(CONTINUE_KEY) === '1')
  const [screen, setScreen] = useState<Screen>('main')
  const { needRefresh, update } = usePwaUpdate()

  function content() {
    if (shouldShowInstallGuide({ ...device, continued })) {
      return <InstallGuide onContinue={() => setContinued(true)} />
    }
    if (screen === 'parent') {
      return (
        <ParentArea
          onBack={() => setScreen('main')}
          onOpenDiagnostics={() => setScreen('diagnostics')}
          needRefresh={needRefresh}
          update={update}
        />
      )
    }
    if (screen === 'diagnostics') {
      return (
        <DiagnosticsScreen
          onBack={() => setScreen('parent')}
          needRefresh={needRefresh}
          update={update}
        />
      )
    }
    return <MainScreen onOpenParent={() => setScreen('parent')} />
  }

  return (
    <ErrorBoundary where="app">
      {content()}
      <PortraitOverlay />
    </ErrorBoundary>
  )
}
