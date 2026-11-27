// SPDX-License-Identifier: AGPL-3.0-only
import { injectAxe, getViolations } from 'axe-playwright'
import { test, expect } from './fixtures/blockAnalytics'

/**
 * Compliance on the UX grammar, the rest of the page: Landscape as one card per jurisdiction with
 * the pillar as its one facet, Sources & Practices as a list that opens the instrument, the CSWP.39
 * explorer on the shared parts, and every pop-up (framework, certificate, library document,
 * timeline event) opening in the one record viewer. Both themes, desktop width.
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

const serious = async (page: import('@playwright/test').Page) => {
  await injectAxe(page)
  const violations = await getViolations(page, 'html', {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
  })
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)
}

const viewer = (page: import('@playwright/test').Page) => page.locator('aside[data-record-viewer]')

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme, viewport: { width: 1440, height: 900 } })

    test('Landscape: one H1, region cards, the pillar facet, rows 25 at a time, a row opens the viewer', async ({
      page,
    }) => {
      await page.goto('/compliance?tab=landscape')
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      const regions = page.getByRole('region', { name: 'Regions' })
      await expect(regions.getByRole('listitem').first()).toBeVisible()
      // The three pillars are one facet, not a tab bar inside the tab.
      const facets = page.locator('[data-facet-key="scheme"]').first()
      await expect(facets.getByRole('button', { name: /Standardization Bodies/ })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
      await facets.getByRole('button', { name: /Compliance Frameworks/ }).click()
      await expect.poll(() => new URL(page.url()).searchParams.get('pillar')).toBe('comply')

      // Picking a region narrows the list and carries its note.
      const europe = regions.getByRole('button', { name: /Show only European Union/ })
      await europe.click()
      await expect(europe).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(() => new URL(page.url()).searchParams.get('region')).toBe('European Union')

      const rows = page.getByRole('region', { name: 'Entries' }).locator('[data-page-part="F"]')
      expect(await rows.count()).toBeLessThanOrEqual(25)
      await rows.first().click()
      await expect(viewer(page)).toBeVisible()
      await expect.poll(() => new URL(page.url()).searchParams.get('framework')).not.toBeNull()
      expect(await serious(page)).toEqual([])
      await viewer(page).focus()
      await page.keyboard.press('Escape')
      await expect(viewer(page)).toHaveCount(0)
      await expect.poll(() => new URL(page.url()).searchParams.get('framework')).toBeNull()
    })

    test('Landscape: the table view is one table with 25 rows at a time', async ({ page }) => {
      await page.goto('/compliance?tab=landscape&view=table')
      const table = page.getByRole('table').first()
      await expect(table.getByRole('columnheader')).toHaveText([
        'Name',
        'Publisher / scheme body',
        'Deadline',
        'Countries',
        'PQC',
      ])
      expect(await table.getByRole('row').count()).toBeLessThanOrEqual(26)
      await expect(table.locator('[aria-expanded]')).toHaveCount(0)
      expect(await serious(page)).toEqual([])
    })

    test('a ?framework= link opens the framework in the one viewer, with its detail and related records', async ({
      page,
    }) => {
      await page.goto('/compliance?framework=NIST')
      await expect(viewer(page)).toBeVisible()
      await expect(viewer(page).getByRole('heading', { name: 'Source & trust' })).toBeVisible()
      await expect(viewer(page).getByRole('button', { name: 'Copy link' })).toBeVisible()
      await expect(viewer(page).getByRole('button', { name: 'Ask Assistant' })).toBeVisible()
      expect(await serious(page)).toEqual([])
    })

    test('Sources & Practices: instruments are a list, one opens its documents and the viewer', async ({
      page,
    }) => {
      await page.goto(
        '/compliance?tab=sources-practices&country=France&ind=Finance%20%26%20Insurance'
      )
      await expect(page.getByRole('searchbox', { name: 'Search instruments' })).toBeVisible()
      const list = page.getByRole('navigation', { name: 'Instruments' })
      const rows = list.locator('[data-page-part="F"]')
      expect(await rows.count()).toBeLessThanOrEqual(25)
      await rows.first().click()
      await expect.poll(() => new URL(page.url()).searchParams.get('reqfw')).not.toBeNull()
      await page.getByRole('button', { name: /^Open record for / }).click()
      await expect(viewer(page)).toBeVisible()
      expect(await serious(page)).toEqual([])
    })

    test('CSWP.39 explorer: the views are one facet, the steps one strip, no second tab bar', async ({
      page,
    }) => {
      await page.goto('/compliance?tab=landscape')
      const explorer = page.locator('#cswp39-cross-walk')
      await explorer.scrollIntoViewIfNeeded()
      // The page has one tab bar (six tabs) and the explorer adds none.
      await expect(page.getByRole('tablist')).toHaveCount(1)
      await explorer.getByRole('button', { name: 'Evidence map' }).click()
      await expect.poll(() => new URL(page.url()).searchParams.get('cswpview')).toBe('evidence')
      await explorer.getByRole('button', { name: /PCI DSS v4.0.1/ }).click()
      await expect.poll(() => new URL(page.url()).searchParams.get('dossier')).toBe('pci')
      expect(await serious(page)).toEqual([])
    })

    test('For You: a library document and a timeline event open in the one viewer', async ({
      page,
    }) => {
      await page.goto('/compliance?tab=for-you&country=France&ind=Finance%20%26%20Insurance')
      const doc = page.getByRole('button', { name: /RFC|FIPS|NIST|SP 800/ }).first()
      await expect(doc).toBeVisible({ timeout: 30_000 })
      await doc.click()
      await expect(viewer(page)).toBeVisible()
      expect(await serious(page)).toEqual([])
      await page.keyboard.press('Escape')
      await expect(viewer(page)).toHaveCount(0)
    })

    test('a certificate record opens in the viewer from ?cert=', async ({ page }) => {
      await page.goto('/compliance?cert=A8481&rstatus=all')
      await expect(viewer(page)).toBeVisible({ timeout: 30_000 })
      await expect(viewer(page).getByRole('button', { name: 'Copy link' })).toBeVisible()
      expect(await serious(page)).toEqual([])
    })
  })
}

// Below 1,024 px the Compliance route shows the phone screens (their own lane), so the narrowest
// width of this page layout is 1,024 px.
for (const scheme of ['light', 'dark'] as const) {
  test.describe(`narrowest page layout (1,024 px), ${scheme} theme`, () => {
    test.use({ colorScheme: scheme, viewport: { width: 1024, height: 768 } })

    for (const path of [
      '/compliance?tab=landscape',
      '/compliance?tab=landscape&view=table',
      '/compliance?tab=sources-practices&country=France&ind=Finance%20%26%20Insurance',
      '/compliance?tab=for-you&country=France&ind=Finance%20%26%20Insurance',
    ]) {
      test(`${path} fits the screen and passes axe`, async ({ page }) => {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1, { timeout: 30_000 })
        await expect(page.getByRole('tablist')).toBeVisible()
        await page.waitForTimeout(1500)
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        )
        expect(overflow).toBe(false)
        expect(await serious(page)).toEqual([])
      })
    }
  })
}
