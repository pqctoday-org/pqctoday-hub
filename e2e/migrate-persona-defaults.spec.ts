// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test, type Page } from '@playwright/test'

async function setRole(page: Page, role: string) {
  await page.addInitScript((selectedPersona: string) => {
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona,
          selectedRegion: 'global',
          selectedIndustry: null,
          selectedIndustries: [],
          experienceLevel: 'expert',
          viewAccess: { allowed: [] },
        },
        version: 0,
      })
    )
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
  }, role)
}

test('certification engineer gets evidence-first planning without false readiness', async ({
  page,
}) => {
  await setRole(page, 'cert-engineer')
  await page.goto('/migrate')

  // The notice band says it in one line; More shows the longer explanation.
  // The band shows once the catalogue has loaded; allow for a cold, busy dev server.
  const band = page.locator('[data-fixed-line="notice"]')
  await expect(band.getByText(/not a readiness or compliance assessment/i).first()).toBeVisible({
    timeout: 30_000,
  })
  await expect(band.getByText(/Educational planning exercise/i)).toBeHidden()
  await band.getByRole('button', { name: 'More ›' }).click()
  await expect(band.getByText(/Educational planning exercise/i)).toBeVisible()
  await page.getByRole('button', { name: /Add TLS key exchange to plan/i }).click()

  // The plan's summary lives on Plan & sequence since 4.229 (owner decision 74): planning
  // coverage, never readiness, and no CNSA deadline claim.
  await page.getByRole('tab', { name: /Plan & sequence/i }).click()
  const glance = page.getByRole('region', { name: /^At a glance/ })
  await expect(glance.getByText(/Planning coverage, not readiness/)).toBeVisible()
  await expect(
    glance.getByText(/^0 of 1 planned assets have a catalog example selected \(0%/i)
  ).toBeVisible()
  await expect(page.getByText(/Nearest CNSA deadline/i)).toHaveCount(0)
  await expect(page.getByText(/^2025$/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Export planning draft/i })).toBeVisible()
})

test('role narrowing can be dismissed and all educational tabs are reachable', async ({ page }) => {
  await setRole(page, 'executive')
  await page.goto('/migrate')

  // Role narrowing stays on by default and visible (owner decision 47): the Role pill of the lens
  // names the role and the area cards say how many of the areas they show; "Show all areas"
  // clears it.
  const role = page.getByRole('button', { name: /^Role\b/ })
  await expect(role).toContainText(/Executive/, { timeout: 30_000 })
  const shown = page.getByText(/^\d+ of \d+ areas$/)
  const areaCounts = async () => {
    const m = ((await shown.textContent()) ?? '').match(/^(\d+) of (\d+) areas$/)
    return m ? [Number(m[1]), Number(m[2])] : [NaN, NaN]
  }
  const [narrowed, all] = await areaCounts()
  expect(narrowed).toBeGreaterThan(0)
  expect(narrowed).toBeLessThan(all)
  await page.getByRole('button', { name: 'Show all areas' }).click()
  await expect(shown).toHaveText(`${all} of ${all} areas`)
  await expect(role).not.toContainText(/Executive/)
  await expect(page.getByRole('button', { name: 'Show all areas' })).toHaveCount(0)

  for (const name of [
    'Plan & sequence',
    'Vendor roadmaps',
    'Evidence gaps',
    'Replace what you own',
  ]) {
    await page.getByRole('tab', { name }).click()
    await expect(page.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true')
  }
  await page.getByRole('tab', { name: 'Evidence gaps' }).click()
  // The caveat is the At a glance block's note, behind its ⓘ.
  await page.getByRole('button', { name: 'About At a glance' }).click()
  await expect(
    page.getByText(/not likelihood, vendor-risk, suitability or compliance scores/i)
  ).toBeVisible()
})

for (const width of [320, 390]) {
  test(`phone ${width}px keeps the four-step flow usable without document overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await setRole(page, 'cert-engineer')
    await page.goto('/migrate')
    // On a phone the notice band keeps its one line; More opens the longer explanation.
    const band = page.locator('[data-fixed-line="notice"]')
    await expect(band.getByRole('button', { name: 'More ›' })).toBeVisible({ timeout: 30_000 })
    await band.getByRole('button', { name: 'More ›' }).click()
    await expect(band.getByText(/Educational planning exercise/i)).toBeVisible()

    // The four steps are the page's tabs on a phone too (one scrolling row).
    for (const name of [
      'Replace what you own',
      'Plan & sequence',
      'Vendor roadmaps',
      'Evidence gaps',
    ]) {
      const tab = page.getByRole('tab', { name })
      await tab.click()
      await expect(tab).toHaveAttribute('aria-selected', 'true')
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1
    )
    expect(overflow).toBe(false)
  })
}
