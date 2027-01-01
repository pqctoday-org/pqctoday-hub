// SPDX-License-Identifier: AGPL-3.0-only
/**
 * No table on the Algorithms tabs or the Industry Landscape may end at an edge without a sign: it
 * fits its box, or the box scrolls sideways and a visible cue says so and moves it.
 */
import { test, expect } from './fixtures/blockAnalytics'
import type { Page } from '@playwright/test'

const PAGES = [
  ['Transition Guide', '/algorithms?tab=transition-guide'],
  ['Detailed Comparison', '/algorithms?tab=detailed-comparison'],
  ['Protocol Support', '/algorithms?tab=protocol-support'],
  ['Industry Landscape', '/algorithms?tab=landscape'],
  ['Landscape by construction', '/algorithms?tab=landscape&construction='],
  ['Landscape by algorithm', '/algorithms?tab=landscape&mechanism=ECDSA'],
  ['Validation, coverage matrix', '/algorithms?tab=validation&section=coverage'],
] as const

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

/** One line per table that is cut off: hidden columns with no scrolling box, or a box with no cue. */
async function cutTables(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = []
    const cues = [...document.querySelectorAll<HTMLElement>('[data-testid="table-scroll-cue"]')]
    for (const table of document.querySelectorAll<HTMLElement>('main table')) {
      if (table.offsetWidth === 0) continue
      const name = [...table.querySelectorAll('th')].map((th) => th.innerText).join(' / ')
      let box = table.parentElement
      while (box && box.tagName !== 'MAIN' && getComputedStyle(box).overflowX === 'visible')
        box = box.parentElement
      const scrolls = box && ['auto', 'scroll'].includes(getComputedStyle(box).overflowX)
      const cued = box?.dataset.scrollCue === 'shown' && cues.some((c) => c.offsetWidth > 0)
      const edge = Math.min(box?.getBoundingClientRect().right ?? innerWidth, innerWidth)
      const cut = [...table.querySelectorAll<HTMLElement>('th, td')].some(
        (cell) => cell.offsetWidth > 0 && cell.getBoundingClientRect().right > edge + 1
      )
      if (cut && !(scrolls && cued)) out.push(name.slice(0, 120))
    }
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page itself')
    return out
  })
}

