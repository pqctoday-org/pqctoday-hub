// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import type { Page } from '@playwright/test'
import { injectAxe, checkA11y } from 'axe-playwright'
import { TOOL_ROUTE_META } from '../src/seo/toolRouteMeta.generated'
import { howItRunsChip } from './helpers/howItRuns'

const MOBILE_HOTSPOTS = [
  '/playground',
  '/playground/cacp',
  '/playground/cert-capacity',
  '/playground/firmware-signing',
  '/playground/lms-hss',
  '/playground/mls-group-messaging',
  '/playground/pki-workshop',
  '/playground/pqc-ssh-sim',
  '/playground/suci-flow',
  '/playground/tpm-playground',
  '/playground/vpn-sim',
  '/playground/bitcoin-flow',
  '/playground/solana-flow',
]

const BROWSER_TOOL_ROUTES = TOOL_ROUTE_META.filter((route) => route.kind === 'browser-tool')
const SPECIAL_BROWSER_ROUTES = ['/playground/interactive', '/playground/hsm', '/playground/cacp']
const RESPONSIVE_WIDTHS = [
  { label: '320px phone', width: 320, height: 800 },
  { label: '768px tablet', width: 768, height: 1024 },
  {
    label: '200% zoom equivalent',
    width: 720,
    height: 500,
  },
] as const

/**
 * Waits until the site's base styles are on the page (its reset gives the body no margin). The dev
 * server injects the stylesheet from a script, so a title can be visible a moment before it
 * applies, with the browser's default 8 px body margin pushing the page 5 px past the window; a
 * built page links the stylesheet in its head and never shows that state.
 */
async function siteStylesApplied(page: Page) {
  await page.waitForFunction(() => getComputedStyle(document.body).marginLeft === '0px')
}

/** How far the document is wider than the window, and the elements that reach past its edge. */
function widestElements() {
  const root = document.documentElement
  const overflow = root.scrollWidth - root.clientWidth
  const wide: string[] = []
  if (overflow > 1) {
    for (const el of document.querySelectorAll('body *')) {
      const box = el.getBoundingClientRect()
      if (box.width > 0 && box.right > root.clientWidth + 1) {
        const id = el.id ? `#${el.id}` : ''
        const cls = typeof el.className === 'string' ? `.${el.className.slice(0, 60)}` : ''
        wide.push(`${el.tagName.toLowerCase()}${id}${cls} (right ${Math.round(box.right)})`)
        if (wide.length >= 5) break
      }
    }
  }
  return { overflow, wide }
}

function personaState(persona: string) {
  return JSON.stringify({
    state: { selectedPersona: persona, hasAcknowledgedExecutiveGrcSplit: true },
    version: 8,
  })
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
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

test('Playground landing is accessible and does not probe a local sandbox on arrival', async ({
  page,
  baseURL,
}) => {
  const privateRequests: string[] = []
  const appPort = new URL(baseURL ?? 'http://localhost:4173').port
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') {
      if (url.port !== appPort) {
        privateRequests.push(request.url())
      }
    }
  })
  await page.goto('/playground')
  await expect(page.locator('h1').first()).toBeVisible({ timeout: 15_000 })
  await injectAxe(page)
  await checkA11y(page, 'main', {
    axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
    includedImpacts: ['critical', 'serious'],
  })
  expect(privateRequests).toEqual([])
})

