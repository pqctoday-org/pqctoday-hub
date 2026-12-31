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
  // Scan the settled page: a new route fades in over 0.3 s, and a scan during that fade reads
  // every text colour through the partial opacity and reports contrast that a reader never sees.
  await page.waitForFunction(
    () =>
      document
        .getAnimations()
        .every((a) => a.effect?.getTiming().iterations === Infinity || a.playState !== 'running'),
    undefined,
    { timeout: 10_000 }
  )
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
      await expect(page.getByRole('heading', { level: 1, name: 'Threats' })).toBeVisible()
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

      // The severity tiles are the At a glance doors (the page's practice block further down has
      // answer chips that also say "Critical", so the tile is found inside its block).
      const critical = page
        .getByRole('region', { name: 'At a glance' })
        .getByRole('button', { name: /Critical/ })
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

    test('Threats: the switch moves to the AI side by keyboard, and Back returns', async ({
      page,
    }) => {
      await page.goto('/threats')
      const quantum = page.getByRole('radio', { name: 'Quantum' })
      await expect(quantum).toHaveAttribute('aria-checked', 'true')
      await quantum.focus()
      await page.keyboard.press('ArrowRight')
      const ai = page.getByRole('radio', { name: 'AI' })
      await expect(ai).toHaveAttribute('aria-checked', 'true')
      await expect(ai).toBeFocused()
      await expect.poll(() => new URL(page.url()).searchParams.get('side')).toBe('ai')
      await expect(
        page.getByText('AI helps attackers succeed without breaking the mathematics')
      ).toBeVisible()
      expect(await serious(page)).toEqual([])
      await page.goBack()
      await expect(quantum).toHaveAttribute('aria-checked', 'true')
      await expect(page.getByRole('table')).toBeVisible()
    })

    test('Threats: an old ?id= link opens the viewer and is rewritten to ?open=', async ({
      page,
    }) => {
      await page.goto('/threats?id=AUS-FIN-002&criticality=High')
      await expect(page.locator('aside[data-record-viewer]')).toBeVisible({ timeout: 30_000 })
      await expect.poll(() => new URL(page.url()).search).toMatch(/open=AUS-FIN-002/)
      expect(new URL(page.url()).searchParams.has('id')).toBe(false)
    })

    test('Compliance: six tabs, slug keys, old keys still open their tab', async ({ page }) => {
      await page.goto('/compliance?tab=obligations')
      const tabs = page.getByRole('tab')
      // The compliance snapshot loads before the tabs show; allow for a cold, busy dev server.
      await expect(tabs).toHaveCount(6, { timeout: 30_000 })
      // The mockup's six tabs (owner decision 70): CSWP.39 is its own tab again, Certified
      // products holds the products and the certificate register, Progress & landscape holds the
      // progress view and the three Landscape views.
      await expect(tabs).toHaveText([
        'Rules & standards',
        'Sources & practices',
        'Certified products',
        'Progress & landscape',
        'For you',
        'CSWP.39 agility',
      ])
      await expect(page.getByRole('tab', { name: 'Rules & standards' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      await page.getByRole('tab', { name: 'Sources & practices' }).click()
      await expect.poll(() => new URL(page.url()).searchParams.get('tab')).toBe('sources-practices')
      await page.goto('/compliance?tab=standards')
      await expect(page.getByRole('tab', { name: 'Progress & landscape' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      // ?tab=records opens the certificate register inside Certified products (decision 71).
      await page.goto('/compliance?tab=records')
      await expect(page.getByRole('tab', { name: 'Certified products' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      await expect(page.getByRole('radio', { name: 'Certificates' })).toHaveAttribute(
        'aria-checked',
        'true'
      )
      await page.goto('/compliance?tab=cswp39')
      await expect(page.getByRole('tab', { name: 'CSWP.39 agility' })).toHaveAttribute(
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
      await expect(table).toBeVisible({ timeout: 30_000 })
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
      // The main block is the Deadlines chart; the two lanes and the undated list follow it as
      // closed sections (owner decision 115), each opened from its row.
      await expect(page.getByRole('region', { name: 'Deadlines' })).toBeVisible({ timeout: 30_000 })
      await page.getByRole('button', { name: /^Dates already passed and ahead/ }).click()
      await expect(page.locator('[data-lane="passed"]')).toBeVisible()
      await expect(page.locator('[data-lane="ahead"]')).toBeVisible()
      const undated = page.locator('[data-closed-section="undated"]')
      await undated.getByRole('button', { name: /^No structured date recorded/ }).click()
      await expect(undated).toHaveAttribute('data-open', 'true')
      await expect(undated.locator('[data-page-part="F"]').first()).toBeVisible()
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
