import { expect, test } from 'vitest'
import { BACKGROUND_COLOR, BASE, THEME_COLOR, manifest } from './manifest'

test('manifest matches spec §4', () => {
  expect(BASE).toBe('/pitputim/')
  expect(manifest).toMatchObject({
    id: '/pitputim/',
    name: 'פטפוטים',
    short_name: 'פטפוטים',
    lang: 'he',
    dir: 'rtl',
    display: 'standalone',
    start_url: '/pitputim/',
    scope: '/pitputim/',
    theme_color: THEME_COLOR,
    background_color: BACKGROUND_COLOR,
  })
  expect(manifest.icons).toEqual([
    { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ])
})
