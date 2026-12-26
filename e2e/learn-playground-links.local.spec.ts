// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import type { Page } from '@playwright/test'
import { TOOLS_BY_MODULE_ID, TOOL_TITLE_BY_ID } from '../src/data/moduleToolLinks'

/** The tool frame names its lesson twice: "Back to <lesson>" and "Practises <lesson>". */
const lessonBackName = /^Back to (?!tool results)/

async function openToolsTab(page: Page) {
  const tab = page.getByRole('tab', { name: 'Tools & Products', exact: true })
  await tab.click()
  await expect(tab).toHaveAttribute('aria-selected', 'true')
}

async function expectLessonLinks(page: Page, modulePath: string) {
  const lessonHref = new RegExp(`^${modulePath}(?:[?#].*)?$`)
  // The HSM Capacity Calculator's Back goes to the Playground; it names its lesson in the other links.
  if (!page.url().includes('/playground/hsm-capacity')) {
    await expect(page.getByRole('link', { name: lessonBackName })).toHaveAttribute(
      'href',
      lessonHref
    )
  }
  const practises = page.getByText('Practises', { exact: false }).getByRole('link')
  await expect(practises.first()).toHaveAttribute('href', lessonHref)
}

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

for (const [module, tools] of TOOLS_BY_MODULE_ID) {
  test(`Learn shows each named Playground tool before completion for ${module}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const modulePath = `/learn/${module}`
    await page.goto(modulePath)
    // 4.229 (owner decision 86): the lesson's Playground tools live in Tools & Products, as
    // "Practice in Playground" rows that open the tool.
    await openToolsTab(page)
    const practice = page.getByRole('region', { name: 'Practice in Playground' })
    await expect(practice).toBeVisible({ timeout: 8000 })
    await expect(page.getByText('Module complete — keep your momentum')).toHaveCount(0)
    for (const tool of tools) {
      await expect(
        practice.getByRole('button', { name: `Open ${TOOL_TITLE_BY_ID.get(tool)}`, exact: true })
      ).toBeVisible()
    }
    await expect(practice.getByRole('button', { name: /^Open / })).toHaveCount(tools.length)
    await practice
      .getByRole('button', { name: `Open ${TOOL_TITLE_BY_ID.get(tools[0])}`, exact: true })
      .click()
    await expect(page).toHaveURL(new RegExp(`/playground/${tools[0]}(?:[?#].*)?$`))
    await expectLessonLinks(page, modulePath)
    if (tools[0] === 'hsm-capacity') {
      await page.getByText('Practises', { exact: false }).getByRole('link').first().click()
    } else {
      await page.getByRole('link', { name: lessonBackName }).click()
    }
    await expect(page).toHaveURL(new RegExp(`${modulePath}(?:[?#].*)?$`))
    await openToolsTab(page)
    await expect(practice).toBeVisible()
  })
}

const mobileSamples = [
  ['tls-basics', 'tls-simulator'],
  ['email-signing', 'email-signing'],
  ['api-security-jwt', 'api-security-jwt'],
  ['stateful-signatures', 'lms-hss'],
]
for (const [module, tool] of mobileSamples) {
  test(`Learn phone view keeps its guided workshop and names its tool for ${module}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/learn/${module}`)
    // 4.229 (owner decision 87): phones keep all six lesson tabs; the tool that works on a
    // phone is the Practice in Playground row marked "Works on a phone".
    await expect(page.getByRole('tab', { name: 'Workshop', exact: true })).toBeVisible()
    await openToolsTab(page)
    const practice = page
      .getByRole('region', { name: 'Practice in Playground' })
      .getByRole('button', { name: `Open ${TOOL_TITLE_BY_ID.get(tool)}`, exact: true })
    await expect(practice).toBeVisible()
    await expect(practice).toContainText('Works on a phone')
    await practice.click()
    await expect(page).toHaveURL(new RegExp(`/playground/${tool}(?:[?#].*)?$`))
    await expectLessonLinks(page, `/learn/${module}`)
    await page.getByRole('link', { name: lessonBackName }).click()
    await expect(page).toHaveURL(new RegExp(`/learn/${module}(?:[?#].*)?$`))
    await expect(page.getByRole('tab', { name: 'Workshop', exact: true })).toBeVisible()
  })
}
