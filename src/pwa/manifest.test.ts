import { expect, test } from 'vitest'
import { BACKGROUND_COLOR, manifestOf, SITES, THEME_COLOR } from './manifest'

test('manifest matches spec §4', () => {
  // The id must never change: it is how a device knows the app that it already has.
  expect(manifestOf(SITES.live)).toEqual({
    id: '/pitputim/',
    name: 'פטפוטים',
    short_name: 'פטפוטים',
    description: 'משחקי מילים בעברית, שמשחקים יחד',
    lang: 'he',
    dir: 'rtl',
    display: 'standalone',
    start_url: '/pitputim/',
    scope: '/pitputim/',
    theme_color: THEME_COLOR,
    background_color: BACKGROUND_COLOR,
    icons: [
      { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  })
})

test('the trial is an app of its own', () => {
  const [live, next] = [manifestOf(SITES.live), manifestOf(SITES.next)]
  for (const key of ['id', 'name', 'short_name', 'start_url', 'scope'] as const) expect(next[key], key).not.toBe(live[key])
  expect(next.scope).toBe('/pitputim/next/')
  expect(next.icons.every(({ src }) => src.startsWith('next-icons/'))).toBe(true)
})
