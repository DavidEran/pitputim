import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { audio } from './audio/audio'
import { installAudioUnlock } from './audio/unlock'
import { loadState, recordLaunch, saveState } from './diagnostics/store'
import { readDevice } from './platform/device'
import { installErrorCapture } from './platform/errors'
import { browserStore } from './platform/kv'
import './styles.css'

installErrorCapture(window, browserStore())
installAudioUnlock(document, audio)

// The launch log lets check j show whether Safari and the home-screen app share storage.
const store = browserStore()
saveState(store, recordLaunch(loadState(store), readDevice().standalone, Date.now()))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
