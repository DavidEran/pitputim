import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test as base } from '@playwright/test'

/**
 * For a family that adds photos or recordings. Playwright's pages are like private windows, and there Safari keeps
 * no files in its database. So here the browser gets a folder of its own, as at home.
 */
export const test = base.extend({
  context: async ({ playwright, browserName, baseURL, viewport, locale, hasTouch }, use) => {
    const folder = await mkdtemp(join(tmpdir(), 'pitputim-'))
    const context = await playwright[browserName].launchPersistentContext(folder, { baseURL, viewport, locale, hasTouch })
    await use(context)
    await context.close()
    await rm(folder, { recursive: true, force: true })
  },
  page: async ({ page }, use, info) => {
    await use(page)
    if (info.status === info.expectedStatus) return
    // What the app itself wrote down for its error report.
    const errors = await page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes('errors')).map((key) => localStorage.getItem(key)))
    console.log('errors in the app:', errors)
  },
})
