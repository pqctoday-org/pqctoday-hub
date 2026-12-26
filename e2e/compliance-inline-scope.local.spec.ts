// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect, type Page } from '@playwright/test'

/**
 * Inline scope step on an empty Rules & Standards register (GRC journey audit,
 * 15 Oct 2026, owner decision D3).
 *
 * A fresh GRC or Executive reader starts Global with no sector, and the GRC home
 * board's first action opens /compliance?tab=obligations. That screen used to
 * say "set your sector at the top right, and your country just above" — a dead
 * end on the very first click. It now carries the two pickers itself. This spec
 * walks that first visit to a populated register, on desktop and phone widths.
 *
 * 4.229 (owner decision 69): the register lists every record on arrival, and country
 * and sector are the Geography and Industry lens pills on the page itself, so the
 * first visit is never empty and never points elsewhere for its controls.
 */

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]

async function seedFreshPersona(page: Page, persona: 'grc' | 'executive' | 'researcher') {
  await page.addInitScript((p) => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem('pqc-tour-completed', 'true')
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: p,
          hasAcknowledgedExecutiveGrcSplit: true,
          hasSeenPersonaPicker: true,
          selectedRegion: 'global',
          selectedIndustries: [],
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
  }, persona)
}

async function pick(page: Page, trigger: RegExp, option: string) {
  await page.getByRole('button', { name: trigger }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

/** Country and sector are lens pills: in the filter row on a laptop, in the Filters sheet on a phone. */
async function pickLens(page: Page, lens: 'Geography' | 'Industry', option: string) {
  const sheetButton = page.getByRole('button', { name: 'Filters', exact: true })
  const onPhone = await sheetButton.isVisible()
  if (onPhone) await sheetButton.click()
  const scope = onPhone ? page.getByRole('dialog', { name: 'Filter options' }) : page
  await scope.getByRole('group', { name: 'Lens' }).getByRole('button', { name: lens }).click()
  await page.getByRole('listbox', { name: lens }).getByRole('option', { name: option }).click()
  if (onPhone) {
    const apply = scope.getByRole('button', { name: 'Apply' })
    if (await apply.isVisible()) await apply.click()
  }
}

/** The At a glance count: "189 rules and standards". */
async function registerCount(page: Page) {
  const line = page
    .getByRole('region', { name: 'At a glance' })
    .getByText(/^[\d,]+ rules and standards$/)
  await expect(line).toBeVisible()
  return Number((await line.textContent())!.replace(/\D/g, ''))
}

for (const viewport of VIEWPORTS) {
  for (const persona of ['grc', 'executive'] as const) {
    test(`${persona} at ${viewport.width}px: first visit scopes inline and shows the register`, async ({
      page,
    }) => {
      // The register waits on the compliance dataset; a cold server can take a while.
      test.setTimeout(90_000)
      await page.setViewportSize(viewport)
      await seedFreshPersona(page, persona)
      await page.goto('/compliance?tab=obligations')

      const register = page.getByRole('region', { name: 'Rules and standards' })
      const rows = register.getByRole('button', { name: /^Open / })
      // Populated on arrival: no empty register and no pointer to controls elsewhere.
      await expect(rows.first()).toBeVisible({ timeout: 40000 })
      await expect(page.getByText(/Set your sector in the scope/i)).toHaveCount(0)
      await expect(page.getByRole('group', { name: 'Set your scope' })).toHaveCount(0)
      const all = await registerCount(page)
      expect(all).toBeGreaterThan(50)

      await pickLens(page, 'Geography', 'France')
      await pickLens(page, 'Industry', 'Finance & Insurance')

      // The picks stay on the lens pills (in the Filters sheet on a phone).
      const sheetButton = page.getByRole('button', { name: 'Filters', exact: true })
      const onPhone = await sheetButton.isVisible()
      if (onPhone) await sheetButton.click()
      const lens = (
        onPhone ? page.getByRole('dialog', { name: 'Filter options' }) : page
      ).getByRole('group', { name: 'Lens' })
      await expect(lens.getByRole('button', { name: 'Geography', exact: true })).toContainText(
        'Geography: France'
      )
      await expect(lens.getByRole('button', { name: 'Industry', exact: true })).toContainText(
        'Industry: Finance & Insurance'
      )
      if (onPhone) await page.getByRole('button', { name: 'Close filters' }).click()
      await expect.poll(() => registerCount(page), { timeout: 15000 }).toBeLessThan(all)
      expect(await registerCount(page)).toBeGreaterThan(0)
      await expect(rows.first()).toBeVisible()
    })
  }
}

// Threats: a persona with no default sector (researcher on this base; developer,
// architect, ops, GRC and Executive once their defaults are removed) used to see
// "N threats apply to all sectors". The exposure card now offers the sector picker.
// 4.229 (owner decision 53): the exposure card is the closed "Your Exposure" section.
for (const viewport of VIEWPORTS) {
  test(`threats at ${viewport.width}px: no sector offers the picker, a pick scopes the count`, async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize(viewport)
    await seedFreshPersona(page, 'researcher')
    await page.goto('/threats')
    const section = page.getByRole('button', { name: /^Your Exposure\b/ })
    await expect(section).toHaveAttribute('aria-expanded', 'false', { timeout: 40000 })
    await section.click()
    await expect(section).toHaveAttribute('aria-expanded', 'true')

    const step = page.getByRole('group', { name: 'Complete your scope' })
    await expect(step).toBeVisible({ timeout: 40000 })
    await pick(page, /Your sector/i, 'Healthcare')
    await expect(step).toHaveCount(0)
    // The phone shows the same page, so the same line.
    await expect(page.getByText(/in the catalog match\s+Healthcare/)).toBeVisible()
  })
}

for (const viewport of VIEWPORTS) {
  test(`the open record keeps its title and Close on screen at ${viewport.width}px`, async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize(viewport)
    await seedFreshPersona(page, 'grc')
    await page.goto('/compliance?tab=obligations')
    const rows = page
      .getByRole('region', { name: 'Rules and standards' })
      .getByRole('button', { name: /^Open / })
    await rows.first().click({ timeout: 40000 })
    const viewer = page.locator('[data-record-viewer]')
    const close = viewer.getByRole('button', { name: 'Close', exact: true })
    await expect(close).toBeInViewport()
    // The content scrolls; the panel around it must not, or Close goes behind the top bar.
    await viewer.evaluate((panel) => {
      panel.scrollTop = 300
      panel.querySelectorAll('*').forEach((el) => {
        el.scrollTop = 300
      })
    })
    expect(await viewer.evaluate((panel) => panel.scrollTop)).toBe(0)
    await expect(close).toBeInViewport({ ratio: 1 })
    await close.click()
    await expect(viewer).toHaveCount(0)
  })
}
