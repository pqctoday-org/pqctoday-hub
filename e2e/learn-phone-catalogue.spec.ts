// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Learn on a phone: the All modules catalogue and the guided "Where do I start?" flow
 * (release 4.200.0; since 4.229 the phone shows the same five tabs as a wide screen — Your path,
 * Role map, All modules, My work, Updates — and "Where do I start?" is a section of Your path).
 * A 390 x 844 phone (and a 320 wide one), emulated the way a phone behaves: a mobile browser
 * widens its layout viewport to fit overflowing content, so a leak shows up as scrollWidth /
 * innerWidth above the screen width.
 *
 * Covers the links the chat assistant makes (/learn?mode=browse&track=...), which used to open My
 * Path on a phone, the full list (one row per module), search, the guided start button, no
 * sideways scrolling, and axe on the All modules and Where do I start? views.
 */
import { test, expect, devices, type Page } from '@playwright/test'
import { injectAxe, getViolations } from 'axe-playwright'

// Run the phone emulation in whichever browser the project uses (the preset names WebKit).
const phone: Record<string, unknown> = { ...devices['iPhone 13'] }
delete phone.defaultBrowserType
test.use({ ...phone, reducedMotion: 'reduce' })
test.setTimeout(90_000)

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    // No "what's new" dialog over the page.
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    // A fresh phone session shows the "Who's asking?" role picker before any page (MainLayout's
    // first-run gate). Browse all and Guided need no role; this only gets past that gate.
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({ state: { selectedPersona: 'architect' }, version: 10 })
    )
  })
})

const widths = (page: Page) =>
  page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))

async function expectNoSidewaysScroll(page: Page, screenWidth: number) {
  const w = await widths(page)
  expect(w.scrollWidth, JSON.stringify(w)).toBeLessThanOrEqual(screenWidth)
  expect(w.innerWidth, JSON.stringify(w)).toBeLessThanOrEqual(screenWidth)
}

/** The All modules list: one row (a button that opens the module) per module, `data-record-tag` its id. */
const moduleRows = (page: Page) => page.locator('[data-record-tag]')
const status = (page: Page) => page.getByRole('status').filter({ hasText: /^Showing \d+ of \d+$/ })
const filtersButton = (page: Page) => page.getByRole('button', { name: /^⚙?\s*Filters/ })
const filtersSheet = (page: Page) => page.getByRole('dialog', { name: 'Filter options' })

/** The module count the catalogue announces ("Showing 75 of 75"), read off the page rather than typed here. */
async function catalogueCount(page: Page): Promise<{ shown: number; total: number }> {
  const text = await status(page).first().innerText()
  const [, shown, total] = /Showing (\d+) of (\d+)/.exec(text)!
  return { shown: Number(shown), total: Number(total) }
}

/** The list shows 25 rows at a time; press "Show 25 more" until every listed module is a row. */
async function showAllRows(page: Page) {
  const more = page.getByRole('button', { name: 'Show 25 more' })
  while ((await more.count()) > 0) await more.first().click()
}

async function openBrowse(page: Page, query = '') {
  await page.goto(`/learn?mode=browse${query}`)
  await expect(page.getByRole('tab', { name: 'All modules' })).toHaveAttribute(
    'aria-selected',
    'true',
    { timeout: 30_000 }
  )
  await expect(moduleRows(page).first()).toBeVisible({ timeout: 30_000 })
}

/** Your path's "Where do I start?" section, opened by ?mode=guided. */
const whereToStart = (page: Page) => page.getByTestId('where-to-start')
const statements = (page: Page) =>
  whereToStart(page)
    .getByRole('button')
    .filter({ hasNotText: /Back to all paths/ })

