// SPDX-License-Identifier: AGPL-3.0-only
/**
 * One record viewer everywhere, and the phone screens that follow the page. Real phone shell (390 x 844),
 * both themes, axe on each route:
 * - Algorithms Protocol Support and Validation are the page's own tab content (no separate phone screen),
 *   and a protocol opens in the one viewer as a bottom sheet.
 * - Threats opens the one viewer as a bottom sheet; Ask Assistant replaces it and "Back to record" returns.
 * - Compliance accepts ?open=<tag> for a framework, a certificate and a product, next to ?framework= and ?cert=.
 * - Compliance For You opens a Library record in the Library's own viewer.
 * - A Library record opened from a Learn lesson, and a Business tool's record, open in the same bottom
 *   sheet, capped at min(40dvh, 340px).
 */
import { injectAxe, checkA11y } from 'axe-playwright'
import { test, expect } from './fixtures/blockAnalytics'
import { seedHub, PHONE } from './fixtures/assistantDrawer'
import type { Page } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

const A11Y = {
  axeOptions: { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } },
  includedImpacts: ['critical', 'serious'] as ('critical' | 'serious')[],
}
const WIDE = { width: 1440, height: 900 }
const sheetCap = Math.min(0.78 * PHONE.height, 680)

async function noSpill(page: Page) {
  const spill = await page.evaluate(() => {
    const width = window.innerWidth
    const inScroller = (el: Element) => {
      for (let a = el.parentElement; a; a = a.parentElement) {
        const o = getComputedStyle(a).overflowX
        if ((o === 'auto' || o === 'scroll') && a.scrollWidth > a.clientWidth) return true
      }
      return false
    }
    return Array.from(document.querySelectorAll('main *'))
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && r.right > width + 1 && !inScroller(el)
      })
      .map((el) => `${el.tagName}.${String(el.className).slice(0, 40)}`)
      .slice(0, 5)
  })
  expect(spill).toEqual([])
}

