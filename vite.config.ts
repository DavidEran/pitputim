/// <reference types="vitest/config" />
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { manifestOf, SITES, type Site } from './src/pwa/manifest.ts'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

/** The commit that a site on the web was built from. */
const sha = () => (process.env.CI ? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).slice(0, 7) : 'dev')

/** The name and the icons in index.html. Search engines only hear of the live app. */
const page = ({ name, icons }: Site): Plugin => ({
  name: 'page',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => ({
      html: html.replaceAll('%NAME%', name).replaceAll('%ICONS%', `%BASE_URL%${icons}`),
      tags: icons ? [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' }, injectTo: 'head' }] : [],
    }),
  },
})

// `--mode next` builds the trial address (CONTRIBUTING.md).
export default defineConfig(({ mode }) => {
  const site = mode === 'next' ? SITES.next : SITES.live
  return {
    base: site.base,
    plugins: [
      react(),
      page(site),
      VitePWA({
        registerType: 'prompt',
        injectRegister: false,
        manifest: manifestOf(site),
        // Our own one, since it downloads faster: src/pwa/sw.ts. It is still called sw.js, as on every iPad that has the app.
        strategies: 'injectManifest',
        srcDir: 'src/pwa',
        filename: 'sw.ts',
        // The pictures of the welcome page are not in the app, and neither are the icons of the other site.
        includeManifestIcons: false,
        injectManifest: {
          rollupFormat: 'iife',
          globPatterns: ['**/*.{js,css,html,ico,png,svg,txt,mp3}'],
          // scanic's optional neural network, which the app never loads.
          globIgnores: ['**/scanic-ml*', '**/scanic-wasm_nn*', site === SITES.next ? '{*.png,*.ico,icon.svg}' : 'next-icons/**'],
        },
      }),
    ],
    build: {
      // A drawing is loaded when it is shown, and a word when it is heard. Inside the script, hundreds of them would slow down every start.
      assetsInlineLimit: (file) => (/\.(svg|mp3)$/.test(file) ? false : undefined),
    },
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      __BUILD_SHA__: JSON.stringify(sha()),
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  }
})
