import { useMemo, useState } from 'react'
import { CONTINUE_KEY, readDevice, shouldShowInstallGuide } from './platform/device'
import { InstallGuide } from './screens/InstallGuide'
import { MainScreen } from './screens/MainScreen'
import { PortraitOverlay } from './screens/PortraitOverlay'

export default function App() {
  const device = useMemo(readDevice, [])
  const [continued, setContinued] = useState(() => sessionStorage.getItem(CONTINUE_KEY) === '1')

  return (
    <>
      {shouldShowInstallGuide({ ...device, continued }) ? (
        <InstallGuide onContinue={() => setContinued(true)} />
      ) : (
        <MainScreen onOpenParent={() => {}} />
      )}
      <PortraitOverlay />
    </>
  )
}
