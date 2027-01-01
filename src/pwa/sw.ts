/// <reference lib="webworker" />
import { cacheNames } from 'workbox-core'
import { createHandlerBoundToURL, precacheAndRoute, type PrecacheEntry } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { inParallel } from './inParallel'

/** The service worker: keeps the whole app on the device, so that it works without a network. vite-plugin-pwa puts in the list of the files. */

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (PrecacheEntry | string)[] }

const files = self.__WB_MANIFEST

/**
 * Workbox downloads one file after the other. With hundreds of drawings that takes a minute or two, and until then
 * there is no update and no offline. So they are downloaded several at a time into the same cache, where Workbox finds
 * them when it gets there. It still checks that every file is there: whatever failed here it downloads by itself.
 */
const AT_ONCE = 12

async function ahead(): Promise<void> {
  const cache = await caches.open(cacheNames.precache)
  // A file with a hash in its name has no revision, and never changes.
  const hashed = files.flatMap((f) => (typeof f !== 'string' && !f.revision ? [f.url] : []))
  await inParallel(hashed, AT_ONCE, async (url) => {
    if (await cache.match(url)) return
    const response = await fetch(url, { credentials: 'same-origin' })
    if (response.ok) await cache.put(url, response)
  })
}

self.addEventListener('install', (event) => event.waitUntil(ahead()))
// Without Workbox's cleanupOutdatedCaches(): in the live app it would also delete the files of the trial, whose address is inside this one.
precacheAndRoute(files)
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('index.html'), {
    // The trial is an app of its own, with its own service worker.
    denylist: [new RegExp(`^${new URL('next', self.registration.scope).pathname}(/|$)`)],
  }),
)

// The parent tapped "update": see applyUpdate.ts.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting()
})
