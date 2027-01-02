import { expect, test } from '@playwright/test'
import { backHome, button, drag, findAll, leaveGame, openGame, road, settle, startNow, tap, theEnd } from './steps'

test('a new family plays the first game to its end', async ({ page }) => {
  await startNow(page)
  for (let done = 0; done < 6; done++) {
    await expect(road(page, done, 6)).toBeVisible()
    await tap(page, 'לכרטיסייה הבאה')
  }
  await theEnd(page)
  await backHome(page)
})

test('a game without a mistake brings a sticker, and it stays where it was stuck', async ({ page }) => {
  await startNow(page)
  await leaveGame(page)
  await openGame(page, 'find')
  await findAll(page)
  await theEnd(page)
  const sticker = page.locator('.end-sticker')
  await expect(sticker).toContainText('בלי אף טעות!')
  await sticker.click()

  await drag(page, page.locator('.tray-sticker'), page.locator('.album-page'), [0.3, 0.75])
  await expect(page.locator('.album-page .stuck')).toHaveCount(1)
  await button(page, 'חזרה').click()
  await expect(page.locator('.game-button')).toHaveCount(12)
  await page.reload()
  await page.locator('.album-button').click()
  await expect(page.locator('.album-page .stuck')).toHaveCount(1)
  await expect(page.locator('.tray-sticker')).toHaveCount(0)
})

test('a story is heard, put in order and told', async ({ page }) => {
  await startNow(page)
  await leaveGame(page)
  await openGame(page, 'story')
  await page.locator('.story-choice').first().click()
  const pictures = page.locator('.strip-picture img')
  for (let heard = 1; heard < 3; heard++) {
    await expect(pictures).toHaveCount(heard)
    await tap(page, 'לתמונה הבאה')
  }
  await expect(pictures).toHaveCount(3)
  const order = await pictures.evaluateAll((all) => all.map((img) => new URL((img as HTMLImageElement).src).pathname))
  await tap(page, 'לסדר את הסיפור')
  // The last picture finds its place by itself.
  for (const [i, src] of order.slice(0, 2).entries()) {
    await expect(page.locator('.story-loose .card:not(:disabled)')).toHaveCount(3 - i)
    await settle(page)
    await page.locator(`.story-loose img[src="${src}"]`).click()
    await expect(pictures).toHaveCount(i + 1)
  }
  await expect(page.getByRole('heading', { name: 'עכשיו מספרים את הסיפור!' })).toBeVisible()
  await tap(page, 'סיפרנו ביחד')
  await theEnd(page)
  await backHome(page)
})