// Desktop: the role's picks are featured with the full playgrounds in their closed section, so the
// next section names the other tagged tools ("More tools tagged for …"), or is absent when the
// role has none, and the count line says the picks are featured above it. The phone renders its own Playground screen, which
// keeps the "Recommended for …" heading over the role's picks.
for (const [persona, label, heading, countLine, expectedTools] of [
  [
    'executive',
    'Executive / Business Leader',
    null,
    '57 tools · 2 tagged for Executive / Business Leader · 2 featured above',
    ['HSM Capacity', 'Cert Capacity'],
  ],
  [
    'cert-engineer',
    'Certification & Validation Engineer',
    'More tools tagged for Certification & Validation Engineer',
    '57 tools · 10 tagged for Certification & Validation Engineer · 3 featured above',
    ['Entropy Testing', 'DRBG'],
  ],
  [
    'curious',
    'Curious Explorer',
    'More tools tagged for Curious Explorer',
    '57 tools · 4 tagged for Curious Explorer · 3 featured above',
    ['QRNG', 'PKI Workshop'],
  ],
] as const) {
  test(`${persona} gets its canonical short journey and a Learn exit`, async ({ page }) => {
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [
      'pqc-learning-persona',
      personaState(persona),
    ] as const)
    await page.goto('/playground')
    // Where the role's picks and the Learn exit are drawn: the whole page on the phone, the
    // opened picks section on a desktop (below).
    let picksArea = page.locator('main')
    if (test.info().project.name === 'playground-pr-mobile') {
      await expect(page.getByText(`Recommended for ${label}`, { exact: true })).toBeVisible({
        timeout: 15_000,
      })
    } else {
      await expect(page.getByText(countLine, { exact: true })).toBeVisible({ timeout: 15_000 })
      if (heading) {
        await expect(page.getByText(heading, { exact: true })).toBeVisible()
      } else {
        await expect(page.getByText(`More tools tagged for ${label}`, { exact: true })).toHaveCount(
          0
        )
      }
      await expect(page.getByText(`Recommended for ${label}`, { exact: true })).toHaveCount(0)
      // The picks and the Learn exit live in the closed "full playgrounds and picks" section after
      // the tool list (decision 115); it opens in place.
      const picks = page.getByRole('button', { name: /full playgrounds and picks for/i })
      await picks.click()
      await expect(picks).toHaveAttribute('aria-expanded', 'true')
      picksArea = page.locator('[data-closed-section="full-playgrounds"]')
    }
    for (const name of expectedTools) {
      await expect(picksArea.getByText(name, { exact: false }).first()).toBeVisible()
    }
    await expect(picksArea.getByRole('link', { name: /Continue in Learn/i })).toBeVisible()
  })
}

for (const route of BROWSER_TOOL_ROUTES) {
  test(`${route.path} loads and declares how its evidence was produced`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'The mobile project samples the known layout hotspots below.')
    await page.goto(route.path)
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 20_000 })
    await expect(howItRunsChip(page)).toBeVisible({ timeout: 20_000 })
    await expect(page.getByText('Page not found')).toHaveCount(0)
  })
}

for (const path of SPECIAL_BROWSER_ROUTES) {
  test(`${path} special browser entry point loads`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'The mobile project samples the known layout hotspots below.')
    await page.goto(path)
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 20_000 })
    await expect(page.getByText('Page not found')).toHaveCount(0)
  })
}

test('representative browser tools load with evidence labels and no page-level phone spillover', async ({
  page,
  isMobile,
}) => {
  // Thirteen page loads in one test: allow each the time a single-page test gets.
  test.setTimeout(180_000)
  for (const path of MOBILE_HOTSPOTS) {
    await page.goto(path)
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 20_000 })
    if (path !== '/playground' && !SPECIAL_BROWSER_ROUTES.includes(path)) {
      await expect(howItRunsChip(page)).toBeVisible({ timeout: 20_000 })
    }
    if (isMobile) {
      await siteStylesApplied(page)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow, `${path} widens the document`).toBeLessThanOrEqual(1)
    }
  }
})

for (const viewport of RESPONSIVE_WIDTHS) {
  test(`responsive hotspots do not widen the page at ${viewport.label}`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'The responsive-width matrix runs once in the desktop Chromium project.')
    // Thirteen page loads in one test: allow each the time a single-page test gets.
    test.setTimeout(180_000)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    for (const path of MOBILE_HOTSPOTS) {
      await page.goto(path)
      await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 20_000 })
      await siteStylesApplied(page)
      const { overflow, wide } = await page.evaluate(widestElements)
      expect(
        overflow,
        `${path} widens the document at ${viewport.label}: ${wide.join('; ')}`
      ).toBeLessThanOrEqual(1)
    }
  })
}
