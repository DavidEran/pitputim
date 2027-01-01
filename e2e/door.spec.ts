import { expect, test } from '@playwright/test'
import { button, leaveGame, startNow } from './steps'

test.describe('on a phone', () => {
  test.use({
    viewport: { width: 390, height: 664 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  })
  test('the link says what this is, and where it fits', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByRole('heading', { name: 'פטפוטים', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'פותחים במסך גדול' })).toBeVisible()
    await expect(button(page, 'לשלוח את הקישור')).toBeVisible()
    await expect(page.getByText('סובבו את המסך')).toBeHidden()
    // Nothing is locked.
    await button(page, 'לפתוח בכל זאת בטלפון').click()
    await expect(page.getByRole('heading', { name: 'ברוכים הבאים לפטפוטים' })).toBeAttached()
  })
})

test.describe('on an iPad that is held upright', () => {
  test.use({
    viewport: { width: 744, height: 1133 },
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  })
  test('the way to the home screen is in sight, and comes back with the next visit', async ({ page, context }) => {
    await page.goto('./')
    await expect(page.getByRole('heading', { name: 'בוחרים "הוספה למסך הבית"' })).toBeVisible()
    await button(page, 'לנסות קודם כאן, בלי להתקין').click()
    await expect(page.getByText('סובבו את המסך')).toBeVisible()
    const next = await context.newPage()
    await next.goto('./')
    await expect(next.getByRole('heading', { name: 'מתחילים בשלושה צעדים' })).toBeVisible()
  })
})

test('whoever played on this computer is in the game at once', async ({ page, context }) => {
  await startNow(page)
  await leaveGame(page)
  const next = await context.newPage()
  await next.goto('./')
  await expect(next.locator('.game-button')).toHaveCount(12)
})

test('the trial address has its own name and its own data', async ({ page, context }) => {
  await startNow(page, 'גל')
  await leaveGame(page)
  // From here on the service worker of the live app answers, and the trial is inside its address.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()

  const next = await context.newPage()
  await next.goto('./next/')
  await expect(next).toHaveTitle('פטפוטים ניסיון')
  await button(next, 'מתחילים').click()
  await next.getByLabel('שם').fill('ניסיון')
  await button(next, 'מתחילים עכשיו').click()
  await expect(next.getByRole('heading', { name: 'הקלטות · 1 מתוך 6' })).toBeVisible()
  await next.reload()
  await expect(next.locator('.child-button')).toContainText('ניסיון')
  expect(await next.evaluate(() => navigator.serviceWorker.ready.then((r) => new URL(r.scope).pathname))).toBe('/pitputim/next/')

  await page.reload()
  await expect(page.locator('.child-button')).toContainText('גל')
})

test('after the first visit it works without a network', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'only here the network can be cut for a service worker')
  await startNow(page)
  await leaveGame(page)
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('.game-button')).toHaveCount(12)
  await page.locator('.album-button').click()
  await expect(page.locator('.album-ground').first()).toHaveJSProperty('complete', true)
  expect(await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).length)).toBe(0)
})
