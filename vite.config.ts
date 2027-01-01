/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { BASE, manifest } from './src/pwa/manifest.ts'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['apple-touch-icon-180x180.png', 'icon.svg'],
      manifest,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,txt,webmanifest}'],
        // scanic's optional neural network, which the app never loads.
        globIgnores: ['**/scanic-ml*', '**/scanic-wasm_nn*'],
      },
    }),
  ],
  build: {
    // A drawing is loaded when it is shown. Inside the script, hundreds of them would slow down every start.
    assetsInlineLimit: (file) => (file.endsWith('.svg') ? false : undefined),
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_SHA__: JSON.stringify((process.env.GITHUB_SHA ?? 'dev').slice(0, 7)),
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
