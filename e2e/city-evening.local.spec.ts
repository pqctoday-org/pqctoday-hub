// SPDX-License-Identifier: AGPL-3.0-only
// The City by day and in the evening: the choice works from the keyboard, is written to the address,
// stays while places open and close, and is remembered for the visit. Local tier only: the City needs
// WebGL, which runs here on a software renderer.
import { test, expect, type Page } from '@playwright/test'

test.use({
  viewport: { width: 1440, height: 900 },
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
})

test.beforeEach(async ({ page }) => {
  test.setTimeout(150_000)
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 1 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-world-intro-storage',
      JSON.stringify({ state: { hasSeenWorldIntro: true }, version: 1 })
    )
    if (!sessionStorage.getItem('world-city-view-choice'))
      sessionStorage.setItem('world-city-view-choice', '3d')
  })
})

const choice = (page: Page, name: 'Day' | 'Evening') =>
  page.getByRole('radiogroup', { name: 'Time of day in the City' }).getByRole('radio', { name })

/** How bright the sea is at the right of the scene, clear of the haze at the horizon, from 0 to 255. */
async function seaBrightness(page: Page) {
  const png = await page.screenshot({ clip: { x: 1300, y: 260, width: 60, height: 40 } })
  return page.evaluate(async (b64) => {
    const img = new Image()
    img.src = `data:image/png;base64,${b64}`
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.width
    canvas.height = img.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0)
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    let sum = 0
    for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1] + data[i + 2]) / 3
    return sum / (data.length / 4)
  }, png.toString('base64'))
}

test('Evening is chosen with the keyboard, darkens the City, and is remembered', async ({
  page,
}) => {
  await page.goto('/world?level=city')
  await expect(choice(page, 'Day')).toHaveAttribute('aria-checked', 'true', { timeout: 60_000 })
  await expect.poll(() => seaBrightness(page), { timeout: 60_000 }).toBeGreaterThan(150)
  await choice(page, 'Day').focus()
  await page.keyboard.press('ArrowRight')
  await expect(choice(page, 'Evening')).toBeFocused()
  await expect(choice(page, 'Evening')).toHaveAttribute('aria-checked', 'true')
  await expect(page).toHaveURL(/[?&]light=evening/)
  await expect.poll(() => seaBrightness(page), { timeout: 60_000 }).toBeLessThan(130)

  // Remembered for the visit, also where the address does not say it.
  await page.goto('/world?level=city')
  await expect(choice(page, 'Evening')).toHaveAttribute('aria-checked', 'true', { timeout: 60_000 })
  await choice(page, 'Day').click()
  await expect(choice(page, 'Day')).toHaveAttribute('aria-checked', 'true')
  await expect.poll(() => seaBrightness(page), { timeout: 60_000 }).toBeGreaterThan(150)
})

test('an evening link opens in the evening and keeps it while places open and close', async ({
  page,
}) => {
  await page.goto('/world?level=city&building=bank&light=evening')
  const panel = page.locator('aside[data-world-building]')
  await expect(panel).toBeVisible({ timeout: 60_000 })
  await expect(choice(page, 'Evening')).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(page).toHaveURL(/[?&]light=evening/)
  await expect(choice(page, 'Evening')).toHaveAttribute('aria-checked', 'true')
})

test('the flat map has no time of day', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('world-city-view-choice', 'flat'))
  await page.goto('/world?level=city&light=evening')
  await expect(page.getByRole('button', { name: 'Back to 3D' })).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('radiogroup', { name: 'Time of day in the City' })).toHaveCount(0)
})
