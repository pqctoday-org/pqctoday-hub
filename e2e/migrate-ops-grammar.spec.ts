// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import type { Page } from '@playwright/test'
import { injectAxe, checkA11y } from 'axe-playwright'

/**
 * Migrate, Command Center and Assess in the UX grammar's parts and blocks: the vendor list with its
 * support facet and the record viewer, the area cards and product table, the zone strip, and the
 * step strip with a 1-based ?step=. Each route is also scanned with axe in both themes.
 *
 * Below 1,024 px the phone shell serves these pages (its own screens), so the checks run at 1,440 px.
 */
test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

const A11Y = {
  axeOptions: { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } },
  includedImpacts: ['critical', 'serious'] as ('critical' | 'serious')[],
  detailedReport: true,
}

async function prepare(page: Page, theme: 'light' | 'dark' = 'light', seedAssessment = false) {
  await page.addInitScript(
    ({ t, seed }) => {
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
      localStorage.setItem(
        'pqc-version-storage',
        JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
      )
      localStorage.setItem('theme', t)
      if (seed) {
        localStorage.setItem(
          'pqc-assessment-form',
          JSON.stringify({
            state: {
              currentStep: 0,
              assessmentMode: 'comprehensive',
              industry: 'finance',
              country: 'US',
              currentCrypto: ['RSA-2048'],
              dataSensitivity: ['high'],
              complianceRequirements: ['pci-dss'],
              migrationStatus: 'planning',
              systemCount: '51-200',
              teamSize: '11-50',
              cryptoAgility: 'hardcoded',
              vendorDependency: 'heavy-vendor',
              timelinePressure: 'within-2-3y',
              assessmentStatus: 'complete',
              lastWizardUpdate: new Date().toISOString(),
            },
            version: 0,
          })
        )
      }
    },
    { t: theme, seed: seedAssessment }
  )
}

async function setTheme(page: Page, theme: 'light' | 'dark') {
  await page.evaluate((t) => {
    document.documentElement.classList.toggle('dark', t === 'dark')
    document.documentElement.setAttribute('data-theme', t)
  }, theme)
}

async function scan(page: Page) {
  await injectAxe(page)
  await checkA11y(page, undefined, A11Y)
}

