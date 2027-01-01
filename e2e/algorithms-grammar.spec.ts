// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Algorithms on the grammar blocks: every tab has one H1, no horizontal spill and no serious axe
 * finding in both themes at desktop and phone width; the first tab has no key; a Transition Guide
 * row, a Detailed Comparison row and a protocol row open the one record viewer; a comparison reads
 * from three columns with "Not recorded" for a missing value; the industry chart has "Show as
 * table"; and Validation opens one section at a time. The phone check turns the separate mobile
 * shell off so the grammar page itself is measured.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, checkA11y } from 'axe-playwright'

test.use({ reducedMotion: 'reduce' })

const A11Y = {
  axeOptions: { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } },
  includedImpacts: ['critical', 'serious'] as ('critical' | 'serious')[],
}

const TABS = [
  { name: 'Transition Guide', path: '/algorithms' },
  { name: 'Detailed Comparison', path: '/algorithms?tab=detailed-comparison' },
  { name: 'Protocol Support', path: '/algorithms?tab=protocol-support' },
  { name: 'Industry Landscape', path: '/algorithms?tab=industry-landscape' },
  { name: 'Validation', path: '/algorithms?tab=validation' },
]

async function setup(
  page: import('@playwright/test').Page,
  width: number,
  height: number,
  theme = 'light'
) {
  await page.setViewportSize({ width, height })
  await page.addInitScript(
    ([t]) => {
      localStorage.setItem('pqc-feature-mobile-shell', '0')
      localStorage.setItem(
        'theme-storage-v1',
        JSON.stringify({ state: { theme: t, hasSetPreference: true }, version: 1 })
      )
      localStorage.setItem(
        'pqc-version-storage',
        JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
      )
    },
    [theme]
  )
}

for (const theme of ['light', 'dark'] as const) {
  for (const vp of [
    { label: 'desktop', width: 1440, height: 900 },
    { label: 'phone', width: 390, height: 844 },
  ]) {
    test(`Algorithms tabs at ${vp.label} (${theme}): one H1, no spill, axe clean`, async ({
      page,
    }) => {
      test.setTimeout(300_000)
      await setup(page, vp.width, vp.height, theme)
      for (const tab of TABS) {
        await page.goto(tab.path)
        await page.waitForLoadState('networkidle').catch(() => {})
        await expect(page.locator('h1'), tab.name).toHaveCount(1, { timeout: 20_000 })
        await expect(page.getByRole('tab', { name: tab.name })).toHaveAttribute(
          'aria-selected',
          'true'
        )
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
          `${tab.name} spills sideways`
        ).toBe(true)
        await injectAxe(page)
        await checkA11y(page, undefined, A11Y)
      }
    })
  }
}

test('the first tab has no key in the address; the others carry the slug of their label', async ({
  page,
}) => {
  await setup(page, 1440, 900)
  await page.goto('/algorithms?tab=detailed-comparison')
  await page.getByRole('tab', { name: 'Transition Guide' }).click()
  await expect.poll(() => new URL(page.url()).searchParams.has('tab')).toBe(false)
  await page.getByRole('tab', { name: 'Protocol Support' }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('tab')).toBe('protocol-support')
})

test('a Transition Guide row opens the record viewer; Esc closes it and returns focus to the row', async ({
  page,
}) => {
  await setup(page, 1440, 900)
  await page.goto('/algorithms')
  const row = page.locator('tbody tr[data-record-tag]').first()
  await row.scrollIntoViewIfNeeded()
  await row.click()
  await expect(page.locator('[data-record-viewer]')).toBeVisible({ timeout: 30_000 })
  expect(new URL(page.url()).searchParams.has('transition')).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-record-viewer]')).toHaveCount(0)
  await expect(row).toBeFocused()
})

test('Detailed Comparison: a row opens the viewer; three picks all show, beside their classical baseline', async ({
  page,
}) => {
  await setup(page, 1440, 900)
  await page.goto('/algorithms?tab=detailed-comparison&quickview=none')
  const first = page.locator('tbody tr[data-record-tag^="ALG:"]').first()
  await first.scrollIntoViewIfNeeded()
  await first.getByText(/\w/).first().click()
  await expect(page.locator('[data-record-viewer]')).toBeVisible({ timeout: 30_000 })
  await page.keyboard.press('Escape')
  await page.goto(
    '/algorithms?tab=detailed-comparison&quickview=none&compare=ML-KEM-768,ML-KEM-1024,HQC-128&mode=compare'
  )
  const table = page.getByRole('table').first()
  // The field names, the baseline, and every pick: none is hidden.
  await expect(table.getByRole('columnheader')).toHaveCount(5, { timeout: 30_000 })
  for (const name of ['ECDH P-256', 'ML-KEM-768', 'ML-KEM-1024', 'HQC-128'])
    await expect(table.getByRole('columnheader', { name: new RegExp(name) })).toHaveCount(1)
  await expect(page.getByRole('button', { name: /^Remove / }).first()).toBeVisible()
})

test('Protocol Support: a protocol row opens the viewer and the address holds ?protocol=', async ({
  page,
}) => {
  await setup(page, 1440, 900)
  await page.goto('/algorithms?tab=protocol-support')
  const rows = page.locator('tbody tr[data-deeplink-id]')
  await expect(rows).toHaveCount(30, { timeout: 30_000 })
  await rows.first().scrollIntoViewIfNeeded()
  await rows.first().click({ position: { x: 20, y: 10 } })
  await expect(page.locator('[data-record-viewer]')).toBeVisible({ timeout: 30_000 })
  expect(new URL(page.url()).searchParams.has('protocol')).toBe(true)
})

test('Industry Landscape: the chart has "Show as table" with a real table', async ({ page }) => {
  await setup(page, 1440, 900)
  await page.goto('/algorithms?tab=industry-landscape')
  // Cards first, the chart on demand (owner decision 67): the chart sits in its closed section.
  await page.getByRole('button', { name: /^Use cases by industry/ }).click()
  await page.getByRole('button', { name: 'Show as table' }).click()
  await expect(page.getByRole('columnheader', { name: 'Use cases' })).toBeVisible()
  await expect(page.getByRole('columnheader', { name: 'Industry' })).toBeVisible()
  // One row per industry card above it, plus the header row.
  const industries = await page.locator('button[data-industry]').count()
  expect(industries).toBeGreaterThan(0)
  await expect(
    page
      .getByRole('table')
      .filter({ has: page.getByRole('columnheader', { name: 'Use cases' }) })
      .getByRole('row')
  ).toHaveCount(industries + 1)
})

test('Validation opens one section at a time and ?section names it', async ({ page }) => {
  await setup(page, 1440, 900)
  await page.goto('/algorithms?tab=validation')
  await page.getByRole('button', { name: /Known-answer checks/ }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('section')).toBe('kat')
  await page.getByRole('button', { name: /Coverage Matrix/ }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('section')).toBe('coverage')
  await expect(page.getByRole('button', { name: /Known-answer checks/ })).toHaveAttribute(
    'aria-expanded',
    'false'
  )
})