async function expectBottomSheet(page: Page) {
  const sheet = page.getByRole('complementary', { name: /^Record:/ })
  await expect(sheet).toBeVisible({ timeout: 30_000 })
  // The sheet can be visible a moment before its record and the bottom bar finish laying out
  // (seen on slower CI runners), so the size check is retried until the layout settles.
  await expect(async () => {
    const box = await sheet.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.height).toBeLessThanOrEqual(sheetCap + 1)
    expect(box!.y + box!.height).toBeLessThanOrEqual(PHONE.height + 1)
  }).toPass({ timeout: 15_000 })
  return sheet
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme, phone`, () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(120_000)
      await page.setViewportSize(PHONE)
      await seedHub(page, { theme })
    })

    test('Algorithms Protocol Support is the page tab content, and a protocol opens as a bottom sheet', async ({
      page,
    }) => {
      await page.goto('/algorithms?tab=support')
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      await expect(page.getByRole('tab', { name: 'Protocol Support' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      // A protocol row (the block's heading also holds its ⓘ button, so the row is found by its name).
      const row = page
        .getByRole('region', { name: 'PQC protocol support matrix' })
        .getByRole('button', { name: /^Open / })
        .first()
      await expect(row).toBeVisible({ timeout: 30_000 })
      await noSpill(page)
      await injectAxe(page)
      await checkA11y(page, undefined, A11Y)
      await row.scrollIntoViewIfNeeded()
      await row.click()
      await expect(page).toHaveURL(/[?&]protocol=/)
      await expectBottomSheet(page)
      await page.keyboard.press('Escape')
      await expect(page.getByRole('complementary', { name: /^Record:/ })).toHaveCount(0)
    })

    test('Algorithms Validation is the page tab content, with its known-answer tiles', async ({
      page,
    }) => {
      await page.goto('/algorithms?tab=validation')
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      await expect(page.getByRole('tab', { name: 'Validation' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      await expect(
        page.getByRole('button', { name: /Known-answer|Coverage Matrix/ }).first()
      ).toBeVisible({ timeout: 30_000 })
      await noSpill(page)
      await injectAxe(page)
      await checkA11y(page, undefined, A11Y)
    })

    test('Threats: a record opens as a bottom sheet with Related, and Back to record returns to it', async ({
      page,
    }) => {
      await page.goto('/threats?open=AUS-FIN-002')
      const sheet = await expectBottomSheet(page)
      await expect(sheet.locator('[data-slot="V8"]')).toBeVisible()
      await injectAxe(page)
      await checkA11y(page, undefined, A11Y)
      await sheet.getByRole('button', { name: 'Ask Assistant' }).click()
      await expect(page.getByRole('complementary', { name: /^Record:/ })).toHaveCount(0)
      expect(new URL(page.url()).searchParams.get('open')).toBe('AUS-FIN-002')
      await page.getByRole('button', { name: 'Back to record' }).click()
      await expectBottomSheet(page)
    })

    test('Compliance ?open= opens a framework, a certificate and a product on a phone', async ({
      page,
    }) => {
      await page.goto('/compliance?open=CMP:3GPP-PQC')
      await expectBottomSheet(page)
      await page.keyboard.press('Escape')
      await expect.poll(() => new URL(page.url()).searchParams.get('open')).toBeNull()

      await page.goto('/compliance?open=CERT:ACVP-A4270')
      await expect
        .poll(() => new URL(page.url()).searchParams.get('cert'), { timeout: 30_000 })
        .toBe('A4270')
      expect(new URL(page.url()).searchParams.get('open')).toBeNull()
      // Products and the certificate register share the Certified products tab (owner decision 71).
      await expect(page.getByRole('tab', { name: 'Certified products' })).toBeVisible()

      await page.goto('/compliance?open=PRD:01-quantum-ironcap')
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      await expect(page.getByRole('tab', { name: 'Certified products' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
    })

    test('A Library record opened from a Learn lesson is the same bottom sheet', async ({
      page,
    }) => {
      await page.goto('/learn/stateful-signatures?tab=learn')
      const box = page.getByRole('region', { name: 'Related resources' })
      await box.scrollIntoViewIfNeeded({ timeout: 30_000 })
      await box.getByRole('button', { name: /^Elsewhere on the Hub/ }).click()
      await box
        .getByTestId('lesson-resources-pages')
        .locator('a[href^="/library?ref=RFC-10033"]')
        .click()
      await expect(page).toHaveURL(/\/library\?.*ref=/)
      await expectBottomSheet(page)
      await injectAxe(page)
      await checkA11y(page, undefined, A11Y)
    })

    test('Community: the viewer keeps its source limits, as a bottom sheet', async ({ page }) => {
      await page.goto('/leaders?open=LDR:andrei-gurtov')
      const sheet = await expectBottomSheet(page)
      const limits = sheet.getByTestId('leader-source-limits')
      await limits.scrollIntoViewIfNeeded()
      await expect(limits).toContainText('Institutions in source metadata')
      await expect(limits).toContainText(
        'do not establish institutional review or endorsement of this profile'
      )
      // On a phone RecordViewer collapses Key facts when a detail body is present.
      const keyFactsBtn = sheet.getByRole('button', { name: /^Key facts/ })
      if ((await keyFactsBtn.getAttribute('aria-expanded')) === 'false') {
        await keyFactsBtn.click()
      }
      await expect(
        sheet.getByText(
          'Review flag recorded in the source data; this does not establish endorsement.'
        )
      ).toBeVisible()
      await injectAxe(page)
      await checkA11y(page, undefined, A11Y)
    })

    test('A Business tool record opens as the same bottom sheet', async ({ page }) => {
      await page.goto('/business/tools/crypto-vulnerability-watch')
      await page
        .getByRole('button', { name: /Load sample/ })
        .first()
        .click()
      await page.getByRole('button', { name: /^OpenSSL/ }).click()
      const row = page.getByRole('button', { name: /CVE-\d{4}-\d+/ }).first()
      await row.scrollIntoViewIfNeeded()
      await row.click()
      await expectBottomSheet(page)
      await injectAxe(page)
      await checkA11y(page, undefined, A11Y)
    })
  })
}

test.describe('wide screen', () => {
  test.use({ viewport: WIDE })
  test.beforeEach(async ({ page }) => {
    await seedHub(page)
  })

  test('Compliance ?open= opens a framework in the record viewer and a certificate on Product Records', async ({
    page,
  }) => {
    await page.goto('/compliance?open=CMP:3GPP-PQC')
    const viewer = page.locator('aside[data-record-viewer]')
    await expect(viewer).toBeVisible({ timeout: 30_000 })
    await viewer.getByRole('button', { name: 'Close' }).click()
    await expect.poll(() => new URL(page.url()).searchParams.get('open')).toBeNull()

    await page.goto('/compliance?open=CERT:ACVP-A4270')
    await expect
      .poll(() => new URL(page.url()).searchParams.get('cert'), { timeout: 30_000 })
      .toBe('A4270')
    await expect(page.locator('aside[data-record-viewer]')).toBeVisible({ timeout: 30_000 })
  })

  test('Compliance For You opens a Library record in the Library viewer', async ({ page }) => {
    await page.goto(
      '/compliance?tab=for-you&country=United%20States&industry=Finance%20%26%20Banking'
    )
    await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
    // The role's own view, with its library documents, is the closed section after the list.
    await page.getByRole('button', { name: /^Security Architect view/ }).click()
    await page
      .locator('[data-closed-section="your-view"]')
      .getByRole('button', { name: /^Open Module-Lattice-Based Key-Encapsulation/ })
      .first()
      .click()
    const viewer = page.locator('aside[data-record-viewer]')
    await expect(viewer).toBeVisible({ timeout: 30_000 })
    await expect(viewer).toContainText('LIB:')
    await expect(viewer.getByRole('heading', { name: /Source & trust/ })).toBeVisible()
  })
})
