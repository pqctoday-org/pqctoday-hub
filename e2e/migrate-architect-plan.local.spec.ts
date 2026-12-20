// SPDX-License-Identifier: AGPL-3.0-only
import { text } from 'node:stream/consumers'
import { expect, test } from './fixtures/blockAnalytics'

for (const width of [1280, 390]) {
  test(`migration architect records and exports a scoped transition draft at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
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
      localStorage.setItem(
        'pqc-learning-persona',
        JSON.stringify({
          state: {
            selectedPersona: 'architect',
            selectedRegion: 'global',
            experienceLevel: 'expert',
            viewAccess: { allowed: [] },
          },
          version: 0,
        })
      )
    })

    await page.goto('/migrate?domain=tls')
    // The notice band says what the page is not; its More opens the education scope note.
    await expect(
      page.getByText('About this content: educational — not a readiness or compliance assessment.')
    ).toBeVisible()
    const more = page.getByRole('button', { name: 'More ›', exact: true })
    await more.click()
    await expect(more).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText(/Educational planning exercise/i)).toBeVisible()
    await expect(
      page.getByText(/Educational planning exercise — not a readiness or compliance assessment/i)
    ).toBeVisible()
    // The opened area adds itself without a product ("Add area only"); a product adds its area too.
    const add = page.getByRole('button', { name: 'Add area only: TLS key exchange', exact: true })
    await expect(add).toHaveText('Add area only')
    await add.click()
    const inPlan = page.getByRole('button', {
      name: 'Remove TLS key exchange from plan',
      exact: true,
    })
    await expect(inPlan).toHaveAttribute('aria-pressed', 'true')
    await expect(inPlan).toHaveText('In your plan')

    // The Plan & sequence tab is a tab at every width; it counts the assets in the plan.
    const planTab = page.getByRole('tab', { name: /^Plan & sequence/ })
    const openPlan = async () => {
      await expect(planTab).toHaveText(/1$/)
      await planTab.click()
      await expect(planTab).toHaveAttribute('aria-selected', 'true')
    }
    await openPlan()
    const planPanel = page
      .getByRole('tabpanel')
      .filter({ has: page.getByRole('button', { name: /Export planning draft/ }) })
    await expect(planPanel.getByText('TLS key exchange', { exact: true })).toBeVisible()

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      planPanel.getByRole('button', { name: /Export planning draft \(JSON\)/ }).click(),
    ])
    expect(await download.suggestedFilename()).toBe('pqc-migration-planning-draft.json')
    const draft = JSON.parse(await text(await download.createReadStream()))
    expect(draft.format).toBe('pqctoday-migration-planning-draft')
    expect(draft.disclaimer).toMatch(/not a discovered inventory, CBOM, readiness assessment/)
    expect(draft.items.map((item: { id: string }) => item.id)).toEqual(['tls'])
    expect(draft.items[0].targetDiscussion).toContain('X25519 + ML-KEM-768')

    await page.reload()
    await openPlan()
    await expect(
      page
        .getByRole('tabpanel')
        .filter({ has: page.getByRole('button', { name: /Export planning draft/ }) })
        .getByText('TLS key exchange', { exact: true })
    ).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    ).toBeLessThanOrEqual(1)
  })
}
