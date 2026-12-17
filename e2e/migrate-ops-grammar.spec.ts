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
  // A theme switch starts colour transitions on the whole page; axe reads the blended colours of
  // one in flight as a contrast failure. Wait until no finite animation or transition is running.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) =>
          (a.playState !== 'running' && a.playState !== 'pending') ||
          a.effect?.getComputedTiming().iterations === Infinity
      )
  )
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

    // The support pills that do not fit on the one filter row sit behind More filters
    // (grammar rule 114); when they all fit there is no More filters. A chosen pill stays on the row.
    const pills = page.locator('[data-facet-key="support"]')
    const planned = pills.getByRole('button', { name: /^Planned/ })
    const more = pills.getByRole('button', { name: /^More filters/ })
    if (!(await planned.isVisible())) await more.click()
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
  test('areas are cards and products are rows that open the viewer', async ({ page }) => {
    await prepare(page)
    await page.goto('/migrate')
    await expect(page.getByRole('heading', { name: 'Pick an area' })).toBeVisible()
    // An area card's open action names the area (owner decision 73: the area replaces the picker).
    await page.getByRole('button', { name: 'Open area IPsec / IKEv2 VPN' }).click()
    await expect(page).toHaveURL(/[?&]domain=vpn/)
    // The area's products are the shared record rows (the mockup's product rows), each opening
    // the one record viewer.
    const products = page.getByRole('region', { name: 'Products that replace this' })
    const firstRow = products.locator('[data-record-tag]').first()
    await expect(firstRow).toBeVisible()
    const tag = await firstRow.getAttribute('data-record-tag')
    await firstRow.click()
    await expect(page).toHaveURL(new RegExp(`[?&]open=${tag}`))
    await expect(page.locator('aside[data-record-viewer]')).toBeVisible()
  })

  // The whole catalogue is one list: on a phone and on a desktop it shows 25 at a time with the
  // shared list footer, as the Library, Threats and Timeline lists do. The header gives the total.
  for (const vp of [
    { name: 'phone', width: 390, height: 844 },
    { name: 'desktop', width: 1440, height: 900 },
  ]) {
    test(`the product list pages 25 at a time with Show 25 more (${vp.name})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await prepare(page)
      await page.goto('/migrate')
      const products = page.getByRole('region', { name: 'Products' })
      const header = products.getByText(/^[\d,]+ products in [\d,]+ categories$/)
      await expect(header).toBeVisible()
      const total = Number((await header.textContent())!.split(' ')[0].replace(/,/g, ''))
      expect(total).toBeGreaterThan(50)
      const rows = products.locator('[data-record-tag]')
      await expect(rows).toHaveCount(25)
      // ReplaceTab groups multi-CPU builds into a single row, so the paged list count can be <= total.
      const showing = products.getByText(/^Showing 1–25 of [\d,]+$/)
      await expect(showing).toBeVisible()
      const groupedTotal = (await showing.textContent())!.replace('Showing 1–25 of ', '')
      expect(Number(groupedTotal.replace(/,/g, ''))).toBeLessThanOrEqual(total)
      await products.getByRole('button', { name: 'Show 25 more' }).click()
      await expect(rows).toHaveCount(50)
      await expect(products.getByText(`Showing 1–50 of ${groupedTotal}`)).toBeVisible()
    })
  }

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

test.describe('Migrate: evidence gaps and vulnerabilities', () => {
  test('evidence gaps are four tiles with an Origin chip, one H1, no expander list', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/migrate?tab=evidence-gaps')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    // The four evidence signals are the At a glance tiles (grammar rule 114). Their origin, once
    // an Origin chip on each tile, is stated once for the block, as the mockup draws it.
    const tiles = page.getByRole('region', { name: /^At a glance/ })
    await expect(tiles).toBeVisible()
    await expect(tiles.getByRole('listitem')).toHaveCount(4)
    await expect(tiles.getByText('counted from the catalogue')).toBeVisible()
    await expect(tiles).toContainText('Single-source catalog coverage')
    await expect(tiles).toContainText('FIPS evidence gap')
    expect(await page.locator('main [aria-expanded]').count()).toBeLessThan(10)
  })

  test('vulnerabilities: severity filter pills, one product open at a time, CVE rows open the viewer', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/migrate?tab=vulnerabilities')
    await page.getByRole('button', { name: 'Load sample', exact: true }).click()
    const critical = page.getByRole('button', { name: 'Critical', exact: true })
    await expect(critical).toHaveAttribute('aria-pressed', 'true')
    await critical.click()
    await expect(critical).toHaveAttribute('aria-pressed', 'false')
    await critical.click()
    // One product open at a time: opening a second closes the first.
    const openssl = page.getByRole('button', { name: /^OpenSSL/ })
    const strongswan = page.getByRole('button', { name: /^strongSwan/ })
    await openssl.click()
    await expect(openssl).toHaveAttribute('aria-expanded', 'true')
    await strongswan.click()
    await expect(strongswan).toHaveAttribute('aria-expanded', 'true')
    await expect(openssl).toHaveAttribute('aria-expanded', 'false')
    const row = page
      .locator('[role="region"]:not([hidden]) tbody [data-record-tag^="CVE-"]')
      .first()
    await row.scrollIntoViewIfNeeded()
    await row.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('aside[data-record-viewer]')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('aside[data-record-viewer]')).toHaveCount(0)
  })

  for (const tab of ['evidence-gaps', 'vulnerabilities']) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${tab} has no serious accessibility violations (${theme})`, async ({ page }) => {
        await prepare(page, theme)
        await page.goto(`/migrate?tab=${tab}`)
        await setTheme(page, theme)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await scan(page)
      })
    }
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

  test('industry is a radiogroup, Continue is off until one is chosen, and the role line is closed', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/assess?mode=comprehensive')
    await expect(page.getByRole('radiogroup', { name: /what industry are you in/i })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled()
    await expect(page.getByText(/For you, .*: what this means/)).toBeVisible()
    await expect(page.locator('details[open]')).toHaveCount(0)
    await page.getByRole('radio', { name: /Finance & Banking/i }).click()
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled()
  })

  test('a multi-select question is check chips with aria-pressed, kept across a reload', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/assess?mode=comprehensive')
    await page.getByRole('radio', { name: /Finance & Banking/i }).click()
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByRole('radio', { name: 'United States', exact: true }).click()
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page).toHaveURL(/[?&]step=3(&|$)/)
    const chip = page.getByRole('button', { name: 'Signatures', exact: true })
    await expect(chip).toHaveAttribute('aria-pressed', 'false')
    await chip.click()
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
    await expect(
      page.getByRole('group', { name: /Signatures — specific algorithms/ })
    ).toBeVisible()
    await page.reload()
    await expect(page.getByRole('button', { name: 'Signatures', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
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
    // One backlog table, rows focusable; Enter opens the viewer and Esc closes it. Since 4.229
    // the report's own sections follow the summary as the closed "The full report" section
    // (owner decision 79); the backlog sits in its learning worksheet.
    await page.getByRole('button', { name: /^The full report/ }).click()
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
