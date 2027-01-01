import type { ManifestOptions } from 'vite-plugin-pwa'

/** The path the app is served from on GitHub Pages (spec §4). */
export const BASE = '/pitputim/'
export const THEME_COLOR = '#3A7D44'
export const BACKGROUND_COLOR = '#FFF8EC'

/**
 * The live app, and the trial address that shows the next version (CONTRIBUTING.md). The trial has a name and an icon
 * of its own, so that both can be on one home screen and nobody mixes them up.
 */
export const SITES = {
  live: { base: BASE, name: 'פטפוטים', icons: '' },
  next: { base: `${BASE}next/`, name: 'פטפוטים ניסיון', icons: 'next-icons/' },
} as const

export type Site = (typeof SITES)[keyof typeof SITES]

/** The web app manifest (spec §4, "Home screen"). */
export const manifestOf = ({ base, name, icons }: Site) =>
  ({
    id: base,
    name,
    short_name: name,
    description: 'משחקי מילים בעברית, שמשחקים יחד',
    lang: 'he',
    dir: 'rtl',
    display: 'standalone',
    start_url: base,
    scope: base,
    theme_color: THEME_COLOR,
    background_color: BACKGROUND_COLOR,
    icons: [
      { src: `${icons}pwa-192x192.png`, sizes: '192x192', type: 'image/png' },
      { src: `${icons}pwa-512x512.png`, sizes: '512x512', type: 'image/png' },
      { src: `${icons}maskable-icon-512x512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }) satisfies Partial<ManifestOptions>
