// SPDX-License-Identifier: AGPL-3.0-only
import { text } from 'node:stream/consumers'
import { expect, test } from './fixtures/blockAnalytics'
import { chooseDownload } from './helpers/artifactDownload'
import { closeSetup, openSetup } from './helpers/setupSheet'

for (const route of [
  '/business/tools/cost-of-inaction',
  '/learn/pqc-business-case?tab=workshop&step=3',
]) {
  for (const width of [1280, 390]) {
    test(`cost of inaction includes a consequence only for its confirmed scope at ${width}px on ${route}`, async ({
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
      await page.goto(route)
      const panel = page.locator('[data-fixed-line="expander"]').filter({
        has: page.getByRole('button', {
          name: 'Optional organization-verified consequence',
          exact: true,
        }),
      })
      const open = () =>
        panel
          .getByRole('button', { name: 'Optional organization-verified consequence', exact: true })
          .click()
      const download = async () => {
        const [file] = await Promise.all([
          page.waitForEvent('download'),
          chooseDownload(page, 'md'),
        ])
        return text(await file.createReadStream())
      }
      await openSetup(page)
      const delay = page.getByRole('slider', { name: /Migration delay/ })
      await delay.press('Home')
      await delay.press('ArrowRight')
      await expect(delay).toHaveValue('2')
      await page.getByRole('slider', { name: /Migration takes/ }).press('Home')
      await page.getByRole('slider', { name: /Discount rate/ }).press('Home')
      await closeSetup(page)

      await open()
      const include = panel.getByRole('button', { name: 'Include consequence in this scenario' })
      const year = await page.evaluate(() => new Date().getFullYear())
      await panel.getByLabel('Verified consequence effective year').fill(String(year))
      await panel.getByLabel('Verified annual consequence').fill('1000000')
      await panel.getByLabel('Verified one-time consequence').fill('250000')
      await expect(include).toBeDisabled()
      const reference = panel.getByLabel('Verified consequence source or owner')
      await reference.fill('SAMPLE-LEGAL-042')
      await expect(panel.getByRole('status')).toContainText('Excluded for Finance & Banking')
      expect(await download()).toContain('| Learner-verified annual consequence | $0 |')
      await include.press('Space')
      await expect(panel.getByRole('status')).toContainText('Included for Finance & Banking')
      const included = await download()
      expect(included).toContain('| Learner-verified annual consequence | $2M |')
      expect(included).toContain('| Learner-verified one-time consequence | $250K |')
      expect(included).toContain('| Verified consequence scope | Finance & Banking /')
      expect(included).toContain('| Verified consequence source | SAMPLE-LEGAL-042 |')

      await page.reload()
      await open()
      await expect(panel.getByRole('status')).toContainText('Included for Finance & Banking')
      // The industry picker is the shared select: its name is the field label, its text the value.
      const industry = page.getByRole('button', { name: 'Industry', exact: true })
      await openSetup(page)
      await expect(industry).toContainText('Finance & Banking')
      await industry.click()
      await page.getByRole('option', { name: 'Healthcare', exact: true }).click()
      await closeSetup(page)
      await expect(panel.getByRole('status')).toContainText('Excluded for Healthcare')
      const otherIndustry = await download()
      expect(otherIndustry).toContain('| Learner-verified annual consequence | $0 |')
      expect(otherIndustry).not.toContain('SAMPLE-LEGAL-042')
      await openSetup(page)
      await expect(industry).toContainText('Healthcare')
      await industry.click()
      await page.getByRole('option', { name: 'Finance & Banking', exact: true }).click()
      await closeSetup(page)
      await expect(panel.getByRole('status')).toContainText('Included for Finance & Banking')

      await reference.fill('SAMPLE-LEGAL-NEW')
      await expect(panel.getByRole('status')).toContainText('Excluded for Finance & Banking')
      expect(await download()).toContain('| Learner-verified one-time consequence | $0 |')
    })
  }
}
