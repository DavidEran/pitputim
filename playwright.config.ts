import { defineConfig } from '@playwright/test'

const PORT = 4173
/** A site that is up already, to play on it after a deployment. */
const site = process.env.SITE
const url = site ?? `http://localhost:${PORT}/pitputim/`

/** Screen tests: they play in the built app like a family does, in the engine of Chrome and in the one of Safari (CONTRIBUTING.md). */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  // Over the internet, both addresses download for a while before they work without it.
  timeout: site ? 180_000 : 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: url,
    locale: 'he-IL',
    // An iPad mini, held sideways.
    viewport: { width: 1133, height: 744 },
    hasTouch: true,
    trace: 'off',
  },
  projects: [
    { name: 'chrome', use: { browserName: 'chromium' } },
    { name: 'safari', use: { browserName: 'webkit' } },
  ],
  // Always what is in the code now, with the trial address inside it.
  webServer: site ? undefined : { command: `npm run build && npm run build:next && npm run preview -- --port ${PORT} --strictPort`, url, reuseExistingServer: false },
})
