import type { ManifestOptions } from 'vite-plugin-pwa'

/** The path the app is served from on GitHub Pages (spec §4). */
export const BASE = '/pitputim/'
export const THEME_COLOR = '#3A7D44'
export const BACKGROUND_COLOR = '#FFF8EC'

/** The web app manifest (spec §4, "Home screen"). */
export const manifest = {
  id: BASE,
  name: 'פטפוטים',
  short_name: 'פטפוטים',
  lang: 'he',
  dir: 'rtl',
  display: 'standalone',
  start_url: BASE,
  scope: BASE,
  theme_color: THEME_COLOR,
  background_color: BACKGROUND_COLOR,
  icons: [
    { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
} satisfies Partial<ManifestOptions>
