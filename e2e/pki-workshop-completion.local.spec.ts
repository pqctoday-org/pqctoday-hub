// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { getViolations, injectAxe } from 'axe-playwright'

async function expectNoSeriousAxeViolations(page: import('@playwright/test').Page) {
  await page.waitForTimeout(350)
  await injectAxe(page)
  const violations = await getViolations(page, 'main', {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
  })
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
}

const cases = [
  {
    route: '/learn/pki-workshop?tab=workshop',
    width: 1280,
    final: 'Step 8: Cert Capacity',
    id: 'capacity',
    steps: 8,
    state: 'completed',
  },
  {
    route: '/playground/pki-workshop',
    width: 390,
    final: 'Step 5: Revocation (CRL)',
    id: 'revoke',
    steps: 5,
    state: 'in-progress',
  },
  {
    route: '/learn/pki-workshop?tab=workshop',
    width: 390,
    final: 'Step 8: Cert Capacity',
    id: 'capacity',
    steps: 8,
    state: 'completed',
  },
]

for (const sample of cases) {
  test(`${sample.width}px ${sample.route} reaches ${sample.final} and records ${sample.state}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: sample.width, height: 900 })
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
    })
    await page.goto(sample.route)
    await page.addLocatorHandler(
      page.getByRole('button', { name: 'Keep going', exact: true }),
      (button) => button.click()
    )
    await expectNoSeriousAxeViolations(page)
    // The step strip is the labelled "Workshop steps" list; the current step's item has aria-current.
    const steps = page.getByRole('list', { name: 'Workshop steps' })
    const first = steps.getByRole('button', { name: /^Step 1: Generate CSR/ })
    const lastName = new RegExp(`^${sample.final.replace(/[()]/g, '\\$&')}`)
    const last = steps.getByRole('button', { name: lastName })
    const lastItem = steps
      .getByRole('listitem')
      .filter({ has: page.getByRole('button', { name: lastName }) })
    // The last step's footer button says Finish once.
    const finish = page.locator('[data-workshop-target="learn-stepper-complete"]')
    const readProgress = () =>
      page.evaluate(() => {
        const stored = localStorage.getItem('pki-module-storage')
        return stored ? JSON.parse(stored).state.modules['pki-workshop'] : undefined
      })

    await last.click()
    await expect(lastItem).toHaveAttribute('aria-current', 'step')
    await expect(finish).toHaveText('Finish')
    await expect(finish).toBeDisabled()
    expect((await readProgress())?.completedSteps ?? []).toEqual([])

    await first.click()
    // The footer's Next step (a closed "Next step and related content" section shares the words).
    const next = page.locator('[data-workshop-target="learn-stepper-next"]')
    for (let i = 1; i < sample.steps; i++) {
      await next.click()
      await expect(steps.getByRole('listitem').nth(i)).toHaveAttribute('aria-current', 'step')
    }
    await expect(finish).toBeEnabled()
    await finish.click()
    // Once recorded, Finish stays off: the completion cannot be recorded twice.
    await expect(finish).toBeDisabled()
    expect(await readProgress()).toMatchObject({
      status: sample.state,
      completedSteps: expect.arrayContaining(['csr', sample.id]),
    })
    await expectNoSeriousAxeViolations(page)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(1)
  })
}
