// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'

/**
 * On a phone a tool pins its next operation above the bottom bar (PINNED_NEXT_ON_PHONE). The
 * achievement toast that opening a tool unlocks must sit above that pinned button and above the
 * bottom bar, never on top of them: the pinned action stays visible and clickable while the toast
 * shows.
 */
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

type Box = { x: number; y: number; width: number; height: number }
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

test('the achievement toast does not cover the pinned next operation on a phone', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    // The toast waits until the guided tour is done.
    localStorage.setItem('pqc-tour-completed', 'true')
  })
  await page.goto('/playground/qrng-demo')

  const pinned = page.locator('[data-tool-frame] .pinned-next-on-phone:visible').first()
  await expect(pinned).toBeVisible()
  const toast = page.getByRole('status', { name: /^Achievement unlocked/ })
  await expect(toast).toBeVisible({ timeout: 10_000 })
  // Let the slide-in settle before measuring (the toast stays for 5 s).
  await page.waitForTimeout(1_000)

  const toastBox = (await toast.boundingBox())!
  const pinnedBox = (await pinned.boundingBox())!
  const navBox = (await page.getByRole('navigation', { name: 'Main navigation' }).boundingBox())!
  expect(overlaps(toastBox, pinnedBox)).toBe(false)
  expect(toastBox.y + toastBox.height).toBeLessThanOrEqual(pinnedBox.y)
  expect(toastBox.y + toastBox.height).toBeLessThanOrEqual(navBox.y)
  // The pinned button is still the top element at its centre, so a tap reaches it.
  const onTop = await pinned.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return !!hit && (hit === el || el.contains(hit))
  })
  expect(onTop).toBe(true)
  await expect(toast).toBeVisible()
  await pinned.click({ trial: true, timeout: 2_000 })
})
