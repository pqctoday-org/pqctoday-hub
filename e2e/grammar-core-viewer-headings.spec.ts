// SPDX-License-Identifier: AGPL-3.0-only
import { injectAxe, getViolations } from 'axe-playwright'
import { test, expect } from './fixtures/blockAnalytics'

/**
 * Cross-cutting grammar rules in a real browser, both themes, desktop and phone:
 * - the heading order is valid on the converted pages (axe "heading-order"),
 * - the record viewer sits above the top bar with no page class,
 * - the viewer's Related slot is filled from the knowledge links,
 * - Ask Assistant replaces the viewer and the Assistant shows "Back to record".
 */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem('pqc-tour-completed', 'true')
  })
})

const headingOrder = async (page: import('@playwright/test').Page) => {
  await injectAxe(page)
  const violations = await getViolations(page, 'html', {
    runOnly: { type: 'rule', values: ['heading-order'] },
  })
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)
}

const ROUTES = ['/threats', '/timeline', '/algorithms', '/library', '/leaders', '/compliance']

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'phone', width: 390, height: 844 },
] as const

for (const scheme of ['light', 'dark'] as const) {
  for (const vp of VIEWPORTS) {
    test.describe(`${scheme} theme, ${vp.name}`, () => {
      test.use({
        colorScheme: scheme,
        viewport: { width: vp.width, height: vp.height },
        reducedMotion: 'reduce',
      })

      for (const route of ROUTES) {
        test(`${route}: heading order is valid`, async ({ page }) => {
          await page.goto(route)
          await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
          expect(await headingOrder(page)).toEqual([])
        })
      }

      // The phone shows /threats in its own mobile view (not the grammar viewer), so the viewer checks run on desktop.
      test('/threats: an open record keeps a valid heading order and sits above the top bar', async ({
        page,
      }) => {
        test.skip(vp.name === 'phone', 'the phone has its own mobile threats view')
        await page.goto('/threats?open=FIN-001')
        const viewer = page.locator('aside[data-record-viewer]')
        await expect(viewer).toBeVisible({ timeout: 30_000 })
        expect(await headingOrder(page)).toEqual([])
        // The viewer's own first row is on top: the element at its top-left corner is the viewer.
        const onTop = await viewer.evaluate((el) => {
          const r = el.getBoundingClientRect()
          const hit = document.elementFromPoint(r.left + 8, r.top + 8)
          return Boolean(hit && el.contains(hit))
        })
        expect(onTop).toBe(true)
        await expect(viewer.locator('[data-slot="V8"]')).toBeVisible()
      })
    })
  }
}

test.describe('Ask Assistant replaces the viewer', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

  test('Back to record puts the viewer in place again', async ({ page }) => {
    await page.goto('/threats?open=FIN-001')
    const viewer = page.locator('aside[data-record-viewer]')
    await expect(viewer).toBeVisible({ timeout: 30_000 })

    await viewer.getByRole('button', { name: 'Ask Assistant' }).click()
    const drawer = page.getByRole('region', { name: 'Assistant' })
    await expect(drawer).toBeVisible()
    await expect(page.locator('aside[data-record-viewer]')).toHaveCount(0)
    // the record stays in the address while the Assistant has its place
    expect(new URL(page.url()).searchParams.get('open')).toBe('FIN-001')

    await drawer.getByRole('button', { name: 'Back to record' }).click()
    await expect(page.getByRole('region', { name: 'Assistant' })).toHaveCount(0)
    await expect(page.locator('aside[data-record-viewer]')).toBeVisible()
    await expect(page.locator('aside[data-record-viewer]')).toBeFocused()
  })

  test('closing the Assistant another way brings the viewer back', async ({ page }) => {
    await page.goto('/threats?open=FIN-001')
    const viewer = page.locator('aside[data-record-viewer]')
    await expect(viewer).toBeVisible({ timeout: 30_000 })
    await viewer.getByRole('button', { name: 'Ask Assistant' }).click()
    const drawer = page.getByRole('region', { name: 'Assistant' })
    await drawer.getByRole('button', { name: 'Close' }).click()
    await expect(page.locator('aside[data-record-viewer]')).toBeVisible()
  })
})