test.describe('Migrate: vendor roadmaps', () => {
  test('lists vendors as rows with a support facet kept in the address', async ({ page }) => {
    await prepare(page)
    await page.goto('/migrate?tab=vendor-roadmaps')
    await expect(
      page.getByRole('heading', { level: 1, name: 'PQC Migration Workbench' })
    ).toBeVisible()
    // 25 at a time with the true total, and no expander list.
    await expect(page.getByText(/^Showing 1–25 of \d+/)).toBeVisible()
    expect(await page.locator('[data-record-tag]').count()).toBe(25)
    expect(await page.locator('main [aria-expanded]').count()).toBeLessThan(10)

    const planned = page.getByRole('button', { name: /^Planned/ })
    await planned.click()
    await expect(page).toHaveURL(/[?&]support=planned/)
    await expect(planned).toHaveAttribute('aria-pressed', 'true')
    await page.reload()
    await expect(page.getByRole('button', { name: /^Planned/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  test('the old tab key still opens the tab', async ({ page }) => {
    await prepare(page)
    await page.goto('/migrate?tab=roadmaps')
    await expect(page.getByRole('tab', { name: 'Vendor roadmaps' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  test('Enter on a row opens the viewer; Esc closes it and focus returns to the row', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/migrate?tab=vendor-roadmaps')
    const row = page.locator('[data-record-tag]').first()
    const tag = await row.getAttribute('data-record-tag')
    await row.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(new RegExp(`[?&]open=${tag}`))
    const viewer = page.locator('aside[data-record-viewer]')
    await expect(viewer).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(viewer).toHaveCount(0)
    await expect(page).not.toHaveURL(/[?&]open=/)
    await expect(page.locator(`[data-record-tag="${tag}"]`).first()).toBeFocused()
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`has no serious accessibility violations with the viewer open (${theme})`, async ({
      page,
    }) => {
      await prepare(page, theme)
      await page.goto('/migrate?tab=vendor-roadmaps&open=VND-341')
      await setTheme(page, theme)
      await expect(page.locator('aside[data-record-viewer]')).toBeVisible()
      await scan(page)
    })
  }
})

test.describe('Migrate: replace what you own and plan', () => {
  test('areas are cards and products are a table that opens the viewer', async ({ page }) => {
    await prepare(page)
    await page.goto('/migrate')
    await expect(page.getByRole('heading', { name: 'Pick an area' })).toBeVisible()
    await page.getByRole('button', { name: 'Open IPsec / IKEv2 VPN' }).click()
    await expect(page).toHaveURL(/[?&]domain=vpn/)
    const firstRow = page.locator('tbody [data-record-tag]').first()
    const tag = await firstRow.getAttribute('data-record-tag')
    await firstRow.click()
    await expect(page).toHaveURL(new RegExp(`[?&]open=${tag}`))
    await expect(page.locator('aside[data-record-viewer]')).toBeVisible()
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`replace tab has no serious accessibility violations (${theme})`, async ({ page }) => {
      await prepare(page, theme)
      await page.goto('/migrate')
      await setTheme(page, theme)
      await expect(page.getByRole('heading', { name: 'Pick an area' })).toBeVisible()
      await scan(page)
    })
  }
})

test.describe('Command Center: the zone strip', () => {
  test('shows six zones on a strip and one panel, with ?zone= kept in the address', async ({
    page,
  }) => {
    await prepare(page, 'light', true)
    await page.goto('/business')
    const strip = page.getByRole('list', { name: 'CSWP 39 zones' })
    await expect(strip.getByRole('button')).toHaveCount(6)
    expect(await page.locator('[id^="zone-"]').count()).toBe(1)
    await strip.getByRole('button').nth(5).click()
    await expect(page).toHaveURL(/[?&]zone=migration/)
    expect(await page.locator('[id^="zone-"]').count()).toBe(1)
    await page.reload()
    await expect(page.locator('#zone-migration')).toBeVisible()
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`has no serious accessibility violations (${theme})`, async ({ page }) => {
      await prepare(page, theme, true)
      await page.goto('/business')
      await setTheme(page, theme)
      await expect(page.getByRole('list', { name: 'CSWP 39 zones' })).toBeVisible()
      await scan(page)
    })
  }
})

test.describe('Assess: step strip and ?step=', () => {
  test('Continue writes a 1-based ?step= and the strip names the 13 steps', async ({ page }) => {
    await prepare(page)
    await page.goto('/assess?mode=comprehensive')
    await expect(page.getByRole('heading', { name: /what industry are you in/i })).toBeVisible()
    await expect(page).toHaveURL(/[?&]step=1(&|$)/)
    await expect(
      page.getByRole('list', { name: 'Assessment steps' }).getByRole('button')
    ).toHaveCount(13)
    await page.getByRole('radio', { name: /Finance & Banking/i }).click()
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByRole('heading', { name: /which jurisdiction/i })).toBeVisible()
    await expect(page).toHaveURL(/[?&]step=2(&|$)/)
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page).toHaveURL(/[?&]step=1(&|$)/)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`wizard has no serious accessibility violations (${theme})`, async ({ page }) => {
      await prepare(page, theme)
      await page.goto('/assess?mode=comprehensive')
      await setTheme(page, theme)
      await expect(page.getByRole('heading', { name: /what industry are you in/i })).toBeVisible()
      await scan(page)
    })
  }
})

test.describe('Report: do this first, the CSWP.39 strip and the backlog table', () => {
  test('shows action cards, a step strip, and a backlog table whose rows open the viewer', async ({
    page,
  }) => {
    await prepare(page, 'light', true)
    await page.goto('/report')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { name: 'Do this first' })).toBeVisible()
    const strip = page.getByRole('list', { name: 'CSWP.39 steps' })
    await expect(strip.getByRole('button')).toHaveCount(5)
    // One backlog table, rows focusable; Enter opens the viewer and Esc closes it.
    const row = page.locator('tbody [data-record-tag^="ACT-"]').first()
    await row.scrollIntoViewIfNeeded()
    await row.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('aside[data-record-viewer]')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('aside[data-record-viewer]')).toHaveCount(0)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`has no serious accessibility violations (${theme})`, async ({ page }) => {
      await prepare(page, theme, true)
      await page.goto('/report')
      await setTheme(page, theme)
      await expect(page.getByRole('heading', { name: 'Do this first' })).toBeVisible()
      await scan(page)
    })
  }
})
