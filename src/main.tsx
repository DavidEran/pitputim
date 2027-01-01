import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Door from './Door'
import { audio } from './audio/audio'
import { installAudioUnlock } from './audio/unlock'
import { installErrorCapture } from './platform/errors'
import { browserStore } from './platform/kv'
import './styles/base.css'
import './styles/child.css'
import './styles/games.css'
import './styles/parent.css'
import './styles/welcome.css'
import './styles/small.css'
import { ErrorBoundary } from './ui/ErrorBoundary'

installErrorCapture(window, browserStore())
installAudioUnlock(document, audio)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Door />
    </ErrorBoundary>
  </StrictMode>,
)
