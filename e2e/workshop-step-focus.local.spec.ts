// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { MOBILE_WORKSHOP_READY } from '../src/data/mobileWorkshops'

const sample = ['crypto-agility', 'code-signing', 'cbom', 'tls-basics', 'pqc-business-case']
const modules = process.env.FULL_WORKSHOP_FOCUS_CENSUS ? [...MOBILE_WORKSHOP_READY] : sample

for (const id of modules) {
  for (const width of [1280, 390]) {
    test(`${id} moves keyboard focus to the new workshop heading at ${width}px`, async ({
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
      })
      await page.goto(`/learn/${id}?tab=workshop&step=0`)
      await page.addLocatorHandler(
        page.getByRole('button', { name: 'Keep going', exact: true }),
        async (button) => {
          await button.click()
        }
      )
      // 4.229: a phone shows the same lesson tabs as a wide screen, so the workshop is the
      // "Workshop" tab panel at every width.
      const workshop = page.getByRole('tabpanel', { name: 'Workshop', exact: true })
      await expect(workshop).toBeVisible()
      const next = page.locator('[data-workshop-target="learn-stepper-next"]')
      const previous = page.locator('[data-workshop-target="learn-stepper-prev"]')
      test.skip(!(await next.count()), 'Uses a different progression interface')
      // The shared step strip: a list named "Workshop steps", the current item marked
      // aria-current="step", each step a button named after the step (plus "· Start here",
      // "(optional reference)" or the screen-reader "(done)").
      const strip = workshop.getByRole('list', { name: 'Workshop steps' })
      const items = strip.getByRole('listitem')
      const first = items.nth(0).getByRole('button')
      const second = items.nth(1).getByRole('button')
      const stepTitle = async (button: typeof first) =>
        (
          await button.evaluate((el) =>
            Array.from(el.childNodes)
              .filter((n) => !(n instanceof Element && n.getAttribute('aria-hidden') === 'true'))
              .map((n) => n.textContent ?? '')
              .join('')
          )
        )
          .replace(/\s*\(done\)$/, '')
          .replace(/ · Start here$/, '')
          .replace(/ \(optional reference\)$/, '')
          .trim()
      const firstHeading = workshop.getByRole('heading', {
        level: 2,
        name: await stepTitle(first),
        exact: true,
      })
      const secondHeading = workshop.getByRole('heading', {
        level: 2,
        name: await stepTitle(second),
        exact: true,
      })
      await expect(items.nth(0)).toHaveAttribute('aria-current', 'step')
      await expect(firstHeading.first()).toBeVisible()
      await expect(firstHeading.first()).not.toBeFocused()
      await next.press('Enter')
      await expect(secondHeading.first()).toBeFocused()
      await expect(secondHeading.first()).toBeInViewport()
      await expect(items.nth(1)).toHaveAttribute('aria-current', 'step')
      await page.keyboard.press('Enter')
      await expect(secondHeading.first()).toBeFocused()
      await expect(items.nth(1)).toHaveAttribute('aria-current', 'step')
      await previous.press('Enter')
      await expect(firstHeading.first()).toBeFocused()
      await expect(firstHeading.first()).toBeInViewport()
      await expect(items.nth(0)).toHaveAttribute('aria-current', 'step')
      await expect(first).toHaveAccessibleName(/\(done\)/)
      await expect(second).not.toHaveAccessibleName(/\(done\)/)
    })
  }
}
