// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { MOBILE_WORKSHOP_READY } from '../src/data/mobileWorkshops'

const sample = ['crypto-agility', 'code-signing', 'pki-workshop', 'digital-id', 'pqc-business-case']
const modules = process.env.FULL_MOBILE_LESSON_TABS ? [...MOBILE_WORKSHOP_READY] : sample

for (const id of modules) {
  test(`${id} phone lesson tabs expose the selected panel and support keyboard switching`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 })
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
    await page.goto(`/learn/${id}?tab=learn`)
    const keepGoing = page.getByRole('button', { name: 'Keep going', exact: true })
    await page.addLocatorHandler(keepGoing, async (button) => {
      await button.click()
    })

    // 4.229: a phone shows the same lesson tabs as a wide screen (Learn, Visual, Workshop, …), one
    // tablist named "Module sections"; arrow keys move and select, and one panel shows at a time.
    const tabs = page.getByRole('tablist', { name: 'Module sections' })
    const learn = tabs.getByRole('tab', { name: 'Learn', exact: true })
    const workshop = tabs.getByRole('tab', { name: 'Workshop', exact: true })
    await expect(learn).toHaveAttribute('aria-selected', 'true')
    const names = await tabs.getByRole('tab').allInnerTexts()
    const workshopIndex = names.findIndex((n) => n.trim() === 'Workshop')
    const learnIndex = names.findIndex((n) => n.trim() === 'Learn')
    expect(workshopIndex, `Workshop tab in ${JSON.stringify(names)}`).toBeGreaterThan(learnIndex)
    let focused = learn
    for (let i = learnIndex + 1; i <= workshopIndex; i++) {
      await focused.press('ArrowRight')
      // eslint-disable-next-line security/detect-object-injection
      focused = tabs.getByRole('tab', { name: names[i].trim(), exact: true })
      await expect(focused).toBeFocused()
      await expect(focused).toHaveAttribute('aria-selected', 'true')
    }
    await expect(workshop).toBeFocused()
    await expect(learn).toHaveAttribute('tabindex', '-1')
    await expect(learn).toHaveAttribute('aria-selected', 'false')
    const workshopPanel = page.getByRole('tabpanel', { name: 'Workshop', exact: true })
    await expect(workshopPanel).toBeVisible()
    expect(await workshop.getAttribute('aria-controls')).toBe(
      await workshopPanel.getAttribute('id')
    )
    await expect(page).toHaveURL(/tab=workshop/)

    // Home goes to the first tab (the lesson's Visual tab), End to the last; one panel shows at a time.
    const first = tabs.getByRole('tab', { name: names[0].trim(), exact: true })
    await workshop.press('Home')
    await expect(first).toBeFocused()
    await expect(first).toHaveAttribute('aria-selected', 'true')
    await expect(workshop).toHaveAttribute('tabindex', '-1')
    const firstPanel = page.getByRole('tabpanel', { name: names[0].trim(), exact: true })
    await expect(firstPanel).toBeVisible()
    expect(await first.getAttribute('aria-controls')).toBe(await firstPanel.getAttribute('id'))
    await expect(page.getByRole('tabpanel', { name: 'Workshop', exact: true })).toHaveCount(0)
    await expect(page.getByRole('tabpanel', { name: 'Learn', exact: true })).toHaveCount(0)
  })
}
