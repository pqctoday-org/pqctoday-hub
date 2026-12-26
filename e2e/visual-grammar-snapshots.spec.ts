// SPDX-License-Identifier: AGPL-3.0-only
/**
 * B5 / §6.9 visual regression baseline suite for `/dev-gate/grammar` and the 16 baseline pages
 * (8 main sections + 8 role boards) in light and dark mode.
 *
 * Each page is shot in light and dark at desktop 1440 and phone 390 (17 x 2 x 2 = 68 shots). Run it
 * with `npm run test:e2e:visual` (add `-- --update-snapshots` to write or approve baselines: do that
 * once on the merged release head, after the look has settled, and review the pictures).
 * It sets `RUN_VISUAL_SNAPSHOTS=1` for you. Skipped when `RUN_VISUAL_SNAPSHOTS` is unset so cross-OS font rasterization
 * differences (macOS vs Linux CI runners) do not cause false positives until CI baselines are
 * generated on Linux.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { seedHub } from './fixtures/assistantDrawer'

const BASELINE_PAGES: Array<{ id: string; path: string; persona: string | null }> = [
  { id: 'grammar-stories', path: '/dev-gate/grammar', persona: null },
  { id: 'home', path: '/', persona: null },
  { id: 'learn', path: '/learn', persona: 'architect' },
  { id: 'library', path: '/library', persona: 'architect' },
  { id: 'compliance', path: '/compliance', persona: 'architect' },
  { id: 'algorithms', path: '/algorithms', persona: 'architect' },
  { id: 'playground', path: '/playground', persona: 'architect' },
  { id: 'business-tools', path: '/business/tools', persona: 'architect' },
  { id: 'assess', path: '/assess', persona: 'architect' },
  { id: 'role-executive', path: '/', persona: 'executive' },
  { id: 'role-grc', path: '/', persona: 'grc' },
  { id: 'role-developer', path: '/', persona: 'developer' },
  { id: 'role-architect', path: '/', persona: 'architect' },
  { id: 'role-researcher', path: '/', persona: 'researcher' },
  { id: 'role-cert-engineer', path: '/', persona: 'cert-engineer' },
  { id: 'role-ops', path: '/', persona: 'ops' },
  { id: 'role-curious', path: '/', persona: 'curious' },
]

const VIEWPORTS = [
  { name: 'desktop', size: { width: 1440, height: 900 } },
  { name: 'phone', size: { width: 390, height: 844 } },
] as const

test.describe('Visual grammar screenshot baselines (B5 / §6.9)', () => {
  test.skip(
    !process.env.RUN_VISUAL_SNAPSHOTS,
    'Set RUN_VISUAL_SNAPSHOTS=1 to run or update visual-regression screenshot baselines'
  )

  for (const viewport of VIEWPORTS) {
    for (const theme of ['light', 'dark'] as const) {
      for (const entry of BASELINE_PAGES) {
        test(`${entry.id} (${theme}, ${viewport.name}) matches visual baseline`, async ({
          page,
        }) => {
          await page.setViewportSize(viewport.size)
          await page.emulateMedia({ reducedMotion: 'reduce' })
          await seedHub(page, { persona: entry.persona, theme })
          await page.goto(entry.path, { waitUntil: 'domcontentloaded' })
          // The page has drawn once its first screen is there (the gallery has no decision part).
          await expect(
            page
              .locator(
                entry.id === 'grammar-stories' ? '[data-story]' : '[data-page-part="decision"]'
              )
              .first()
          ).toBeVisible({ timeout: 25_000 })
          await page.evaluate(() => document.fonts.ready)
          await expect(page).toHaveScreenshot(`${entry.id}-${theme}-${viewport.name}.png`, {
            animations: 'disabled',
            maxDiffPixelRatio: 0.02,
            mask: [page.locator('time, [data-volatile-date]')],
          })
        })
      }
    }
  }
})
