import { defineConfig } from '@playwright/test'

const PORT = 4173
const url = `http://localhost:${PORT}/pitputim/`

/** Screen tests: they play in the built app like a family does, in the engine of Chrome and in the one of Safari (CONTRIBUTING.md). */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  timeout: 60_000,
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
  webServer: { command: `npm run build && npm run build:next && npm run preview -- --port ${PORT} --strictPort`, url, reuseExistingServer: false },
})
