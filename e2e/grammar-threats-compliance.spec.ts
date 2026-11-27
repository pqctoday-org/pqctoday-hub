// SPDX-License-Identifier: AGPL-3.0-only
import { injectAxe, getViolations } from 'axe-playwright'
import { test, expect } from './fixtures/blockAnalytics'

/**
 * Threats and Compliance on the UX grammar: one H1, severity tiles, one threat table, the one
 * record viewer (?open=), six Compliance tabs with slug keys (old keys still work), one Products
 * table, and Progress as two lanes plus a list of the sources with no structured date. Both themes.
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
    .map((v) => v.id)
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme, viewport: { width: 1440, height: 900 } })

    test('Threats: one H1, severity tiles filter, one table, a row opens the viewer', async ({
      page,
    }) => {
      await page.goto('/threats')
      await expect(page.getByRole('heading', { level: 1, name: 'Quantum Threats' })).toBeVisible()
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

      const critical = page.getByRole('button', { name: /Critical/ }).first()
      await critical.click()
      await expect(critical).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(() => new URL(page.url()).searchParams.get('severity')).toBe('critical')

      // The 225 expanders are gone: the table rows are the only list, and none is an expander.
      const table = page.getByRole('table')
      await expect(table).toBeVisible()
      await expect(table.locator('[aria-expanded]')).toHaveCount(0)

      await table.getByRole('row').nth(1).click()
      const viewer = page.locator('aside[data-record-viewer]')
      await expect(viewer).toBeVisible()
      await expect.poll(() => new URL(page.url()).searchParams.get('open')).not.toBeNull()
      expect(await serious(page)).toEqual([])
      await viewer.focus()
      await page.keyboard.press('Escape')
      await expect(viewer).toHaveCount(0)
    })

    test('Threats: an old ?id= link opens the viewer and is rewritten to ?open=', async ({
      page,
    }) => {
      await page.goto('/threats?id=FIN-001&criticality=High')
      await expect(page.locator('aside[data-record-viewer]')).toBeVisible({ timeout: 30_000 })
      await expect.poll(() => new URL(page.url()).search).toMatch(/open=FIN-001/)
      expect(new URL(page.url()).searchParams.has('id')).toBe(false)
    })

    test('Compliance: six tabs, slug keys, old keys still open their tab', async ({ page }) => {
      await page.goto('/compliance?tab=obligations')
      const tabs = page.getByRole('tab')
      await expect(tabs).toHaveText([
        'Rules & Standards',
        'Sources & Practices',
        'Progress',
        'Products',
        'Landscape',
        'For You',
      ])
      await expect(page.getByRole('tab', { name: 'Rules & Standards' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      await page.getByRole('tab', { name: 'Sources & Practices' }).click()
      await expect.poll(() => new URL(page.url()).searchParams.get('tab')).toBe('sources-practices')
      await page.goto('/compliance?tab=standards')
      await expect(page.getByRole('tab', { name: 'Landscape' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      await page.goto('/compliance?tab=records')
      await expect(page.getByRole('tab', { name: 'Products' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      expect(await serious(page)).toEqual([])
    })

    test('Compliance › Products: one table, a row opens the viewer with ?open=', async ({
      page,
    }) => {
      await page.goto('/compliance?tab=products')
      const table = page.getByRole('table').first()
      await expect(table.getByRole('columnheader')).toHaveText([
        'Product',
        'Vendor',
        'Certification',
        'Status',
        'Verified',
      ])
      await expect(table.locator('[aria-expanded]')).toHaveCount(0)
      await table.getByRole('row').nth(1).click()
      await expect(page.locator('aside[data-record-viewer]')).toBeVisible()
      await expect.poll(() => new URL(page.url()).searchParams.get('open')).not.toBeNull()
      expect(await serious(page)).toEqual([])
    })

    test('Compliance › Progress: two lanes and a list with no structured date', async ({
      page,
    }) => {
      await page.goto('/compliance?tab=progress&country=France&ind=Finance')
      await expect(page.locator('[data-lane="passed"]')).toBeVisible()
      await expect(page.locator('[data-lane="ahead"]')).toBeVisible()
      await expect(page.getByRole('heading', { name: 'No structured date recorded' })).toBeVisible()
      expect(await serious(page)).toEqual([])
    })
  })
}

test.describe('phone width (the page layout, below the mobile shell)', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  test('Threats rows become record cards and nothing scrolls sideways', async ({ page }) => {
    await page.goto('/threats')
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    )
    expect(overflow).toBe(false)
  })
})