for (const width of [1440, 1024, 390]) {
  test(`every table fits or says how to reach its last column at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 900 })
    for (const [name, url] of PAGES) {
      await page.goto(url)
      await expect(page.getByTestId('tab-intro')).toBeVisible({ timeout: 30_000 })
      // The coverage table is built from a file: wait for its rows, or the check reads an empty page.
      if (name.startsWith('Validation'))
        await expect(page.locator('main table').nth(2)).toBeVisible({ timeout: 30_000 })
      await expect.poll(() => cutTables(page), { message: name, timeout: 15_000 }).toEqual([])
    }
  })
}

test('the cue moves the table to its last column', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 })
  await page.goto('/algorithms?tab=protocol-support')
  const cue = page.getByTestId('table-scroll-cue').first()
  await expect(cue).toContainText('More columns to the right')
  const right = cue.getByRole('button', { name: 'Show the columns to the right' })
  await right.focus()
  for (let i = 0; i < 4 && (await right.isEnabled()); i++) {
    await page.keyboard.press('Enter')
    await page.waitForTimeout(500)
  }
  await expect(cue).toContainText('Last column shown')
})

test('the page title stays on one line on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/algorithms')
  const title = page.getByTestId('mobile-header-title')
  await expect(title).toHaveText('Algorithms')
  const lines = await title.evaluate((el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    return range.getClientRects().length
  })
  expect(lines).toBe(1)
})

test('a Landscape source link opens the document it names', async ({ page }) => {
  await page.goto('/algorithms?tab=landscape&usecase=auto-v2x')
  const link = page.locator('[data-use-case="auto-v2x"]').getByTestId('row-source-link')
  await expect(link).toContainText('ETSI TR 103 949')
  await link.click()
  await expect(page).toHaveURL(/\/library\?ref=ETSI-TR-103-949/)
  await page.goBack()
  await expect(page).toHaveURL(/usecase=auto-v2x/)
})

test('the header count is the open tab’s own list', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const [tab, unit] of [
    ['transition-guide', 'transition rows'],
    ['detailed-comparison', 'parameter sets'],
    ['protocol-support', 'protocols'],
    ['industry-landscape', 'use cases'],
  ]) {
    await page.goto(`/algorithms?tab=${tab}`)
    const count = page
      .locator('[data-shape-slot="header"]')
      .getByText(new RegExp(`^[\\d,]+ ${unit}$`))
    await expect(count, tab).toBeVisible({ timeout: 30_000 })
    const total = (await count.innerText()).replace(/\D/g, '')
    // The first tile of the strip counts the same unfiltered list.
    await expect(page.locator('[data-tile-value]').first(), tab).toHaveText(total)
  }
})

test('a stage tile lists its use cases', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/algorithms?tab=industry-landscape')
  const tile = page.locator('[data-stat-tile] button', { hasText: 'PQC in production' })
  const count = Number(await tile.locator('[data-tile-value]').innerText())
  await tile.click()
  await expect(page).toHaveURL(/migration=production/)
  await expect(tile).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-use-case]')).toHaveCount(count)
})

test('Back from a Library record keeps the opened row at 1440px', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/algorithms?region=NIST')
  const rows = page.locator('main table tbody tr')
  await expect(rows.first()).toBeVisible({ timeout: 30_000 })
  const closed = await rows.count()
  await page.locator('main table tbody button[aria-expanded="false"]').nth(1).click()
  await expect.poll(() => rows.count()).toBeGreaterThan(closed)
  const opened = await rows.count()
  await page.locator('main table a[href^="/library?ref="]').first().click()
  await expect(page).toHaveURL(/\/library/)
  await page.goBack()
  await expect(page).toHaveURL(/\/algorithms\?region=NIST/)
  await expect(page.locator('main table tbody button[aria-expanded="true"]')).toHaveCount(1)
  await expect(rows).toHaveCount(opened)
})

test('a phone shows a record on the first screen, and the whole strip', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/algorithms')
  const row = page.getByRole('button', { name: /RSA 2048-bit/ }).first()
  await expect(row).toBeVisible({ timeout: 30_000 })
  await page.waitForTimeout(1000)
  const box = (await row.boundingBox())!
  expect(box.y + box.height).toBeLessThan(844 - 60)
  const strip = page.locator('ul:has([data-stat-tile])').first()
  expect(await strip.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  await expect(page.getByTestId('tab-intro')).not.toContainText(/left to right|middle columns/)
})

test('the filter column stays beside a long list', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/algorithms')
  const rail = page.locator('[data-shape-slot="facets"]')
  await expect(rail).toBeVisible({ timeout: 30_000 })
  await page.locator('main table tbody tr').nth(9).scrollIntoViewIfNeeded()
  await page.mouse.move(1000, 600)
  await page.mouse.wheel(0, 1200)
  await expect(rail).toBeInViewport()
  await expect
    .poll(() => rail.evaluate((el) => Math.round(el.getBoundingClientRect().top)))
    .toBeLessThan(140)
  await expect
    .poll(() => rail.evaluate((el) => Math.round(el.getBoundingClientRect().bottom)))
    .toBeGreaterThan(500)
})

test('the keyboard can skip the filters', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/algorithms')
  await expect(page.locator('main table tbody tr').first()).toBeVisible({ timeout: 30_000 })
  await page.getByRole('tab', { name: 'Transition Guide' }).focus()
  await page.keyboard.press('Tab')
  const skip = page.getByRole('button', { name: 'Skip to the list' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  expect(
    await page.evaluate(() => !!document.activeElement?.closest('[data-shape-slot="facets"]'))
  ).toBe(false)
  expect(
    await page.evaluate(() => !!document.activeElement?.closest('[data-shape-slot="main"]'))
  ).toBe(true)
})

test('a protocol card on a phone names each column once', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/algorithms?tab=protocol-support')
  const card = page.getByRole('button', { name: /SSH/ }).first()
  await expect(card).toBeVisible({ timeout: 30_000 })
  await expect(card).toContainText('Pure KEM')
  await expect(card).not.toContainText(/Pure KEM\s+Pure KEM/)
})
