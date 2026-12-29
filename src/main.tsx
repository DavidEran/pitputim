import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { audio } from './audio/audio'
import { installAudioUnlock } from './audio/unlock'
import { clearOldDiagnostics } from './diagnostics/clearOld'
import { installErrorCapture } from './platform/errors'
import { browserStore } from './platform/kv'
import './styles.css'

installErrorCapture(window, browserStore())
installAudioUnlock(document, audio)
clearOldDiagnostics(browserStore(), (name) => indexedDB.deleteDatabase(name))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
