// SPDX-License-Identifier: AGPL-3.0-only
// The AI and Quantum pages open at desktop and phone width: the main heading and one interactive
// control render, and the page logs no console errors. Local tier: it runs on the dev server.
import { test, expect, type Page } from '@playwright/test'

const PAGES = [
  { path: '/ai', heading: 'AI in cybersecurity' },
  { path: '/quantum', heading: 'Quantum computing and quantum cryptography' },
]
const WIDTHS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 1 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
  })
})

/** Console errors and uncaught exceptions; a request blocked on purpose (analytics hosts) is not one. */
function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    if (/Failed to load resource|ERR_NAME_NOT_RESOLVED|ERR_BLOCKED/.test(m.text())) return
    errors.push(`console: ${m.text()}`)
  })
  return errors
}

for (const { path, heading } of PAGES) {
  for (const { name, width, height } of WIDTHS) {
    test(`${path} at ${name} width shows its heading and a control, with no console errors`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      const errors = watchErrors(page)
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
      await expect(
        page.getByRole('main').locator('button:visible, a[href]:visible').first()
      ).toBeVisible()
      expect(errors).toEqual([])
    })
  }
}