test.describe('Browse all on a 390 px phone', () => {
  test('/learn?mode=browse selects the tab and lists every module as one row', async ({ page }) => {
    await openBrowse(page)
    const { shown, total } = await catalogueCount(page)
    expect(total).toBeGreaterThan(50)
    expect(shown).toBe(total)
    await showAllRows(page)
    await expect(moduleRows(page)).toHaveCount(total)
    const tags = await moduleRows(page).evaluateAll((rows) =>
      rows.map((r) => r.getAttribute('data-record-tag'))
    )
    expect(new Set(tags).size).toBe(total)
    for (const tag of tags) expect(tag).toMatch(/^[a-z0-9-]+$/)
    // Each row is one control that names the module it opens.
    await expect(moduleRows(page).first()).toHaveAttribute('role', 'button')
    await expect(moduleRows(page).first()).toHaveAttribute('aria-label', /^Open \S/)
    await expectNoSidewaysScroll(page, 390)
  })

  test('the assistant link /learn?mode=browse&track=Protocols opens that track, not My Path', async ({
    page,
  }) => {
    await openBrowse(page, '&track=Protocols')
    // The track shows as a filter in force, and the Filters sheet has it chosen.
    await expect(page.getByText('Track: Protocols')).toBeVisible()
    const { shown, total } = await catalogueCount(page)
    expect(shown).toBeGreaterThan(0)
    expect(shown).toBeLessThan(total)
    await expect(moduleRows(page)).toHaveCount(Math.min(shown, 25))
    // One track group heading: Protocols, with its count.
    const groups = page.getByRole('heading', { name: /^\S.* \(\d+\)$/ })
    await expect(groups).toHaveCount(1)
    await expect(groups).toHaveText(`Protocols (${shown})`)
    await filtersButton(page).click()
    await expect(
      filtersSheet(page).getByRole('button', { name: /^Protocols\s*\d+$/ })
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('a track with an ampersand in its name works from the encoded link', async ({ page }) => {
    await openBrowse(page, '&track=Governance%20%26%20Risk')
    await expect(page.getByText('Track: Governance & Risk')).toBeVisible()
    await filtersButton(page).click()
    await expect(
      filtersSheet(page).getByRole('button', { name: /^Governance & Risk\s*\d+$/ })
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('typing "HSM" narrows the list, and a result opens its module', async ({ page }) => {
    await openBrowse(page)
    const { total } = await catalogueCount(page)
    await page.getByRole('searchbox', { name: 'Search modules' }).fill('HSM')
    await expect
      .poll(async () => (await catalogueCount(page)).shown, { timeout: 15_000 })
      .toBeLessThan(total)
    // The results can still be filling in when the count first drops: wait until the rows and the
    // announced count agree.
    await expect
      .poll(
        async () => {
          const { shown } = await catalogueCount(page)
          return shown > 0 && (await moduleRows(page).count()) === Math.min(shown, 25)
        },
        { timeout: 15_000 }
      )
      .toBe(true)
    await expect(page).toHaveURL(/q=HSM/)
    const first = moduleRows(page).first()
    const tag = await first.getAttribute('data-record-tag')
    await first.click()
    await expect(page).toHaveURL(new RegExp(`/learn/${tag}$`))
  })

  test('Save keeps a module across a reload, and the Filters sheet narrows to saved modules', async ({
    page,
  }) => {
    await openBrowse(page)
    // On a phone a row keeps its own controls (Save, the review badge) behind its details.
    const firstRow = moduleRows(page).first().locator('xpath=ancestor::li[1]')
    const savedTag = await moduleRows(page).first().getAttribute('data-record-tag')
    await firstRow.getByRole('button', { name: /^Show details of / }).click()
    await firstRow.getByRole('button', { name: 'Add to My Learn', pressed: false }).click()
    await expect(
      firstRow.getByRole('button', { name: 'Remove from My Learn', pressed: true })
    ).toBeVisible()

    // A real reload: the saved module is still saved, and it is the same module.
    await page.reload()
    await expect(moduleRows(page).first()).toBeVisible({ timeout: 30_000 })
    const savedRow = page
      .locator(`[data-record-tag="${savedTag}"]`)
      .locator('xpath=ancestor::li[1]')
    await savedRow.getByRole('button', { name: /^Show details of / }).click()
    await expect(
      savedRow.getByRole('button', { name: 'Remove from My Learn', pressed: true })
    ).toBeVisible()

    await filtersButton(page).click()
    const sheet = filtersSheet(page)
    const saved = sheet.getByRole('button', { name: /^Saved\s*1$/ })
    await expect(saved).toBeVisible()
    await saved.click()
    await expect(saved).toHaveAttribute('aria-pressed', 'true')
    await sheet.getByRole('button', { name: 'Apply' }).click()
    await expect(sheet).toHaveCount(0)
    await expect(moduleRows(page)).toHaveCount(1)
    await expect(moduleRows(page).first()).toHaveAttribute('data-record-tag', savedTag!)
    await expect(page.getByRole('button', { name: /Filters \(1\)/ })).toBeVisible()
    await expectNoSidewaysScroll(page, 390)
  })

  test('no sideways scrolling with the Filters sheet open or with nothing found', async ({
    page,
  }) => {
    await openBrowse(page)
    await filtersButton(page).click()
    await expect(filtersSheet(page)).toBeVisible()
    await expectNoSidewaysScroll(page, 390)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.getByRole('searchbox', { name: 'Search modules' }).fill('zzzznotaword')
    await expect(page.getByText('No modules match these filters.')).toBeVisible()
    await expectNoSidewaysScroll(page, 390)
  })
})

test.describe('The workforce link on a 390 px phone', () => {
  test('/learn?view=nice opens All modules with the workforce view, not My Path', async ({
    page,
  }) => {
    await page.goto('/learn?view=nice')
    await expect(page.getByRole('tab', { name: 'All modules' })).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 30_000 }
    )
    await expect(page.getByRole('tab', { name: 'Your path' })).toHaveAttribute(
      'aria-selected',
      'false'
    )
    // Since 4.229 the workforce (NICE) view works on a phone too: the competency areas show.
    await expect(page.getByText('CA-CRYPTO').first()).toBeVisible({ timeout: 30_000 })
    await expectNoSidewaysScroll(page, 390)
    // The workforce view belongs to All modules only: Your path drops it.
    await page.getByRole('tab', { name: 'Your path' }).click()
    await expect(page.getByTestId('your-path')).toBeVisible()
    await expect(page.getByText('CA-CRYPTO')).toHaveCount(0)
  })
})

test.describe('Browse all on a 320 px phone', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  test('the list, the filter row and the tab strip stay inside the screen', async ({ page }) => {
    await openBrowse(page)
    await expect(moduleRows(page).first()).toBeVisible()
    await expect(page.getByRole('searchbox', { name: 'Search modules' })).toBeVisible()
    await expectNoSidewaysScroll(page, 320)
    await page.goto('/learn?mode=guided')
    await expect(statements(page)).toHaveCount(6, { timeout: 30_000 })
    await expectNoSidewaysScroll(page, 320)
  })
})

test.describe('Guided on a 390 px phone', () => {
  test('/learn?mode=guided: choose a statement, then press the start button', async ({ page }) => {
    await page.goto('/learn?mode=guided')
    await expect(page.getByRole('tab', { name: 'Your path' })).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 30_000 }
    )
    await expect(page.getByRole('button', { name: /^Where do I start\?/ })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    await expect(statements(page)).toHaveCount(6)
    await expectNoSidewaysScroll(page, 390)

    const chosen = (await statements(page).first().innerText()).trim()
    await statements(page).first().click()
    const start = whereToStart(page).getByRole('button', { name: /^Start: / })
    await expect(start).toBeVisible()
    // Focus follows the reader: the answer's heading (the statement chosen) takes it.
    await expect(whereToStart(page).getByRole('heading', { name: chosen })).toBeFocused()
    await expect(whereToStart(page).getByText('This phase in other frameworks')).toBeVisible()
    await expectNoSidewaysScroll(page, 390)

    // Back returns focus to the statement just chosen.
    await whereToStart(page)
      .getByRole('button', { name: /Back to all paths/ })
      .click()
    await expect(statements(page).first()).toBeFocused()
    await statements(page).first().click()

    await start.click()
    await expect(page).toHaveURL(/\/learn\/[a-z0-9-]+$/)
  })
})

test.describe('Tabs and keyboard', () => {
  test('arrow keys move between Your path, Role map, All modules, My work and Updates and update the address', async ({
    page,
  }) => {
    await page.goto('/learn?mode=journey')
    const path = page.getByRole('tab', { name: 'Your path' })
    await expect(path).toHaveAttribute('aria-selected', 'true', { timeout: 30_000 })
    // On a cold load the route's loading frame can still give way to the page: focus the tab
    // once the page has settled and the focus stays.
    await expect(async () => {
      await path.focus()
      await page.waitForTimeout(500)
      await expect(path).toBeFocused({ timeout: 100 })
    }).toPass({ timeout: 20_000 })
    // Each move selects the tab, shows its view (a new tab bar) and keeps the focus on the tab.
    const expectChosen = async (name: string | RegExp, address: RegExp) => {
      const tab = page.getByRole('tab', { name })
      await expect(tab).toHaveAttribute('aria-selected', 'true')
      await expect(tab).toBeFocused()
      await expect(page).toHaveURL(address)
    }
    await page.keyboard.press('ArrowRight')
    await expectChosen('Role map', /jview=role-map/)
    await page.keyboard.press('ArrowRight')
    await expectChosen('All modules', /mode=browse/)
    await page.keyboard.press('ArrowRight')
    await expectChosen('My work', /jview=my-work/)
    await page.keyboard.press('ArrowRight')
    await expectChosen(/^Updates/, /jview=updates/)
    await page.keyboard.press('Home')
    await expectChosen('Your path', /mode=journey/)
    await expect(page).not.toHaveURL(/jview=/)
  })
})

test.describe('Accessibility (axe, serious and critical)', () => {
  const OPTIONS = { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } }

  async function expectNoSeriousViolations(page: Page, where: string) {
    await injectAxe(page)
    const violations = await getViolations(page, undefined, OPTIONS)
    const serious = violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    expect(
      serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html.slice(0, 140)) })),
      `serious/critical axe violations on ${where}`
    ).toEqual([])
  }

  test('Browse all', async ({ page }) => {
    await openBrowse(page)
    await expectNoSeriousViolations(page, '/learn?mode=browse')
  })

  test('Browse all with the Filters sheet open', async ({ page }) => {
    await openBrowse(page)
    await filtersButton(page).click()
    await expect(filtersSheet(page)).toBeVisible()
    await expectNoSeriousViolations(page, 'the Filters sheet')
  })

  test('Browse all from the workforce link, with the workforce view', async ({ page }) => {
    await page.goto('/learn?view=nice')
    await expect(page.getByText('CA-CRYPTO').first()).toBeVisible({ timeout: 30_000 })
    await expectNoSeriousViolations(page, '/learn?view=nice')
  })

  test('Guided, choices and an answer', async ({ page }) => {
    await page.goto('/learn?mode=guided')
    await expect(statements(page)).toHaveCount(6, { timeout: 30_000 })
    await expectNoSeriousViolations(page, '/learn?mode=guided')
    await statements(page).first().click()
    await expect(whereToStart(page).getByText('This phase in other frameworks')).toBeVisible()
    await expectNoSeriousViolations(page, 'a guided answer')
  })
})
