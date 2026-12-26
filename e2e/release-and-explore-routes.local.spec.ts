// SPDX-License-Identifier: AGPL-3.0-only
import type { Locator, Page } from '@playwright/test'
import { test, expect } from './fixtures/blockAnalytics'

test.beforeEach(async ({ page }) => {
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
})

/**
 * 4.229: the Release picker and the Role lens pill (the old "For me" toggle, owner decision 47)
 * sit in the facet column and filter row on a laptop, and in the Filters sheet on a phone.
 */
async function inFilters(page: Page, act: (scope: Page | Locator) => Promise<void>) {
  // The search box shows in both layouts once the page has loaded; only then is the layout known.
  await expect(page.getByRole('searchbox', { name: 'Search changelog entries' })).toBeVisible()
  const sheetButton = page.getByRole('button', { name: /^Filters\b/ })
  if (await sheetButton.isVisible()) {
    await sheetButton.click()
    const sheet = page.getByRole('dialog', { name: 'Filter options' })
    await act(sheet)
    await sheet.getByRole('button', { name: 'Apply' }).click()
    await expect(sheet).toBeHidden()
  } else {
    await act(page)
  }
}

async function chooseRole(page: Page, role: string) {
  await inFilters(page, async (scope) => {
    await scope.getByRole('group', { name: 'Lens' }).getByRole('button', { name: 'Role' }).click()
    await page.getByRole('listbox', { name: 'Role' }).getByRole('option', { name: role }).click()
  })
}

async function expectRolePill(page: Page, text: RegExp) {
  await inFilters(page, async (scope) => {
    await expect(
      scope.getByRole('group', { name: 'Lens' }).getByRole('button', { name: 'Role' })
    ).toHaveText(text)
  })
}

for (const width of [1280, 390]) {
  test(`Changelog retains the named historical release and role at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    // A role row previews the role; "Use this role" commits it.
    await page
      .getByRole('list', { name: 'Roles' })
      .getByRole('button', { name: /^Security Architect/ })
      .press('Enter')
    await page.getByRole('button', { name: 'Use this role — Security Architect' }).press('Enter')
    await page.goto('/changelog')
    await inFilters(page, (scope) =>
      scope.getByRole('combobox', { name: 'Release', exact: true }).selectOption('4.213.0')
    )
    const releaseChip = page
      .getByRole('group', { name: 'Active filters' })
      .getByRole('button', { name: 'Release: v4.213.0' })
    await expect(releaseChip).toBeVisible()
    await chooseRole(page, 'Security Architect')
    await expectRolePill(page, /Role: Security Architect/)
    await expect(page.getByText('v4.213.0', { exact: true }).last()).toBeVisible()
    await expect(page.locator('[data-chip-family="lifecycle"]')).toHaveCount(0)
    await expect(page.getByText(/explicitly tagged for your role/)).toBeVisible()
    const query = page.getByRole('searchbox', { name: 'Search changelog entries' })
    await query.fill('Common Criteria Security Target')
    await expect(
      page.getByText('Expanded Common Criteria Security Target scope examples')
    ).toBeVisible()
    await query.fill('deliberately-absent-release-fixture')
    await expect(page.getByText('No releases match these filters.')).toBeVisible()
    await page
      .getByRole('group', { name: 'Active filters' })
      .getByRole('button', { name: 'Clear filters' })
      .press('Enter')
    await expect(query).toHaveValue('')
    await expect(releaseChip).toHaveCount(0)
    await expectRolePill(page, /^Role(?!:)/)
    await expect(page.getByText(/explicitly tagged for your role/)).toHaveCount(0)
    await expect(page).toHaveURL(/\/changelog$/)
    await inFilters(page, (scope) =>
      scope.getByRole('combobox', { name: 'Release', exact: true }).selectOption('4.213.0')
    )
    await expect(page).toHaveURL(/release=4\.213\.0/)
    await chooseRole(page, 'Security Architect')
    await expectRolePill(page, /Role: Security Architect/)
    await query.fill('Common Criteria Security Target')
    const link = page.getByRole('link', {
      name: 'Common Criteria, EUCC & eIDAS Certification',
      exact: true,
    })
    await expect(link).toHaveAttribute('href', '/learn/cc-eucc-certification')
    await link.press('Enter')
    await expect(page).toHaveURL(/\/learn\/cc-eucc-certification/)
    await page.goBack()
    await expect(releaseChip).toBeVisible()
    await expectRolePill(page, /Role: Security Architect/)
    await expect(query).toHaveValue('Common Criteria Security Target')
    await inFilters(page, (scope) =>
      expect(scope.getByRole('combobox', { name: 'Release', exact: true })).toHaveValue('4.213.0')
    )
  })

  test(`Explore opens the named certificate comparison and requirements source at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/explore')
    // The topics are grouped under their own headings (Understand, …); the first group shows the page is ready.
    await expect(page.getByRole('heading', { name: 'Explore PQC Today', level: 1 })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Understand' })).toBeVisible()
    // 4.229: the task shortcuts sit in the header's For-you line ("what this means ▸").
    const forYou = page.locator('[data-for-you]')
    const tasks = page.getByRole('navigation', { name: 'Try a specific task' })
    // The header is drawn once while the page loads and again when it is ready; open the line on
    // the header that stays.
    const openTasks = async () => {
      await expect(async () => {
        if (!(await tasks.isVisible()))
          await forYou.getByRole('button', { name: /what this means/ }).click()
        await expect(tasks).toBeVisible({ timeout: 2000 })
      }).toPass({ timeout: 30_000 })
    }
    await openTasks()
    await tasks
      .getByRole('link', { name: 'Compare TLS certificates and key exchange' })
      .press('Enter')
    await expect(page).toHaveURL(/\/playground\/hybrid-certs/)
    await expect(page.getByText(/certificate.to.TLS/i).first()).toBeVisible()
    await page.goBack()
    await openTasks()
    await tasks.getByRole('link', { name: 'Look up a requirement and its source' }).press('Enter')
    await expect(page).toHaveURL(/\/compliance\?tab=requirements/)
    // Phones keep the same tab row since 4.229.
    await expect(page.getByRole('tab', { name: /Sources & practices/i })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })
}
