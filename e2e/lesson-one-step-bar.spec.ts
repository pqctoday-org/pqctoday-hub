// SPDX-License-Identifier: AGPL-3.0-only
//
// One step bar in a lesson that embeds a guided flow (owner decision 26, 27 Nov 2026): inside the
// lesson the flow's steps join the lesson's bar (one Next step, Skip step and Start over on the
// page); on its own Playground page the flow keeps its own bar.
import { test, expect } from './fixtures/blockAnalytics'
import type { Page } from '@playwright/test'

async function seed(page: Page) {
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
}

const FLOW_STRIP = /^(Steps|Envelope encryption steps)$/

const LESSONS = [
  { name: 'KMS, envelope encryption', route: '/learn/kms-pqc?tab=workshop&step=1' },
  { name: 'Hybrid crypto, hybrid KEM', route: '/learn/hybrid-crypto?tab=workshop&step=1' },
  { name: 'Secure boot, firmware signing', route: '/learn/secure-boot-pqc?tab=workshop&step=1' },
  { name: '5G security, SUCI', route: '/learn/5g-security?tab=workshop&step=0' },
]

for (const width of [1280, 390]) {
  for (const lesson of LESSONS) {
    test(`${lesson.name} at ${width}px: one bar, and its Skip step walks the flow first`, async ({
      page,
    }) => {
      test.setTimeout(90_000)
      await page.setViewportSize({ width, height: 900 })
      await seed(page)
      await page.goto(lesson.route)
      const strip = page.getByRole('list', { name: FLOW_STRIP }).first()
      await expect(strip).toBeVisible({ timeout: 30_000 })

      // One of each on the whole page: the lesson's own.
      for (const name of ['Next step', 'Skip step', 'Start over']) {
        await expect(page.getByRole('button', { name, exact: true })).toHaveCount(1)
      }
      const flowStep = strip.locator('li[aria-current="step"]')
      // The step's number gives way to its mark once it is skipped, so compare its name.
      const before = ((await flowStep.textContent()) ?? '').replace(/^\d+/, '')
      await page.getByRole('button', { name: 'Skip step', exact: true }).click()
      await expect.poll(() => flowStep.textContent()).not.toContain(before)
      // The skipped step carries the skip mark in the flow's strip.
      await expect(strip.getByText('Skipped')).toHaveCount(1)
      // Back goes back through the flow too.
      await page.locator('[data-workshop-target="learn-stepper-prev"]').click()
      // The step we came back to keeps its skip mark, so its text now ends with it.
      await expect.poll(() => flowStep.textContent()).toContain(before)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      ).toBeLessThanOrEqual(1)
    })
  }
}

for (const tool of [
  { name: 'envelope encryption', route: '/playground/envelope-encrypt' },
  { name: 'firmware signing', route: '/playground/firmware-signing' },
  { name: '5G SUCI', route: '/playground/suci-flow' },
]) {
  test(`${tool.name} on its Playground page keeps its own bar`, async ({ page }) => {
    await seed(page)
    await page.goto(tool.route)
    const footer = page.locator('[data-slot-part="wizard-footer"]')
    await expect(footer).toBeVisible({ timeout: 30_000 })
    await expect(footer.getByRole('button', { name: 'Skip step', exact: true })).toBeVisible()
    await expect(footer.getByText(/^Step \d+ of \d+$/)).toBeVisible()
  })
}
