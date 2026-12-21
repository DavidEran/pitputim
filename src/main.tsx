import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { installErrorCapture } from './platform/errors'
import { browserStore } from './platform/kv'
import './styles.css'

installErrorCapture(window, browserStore())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
