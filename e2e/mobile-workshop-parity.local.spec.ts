// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'

const candidates = [
  'digital-assets',
  'acvp-lab-workflow',
  'cc-eucc-certification',
  'crypto-product-certification',
  'fips-140-3-certification',
  'media-drm-pqc',
  'tls-basics',
  'mls-group-messaging',
  'pqc-hw-acceleration',
  'pci-certification',
  'software-supply-chain-pqc',
  'talking-about-pqc',
]

for (const id of candidates) {
  test(`phone workshop navigation: ${id}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    // Progress dialogs can appear after a step click has already completed.
    // Dismiss them during actionability checks so a late promotion cannot block Next.
    await page.addLocatorHandler(
      page.getByRole('button', { name: 'Keep going', exact: true }),
      async (button) => {
        await button.click()
      }
    )
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(`/learn/${id}?tab=workshop&step=0`)
    const workshop = page.getByRole('tab', { name: 'Workshop', exact: true })
    await expect(workshop).toBeVisible()
    await workshop.click()
    // The phone uses the same lesson shell: the Workshop tab's panel holds the real stepper.
    const panel = page.getByRole('tabpanel', { name: 'Workshop' })
    await expect(panel).toBeVisible()
    const count = panel.getByText(/^\d+ workshop steps?\./)
    await expect(count).toBeVisible()
    // The step strip shows when a workshop has more than one step.
    if (Number((await count.textContent())?.match(/\d+/)?.[0]) > 1)
      await expect(panel.getByRole('list', { name: 'Workshop steps' })).toBeVisible()
    await expect(panel.getByRole('heading', { level: 2 }).first()).toBeVisible()
    await expect(panel.getByTestId('workshop-on-computer')).toHaveCount(0)
    // A guided flow's own steps count as states too (Digital Assets walks about 50).
    const maxStates = 100
    for (let state = 0; state < maxStates; state++) {
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true)
      const next = page.locator('[data-workshop-target="learn-stepper-next"]')
      if (!(await next.count())) break
      // A guided flow inside a step hands its own steps to the lesson's bar: Next step waits until
      // the flow's step has run, so walk on with Skip step there (it moves without marking done).
      if (await next.isEnabled()) await next.click()
      else await page.locator('[data-workshop-target="learn-stepper-skip"]').click()
      await page.keyboard.press('Escape')
      if (state === maxStates - 1) throw new Error('Workshop did not reach its final step')
    }
    expect(errors).toEqual([])
  })
}
