import { expect, test } from '@playwright/test'
import { button, leaveGame, openGame, startNow } from './steps'

test('a backup brings the cards and the name to another device', async ({ page, browser }) => {
  await startNow(page, 'גל')
  await leaveGame(page)
  await button(page, 'הורים').click()
  await button(page, /גיבוי/).first().click()
  await button(page, 'הכנת גיבוי').click()
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'הורדת הקובץ' }).click()
  const file = await (await download).path()

  const other = await (await browser.newContext()).newPage()
  await other.goto('./')
  await button(other, 'מתחילים').click()
  await button(other, 'יש לי קובץ גיבוי').click()
  await other.locator('input[type=file]').setInputFiles(file)
  await button(other, 'להחליף הכול בגיבוי הזה').click()
  await expect(other.locator('.game-button')).toHaveCount(12)
  await expect(other.locator('.child-button')).toContainText('גל')
  await openGame(other, 'memory')
  await expect(other.locator('.game-memory')).toBeVisible()
})
