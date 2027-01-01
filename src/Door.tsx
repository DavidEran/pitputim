import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { DB_NAME } from './platform/address'
import { ENTERED_KEY, opensWith, readDevice } from './platform/device'
import { Welcome } from './screens/Welcome'

// Apart, so that whoever only got a link on a phone doesn't download the whole app to read what it is.
const load = () => import('./App')
const App = lazy(load)

/** Whether the app was already opened in this browser. */
async function openedBefore(): Promise<boolean> {
  const all = await indexedDB.databases?.()
  return all ? all.some((db) => db.name === DB_NAME) : (await (await import('./db/store')).getChild()) !== undefined
}

/** What opens first (spec §5.5): the app, or a page for whoever got a link and doesn't know yet what this is. */
export default function Door() {
  const device = useMemo(readDevice, [])
  const [first, setFirst] = useState(() => opensWith({ ...device, entered: sessionStorage.getItem(ENTERED_KEY) === '1' }))

  useEffect(() => {
    if (first !== 'ask') return
    openedBefore().then(
      (opened) => setFirst(opened ? 'app' : 'welcome'),
      // A browser that doesn't let the page store anything. Behind the button, the app says what is wrong.
      () => setFirst('welcome'),
    )
  }, [first])

  // Where it will probably be opened, it is ready before the tap.
  useEffect(() => {
    if (first === 'welcome' && device.kind !== 'phone') load().catch(() => {})
  }, [first, device])

  function enter() {
    sessionStorage.setItem(ENTERED_KEY, '1')
    setFirst('app')
  }

  if (first === 'ask') return null
  if (first === 'app') {
    return (
      <Suspense fallback={null}>
        <App />
      </Suspense>
    )
  }
  // The page stays until the app is there. If it can't be loaded, the error screen says so.
  return <Welcome device={device.kind} onEnter={() => load().catch(() => {}).then(enter)} />
}
