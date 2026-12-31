// SPDX-License-Identifier: AGPL-3.0-only
/**
 * P7 hardening checks:
 *  1. Cold-load font Cumulative Layout Shift (CLS <= 0.05) on Home and post-render font stability on Library.
 *  2. Real-browser WCAG AA `color-contrast` audit across the 8 main Hub sections in light and dark mode.
 *  3. Modal focus trap: Tab stays inside the role-switch dialog and Escape closes it.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, getViolations } from 'axe-playwright'
import { seedHub } from './fixtures/assistantDrawer'

const MAIN_SECTIONS: Array<{ name: string; path: string; persona: string | null }> = [
  { name: 'Home', path: '/', persona: null },
  { name: 'Learn', path: '/learn', persona: 'architect' },
  { name: 'Library', path: '/library', persona: 'architect' },
  { name: 'AI in Cybersecurity', path: '/ai', persona: 'architect' },
  { name: 'Quantum Computing & Cryptography', path: '/quantum', persona: 'architect' },
  { name: 'Compliance', path: '/compliance', persona: 'architect' },
  { name: 'Algorithms', path: '/algorithms', persona: 'architect' },
  { name: 'Playground', path: '/playground', persona: 'architect' },
  { name: 'Business Tools', path: '/business/tools', persona: 'architect' },
  { name: 'Assess', path: '/assess', persona: 'architect' },
]

test.describe('P7 hardening: cold-load CLS, real-browser contrast & focus trap', () => {
  test('Home cold-load CLS stays at or below 0.05 (no font-swap fallback overrides needed)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop cold-load CLS baseline')
    await seedHub(page, { persona: null, theme: 'light' })
    await page.addInitScript(() => {
      ;(window as unknown as { __p7Cls: number }).__p7Cls = 0
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean }
          if (!shift.hadRecentInput && typeof shift.value === 'number') {
            ;(window as unknown as { __p7Cls: number }).__p7Cls += shift.value
          }
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })

    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.locator('[data-page-part="decision"]').first()).toBeVisible({
      timeout: 25_000,
    })
    await page.evaluate(() => document.fonts.ready)
    const cls = await page.evaluate(() => (window as unknown as { __p7Cls: number }).__p7Cls)
    expect(cls, `/ cold-load CLS (${cls.toFixed(4)})`).toBeLessThanOrEqual(0.05)
  })

  test('Library post-mount font & layout stability stays at or below 0.05', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop layout stability check')
    await seedHub(page, { persona: 'architect', theme: 'light' })
    await page.goto('/library', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('[data-page-part="decision"]').first()).toBeVisible({
      timeout: 25_000,
    })
    const cls = await page.evaluate(async () => {
      let total = 0
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean }
          if (!shift.hadRecentInput && typeof shift.value === 'number') total += shift.value
        }
      })
      obs.observe({ type: 'layout-shift', buffered: false })
      await document.fonts.ready
      await new Promise((r) => setTimeout(r, 300))
      obs.disconnect()
      return total
    })
    expect(cls, `/library post-mount CLS (${cls.toFixed(4)})`).toBeLessThanOrEqual(0.05)
  })

  test('Role-switch modal traps Tab focus and closes on Escape', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop keyboard focus-trap check')
    await seedHub(page, { persona: 'architect', theme: 'light' })
    await page.goto('/library', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('[data-page-part="decision"]').first()).toBeVisible({
      timeout: 25_000,
    })

    const roleButton = page.getByRole('button', { name: /architect|switch.*role|role/i }).first()
    await expect(roleButton).toBeVisible()
    await roleButton.click()

    const dialog = page.getByRole('dialog', { name: /switch your role/i })
    await expect(dialog).toBeVisible()
    // Wait for useFocusTrap's initial focus placement before stepping through Tab.
    await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)

    // Tab several times and confirm focus remains inside the dialog.
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab')
      const inside = await dialog.evaluate((el) => el.contains(document.activeElement))
      expect(inside, `Tab step ${i + 1} stays inside role-switch dialog`).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  for (const theme of ['light', 'dark'] as const) {
    for (const section of MAIN_SECTIONS) {
      test(`${section.name} (${theme}) has 0 real-browser color-contrast violations`, async ({
        page,
        isMobile,
      }) => {
        test.skip(isMobile, 'Desktop real-browser contrast gate')
        await seedHub(page, { persona: section.persona, theme })
        await page.goto(section.path, { waitUntil: 'domcontentloaded' })
        await expect(page.locator('[data-page-part="decision"]').first()).toBeVisible({
          timeout: 25_000,
        })
        await injectAxe(page)
        const violations = await getViolations(page, '#main-content', {
          runOnly: { type: 'rule', values: ['color-contrast'] },
        })
        const summary = violations.flatMap((v) =>
          v.nodes.map((n) => `${n.target.join(' ')}: ${n.failureSummary ?? v.help}`)
        )
        expect(summary, `${section.name} (${theme}) color-contrast`).toEqual([])
      })
    }
  }
})
