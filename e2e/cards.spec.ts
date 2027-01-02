import { expect, type Page } from '@playwright/test'
import { test } from './profile'
import { button, leaveGame, startNow } from './steps'

/** A photo without a clear card in it, so the page for cropping opens. */
async function takePhoto(page: Page): Promise<void> {
  const data = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 400, height: 300 })
    const draw = canvas.getContext('2d')!
    draw.fillStyle = '#b5d6ea'
    draw.fillRect(0, 0, 400, 300)
    draw.fillStyle = '#c98f3c'
    draw.arc(200, 160, 60, 0, 7)
    draw.fill()
    return canvas.toDataURL('image/png').split(',')[1]
  })
  // The first of the big buttons is the camera.
  await page.locator('input[type=file]').nth(1).setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') })
  await button(page, 'שמירה').click()
}

async function openFirstSet(page: Page): Promise<void> {
  await button(page, 'הורים').click()
  await button(page, /^כרטיסיות/).click()
  await button(page, /המילים הראשונות/).click()
  await expect(page.locator('.tile')).toHaveCount(6)
}

const tile = (page: Page, name: string) => page.locator('.tile', { has: page.getByText(name, { exact: true }) })
/** A drawing has an address of its own, and a photo comes out of the device. */
const DRAWING = /\/dog-/
const PHOTO = /^blob:/

test("the family's own picture takes the place of a drawing, and one tap brings the drawing back", async ({ page }) => {
  await startNow(page)
  await leaveGame(page)
  await openFirstSet(page)
  const dog = tile(page, 'כלב')
  await expect(dog.locator('img')).toHaveAttribute('src', DRAWING)
  await dog.click()
  const choice = (name: string) => page.getByRole('radio', { name, exact: true })
  const shown = page.locator('.word-picture img')
  await expect(choice('ציור מוכן')).toBeChecked()

  await choice('תמונה שלנו').click()
  await takePhoto(page)
  await expect(choice('תמונה שלנו')).toBeChecked()
  await expect(shown).toHaveAttribute('src', PHOTO)
  await button(page, 'חזרה').click()
  await expect(dog.locator('img')).toHaveAttribute('src', PHOTO)

  await dog.click()
  await choice('ציור מוכן').click()
  await expect(shown).toHaveAttribute('src', DRAWING)
  // The photo waits, and now they can take turns too.
  await choice('שתיהן').click()
  await expect(shown).toHaveCount(2)
})

test('a photo with the name of a card takes the place of its drawing', async ({ page }) => {
  await startNow(page)
  await leaveGame(page)
  await openFirstSet(page)
  await button(page, 'צילום והעלאת תמונות').click()
  await takePhoto(page)
  await button(page, 'לכתוב שמות ולהקליט').click()
  await page.getByRole('textbox', { name: 'המילה' }).fill('כלב')
  await page.getByRole('textbox', { name: 'המילה' }).blur()
  await button(page, 'להחליף את הציור').click()
  await button(page, 'חזרה לכרטיסיות').click()
  await expect(page.locator('.tile')).toHaveCount(6)
  await expect(tile(page, 'כלב').locator('img')).toHaveAttribute('src', PHOTO)
})
