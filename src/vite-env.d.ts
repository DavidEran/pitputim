/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

/** package.json version, injected at build time. */
declare const __APP_VERSION__: string
/** First 7 characters of the commit the build came from, or 'dev'. */
declare const __BUILD_SHA__: string
