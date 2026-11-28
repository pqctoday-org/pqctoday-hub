// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The phone shell's second half follows the UX grammar: Business tools, Playground, About, Learn
 * (the four views and All modules), a lesson page and the plain site pages, at 390 x 844 in both
 * themes. Each has one H1 in the Page title style (20 px on a phone), no sideways spill and a
 * clean axe run. The Home board keeps its own hero title.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, checkA11y } from 'axe-playwright'

test.use({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })

const A11Y = {
  axeOptions: { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } },
  includedImpacts: ['critical', 'serious'] as ('critical' | 'serious')[],
}

const PAGES = [
  { name: 'Business tools', path: '/business/tools', title: 'Business Tools' },
  // The Playground's page title names what it holds; "Playground" is the eyebrow above it.
  { name: 'Playground', path: '/playground', title: 'Explore cryptographic operations and models' },
  { name: 'About', path: '/about', title: 'About PQC Today' },
  { name: 'Learn: All modules', path: '/learn?mode=browse', title: 'Learn' },
  { name: 'Learn: Recommended order', path: '/learn?mode=mypath', title: 'Learn' },
  { name: 'Learn: Guided', path: '/learn?mode=guided', title: 'Learn' },
  { name: 'A lesson', path: '/learn/pqc-101', title: 'PQC 101: Introduction' },
  { name: 'FAQ', path: '/faq', title: 'PQC Frequently Asked Questions' },
  { name: 'Changelog', path: '/changelog', title: 'Changelog' },
]

async function seed(page: import('@playwright/test').Page, theme: 'light' | 'dark') {
  await page.addInitScript(
    ([t]) => {
      localStorage.setItem(
        'theme-storage-v1',
        JSON.stringify({ state: { theme: t, hasSetPreference: true }, version: 1 })
      )
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
      localStorage.setItem('pqc-tour-completed', 'true')
    },
    [theme]
  )
}

for (const theme of ['light', 'dark'] as const) {
  for (const p of PAGES) {
    test(`${p.name} on a phone (${theme}): one 20 px H1, no spill, axe clean`, async ({ page }) => {
      test.setTimeout(120_000)
      await seed(page, theme)
      await page.goto(p.path)
      await page.waitForLoadState('networkidle').catch(() => {})
      const title = page.getByRole('heading', { level: 1, name: p.title })
      await expect(title).toBeVisible({ timeout: 30_000 })
      await expect(page.locator('h1:visible')).toHaveCount(1)
      // Retrying: a page may re-render its title once while it settles.
      await expect(title).toHaveCSS('font-size', '20px')
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
      ).toBe(true)
      // Sections fade in (an opacity animation): axe reads a half-faded colour as low contrast.
      await page.waitForTimeout(1_200)
      await injectAxe(page)
      await checkA11y(page, undefined, A11Y)
    })
  }
}

test('Business tools on a phone: the tool that needs a desktop has no way to open it', async ({
  page,
}) => {
  await seed(page, 'light')
  await page.goto('/business/tools')
  // The grammar card puts the title in its own row (title and Save toggle), so the card is found
  // by its own marker rather than as the heading's parent.
  const card = page.locator('[data-business-result="crypto-architecture-diagram"]')
  await expect(card.getByRole('heading', { name: 'Crypto Architecture Diagram' })).toBeVisible()
  await expect(card).toContainText('Needs a desktop')
  await expect(card.getByRole('link')).toHaveCount(0)
})

test('Playground on a phone: a card opens the tool page, and Save is a small toggle', async ({
  page,
}) => {
  await seed(page, 'light')
  await page.goto('/playground')
  const card = page.locator('[data-playground-result]').first()
  const save = card.getByRole('button', { name: /My tools$/ })
  await expect(save).toHaveAttribute('aria-pressed', 'false')
  await save.click()
  await expect(card.getByRole('button', { name: 'Remove from My tools' })).toHaveAttribute(
    'aria-pressed',
    'true'
  )
  await expect(page.getByTestId('playground-tool-detail-sheet')).toHaveCount(0)
  await card.getByRole('link', { name: /^Open / }).click()
  await expect(page).toHaveURL(/\/playground\/[a-z0-9-]+$/)
  await expect(page.locator('[data-tool-run-context]')).toBeVisible()
})

// Decision 85 folded Recommended order and Guided into Your path: the phone shows the same five
// Learn tabs as the desktop, in one tab bar, and the chosen view stays in the address.
test('Learn on a phone: the five views are one tab bar and keep the view in the address', async ({
  page,
}) => {
  await seed(page, 'light')
  await page.goto('/learn?mode=browse')
  const tabs = page.getByRole('tablist', { name: 'Learn views', exact: true }).getByRole('tab')
  // A tab may carry a count after its label (Updates).
  await expect(tabs).toHaveText([/^Your path/, /^Role map/, /^All modules/, /^My work/, /^Updates/])
  await expect(page.getByRole('tab', { name: 'All modules' })).toHaveAttribute(
    'aria-selected',
    'true'
  )
  await page.getByRole('tab', { name: 'Role map' }).click()
  await expect(page.getByRole('tab', { name: 'Role map' })).toHaveAttribute('aria-selected', 'true')
  const address = new URL(page.url()).searchParams
  expect(address.get('mode')).toBe('journey')
  expect(address.get('jview')).toBe('role-map')
  await page.reload()
  await expect(page.getByRole('tab', { name: 'Role map' })).toHaveAttribute('aria-selected', 'true')
})

test('Home board on a phone keeps its hero title outside the page-title rule', async ({ page }) => {
  await seed(page, 'light')
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: 'developer',
          hasAcknowledgedExecutiveGrcSplit: true,
          hasSeenPersonaPicker: true,
          selectedRegion: 'global',
          experienceLevel: 'expert',
          viewAccess: 'unlocked',
          suppressSuggestion: true,
          niceTier: 'awareness',
          niceTierOverridden: false,
          curiousGuideDismissed: true,
        },
        version: 11,
      })
    )
  })
  await page.goto('/')
  const h1 = page.locator('h1:visible')
  await expect(h1).toHaveCount(1, { timeout: 30_000 })
  expect(await h1.evaluate((el) => el.classList.contains('page-title'))).toBe(false)
})
