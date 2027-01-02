import { expect, type Locator, type Page } from '@playwright/test'

/** What a family does, step by step. */

/** The six words of "start now", and the name of each drawing. */
export const WORDS: Record<string, string> = { כלב: 'dog', 'ילד אוכל': 'eat_m', אוטו: 'car', 'ילד קופץ': 'jump', כדור: 'ball', 'ילד ישן': 'sleep' }

/** The games ignore a tap that comes right after a change, since children tap twice. */
export const settle = (page: Page): Promise<void> => page.waitForTimeout(500)

export const button = (page: Page, name: string | RegExp): Locator => page.getByRole('button', { name, exact: typeof name === 'string' })

/** A tap in a game, when it is ready for one. */
export async function tap(page: Page, name: string): Promise<void> {
  await expect(button(page, name)).toBeVisible()
  await settle(page)
  // What calls for a tap moves all the time, and Playwright would wait for it to stand still.
  await button(page, name).click({ force: true })
}

export const openGame = (page: Page, game: string): Promise<void> => page.locator(`.tint-${game}`).click({ force: true })

/** From the link to the first game, without recordings. */
export async function startNow(page: Page, name = ''): Promise<void> {
  await page.goto('./')
  await button(page, 'מתחילים').click()
  if (name) await page.getByLabel('שם').fill(name)
  await button(page, 'מתחילים עכשיו').click()
  await expect(page.getByRole('heading', { name: 'הקלטות · 1 מתוך 6' })).toBeVisible()
  await button(page, 'אקליט אחר כך').click()
  await button(page, 'לשחק').click()
  await expect(page.locator('.game-teach')).toBeVisible()
}

/** How far the racer came on its road. */
export const road = (page: Page, done: number, of: number): Locator => page.getByRole('img', { name: `${done} מתוך ${of}`, exact: true })

/** Out of a game that was not played yet, to the twelve games. */
export async function leaveGame(page: Page): Promise<void> {
  await button(page, 'עצירה').click()
  await button(page, 'לסיים ולחזור למסך הראשי').click()
  await expect(page.locator('.game-button')).toHaveCount(12)
}

/** The end of a game. It ignores taps in its first second, since a child may still be tapping. */
export async function theEnd(page: Page): Promise<void> {
  await expect(page.locator('.end-screen')).toBeVisible()
  await page.waitForTimeout(1200)
}

export async function backHome(page: Page): Promise<void> {
  await button(page, 'למסך הראשי').click()
  await expect(page.locator('.game-button')).toHaveCount(12)
}

/** One tap per question, always on the right card. The word stands in the corner, since nobody recorded it. */
export async function findAll(page: Page): Promise<void> {
  const say = page.locator('.say-now b')
  const end = page.locator('.end-screen')
  const open = page.locator('.choices .card:not(:disabled)')
  for (let asked = 0; asked < 20; asked++) {
    await expect(open.first().or(end)).toBeVisible()
    if (await end.count()) return
    const word = await say.innerText()
    await settle(page)
    await open.filter({ has: page.locator(`img[src*="/${WORDS[word]}-"]`) }).click()
    await expect(open).toHaveCount(0)
  }
}

/** With a finger on `from`, to a place on `to`, given in parts of its size. */
export async function drag(page: Page, from: Locator, to: Locator, [x, y]: [number, number]): Promise<void> {
  const a = (await from.boundingBox())!
  const b = (await to.boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 12 })
  await page.mouse.up()
}
