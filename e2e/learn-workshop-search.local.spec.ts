// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import { openSection } from './fixtures/learnSection'

for (const width of [1280, 390]) {
  test(`find the exact Learn workshop, return to its search and recover from a miss at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90_000)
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
    await page.goto('/learn/homomorphic-encryption?path=fhe-foundations')
    await page.goto('/learn?mode=browse&persona=developer')
    const search = page.getByLabel('Search modules', { exact: true })
    const results = page.getByRole('region', { name: 'Matching workshop steps' })
    // The way back to the search is the lesson's breadcrumb: Learn › Workshop search › lesson.
    const back = page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Workshop search', exact: true })

    await search.fill('response artifact')
    await results.getByRole('link', { name: /^Response Artifact Lab/ }).click()
    await expect(
      page.getByRole('heading', { name: 'A. Save a public sample prompt' })
    ).toBeVisible()
    await page.reload()
    await back.click()
    await expect(search).toHaveValue('response artifact')
    await expect(results.getByRole('link', { name: /^Response Artifact Lab/ })).toBeVisible()

    await search.fill('hybrid formats')
    await results.getByRole('link', { name: /^Hybrid Formats/ }).click()
    await expect(page).toHaveURL((url) => url.searchParams.get('sv') === '2')
    // b540171a0 (4.234): the exercise sits in a closed section on the step.
    await page.getByRole('button', { name: /^Certificate-to-TLS exercise \(compare/ }).click()
    await expect(page.getByRole('region', { name: 'Certificate-to-TLS exercise' })).toBeVisible()
    await back.click()
    await expect(search).toHaveValue('hybrid formats')

    await search.fill('advanced hsm custody lab')
    await results.getByRole('link', { name: /^Advanced HSM custody lab/ }).click()
    await expect(page).toHaveURL((url) => url.searchParams.get('path') === 'hsm-custody')
    await expect(
      page.getByRole('heading', { name: /Step 2: Advanced HSM custody lab/i })
    ).toBeVisible()
    await back.click()
    await expect(search).toHaveValue('advanced hsm custody lab')

    await search.fill('no such workshop 7142')
    await expect(results).toHaveCount(0)
    await expect(page.getByText('No modules match these filters.')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(search).toHaveValue('')
    await expect(page.getByText('No modules match these filters.')).toHaveCount(0)

    await search.fill('cryptography bill of materials')
    // A module is a whole-row button in the Modules list at every width.
    const cbomLink = page
      .getByRole('region', { name: 'Modules' })
      .getByRole('button', { name: 'Open Cryptography Bill of Materials (CBOM)', exact: true })
    await expect(cbomLink).toContainText('Cryptography Bill of Materials (CBOM)')
    await cbomLink.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/learn\/cbom(?:\?|$)/)
    await expect(
      page.getByRole('heading', { name: 'Cryptography Bill of Materials (CBOM)' })
    ).toBeVisible()
    // The role guidance is the header's closed "For you" line, which names the role.
    const roleGuidance = page
      .locator('[data-for-you]')
      .filter({ hasText: 'For you, Developer / Engineer:' })
    await roleGuidance.getByRole('button', { name: /what this means/ }).click()
    await expect(roleGuidance.getByTestId('persona-block')).toContainText('Source Coverage Mapper')
    // The lesson opens on its Visual tab; its text and its Try it list are on Learn.
    await page.getByRole('tab', { name: 'Learn', exact: true }).click()
    if (width === 390) {
      // The lesson's Try it list opens a workshop step directly.
      await page
        .getByRole('region', { name: 'Try it' })
        .getByRole('button', { name: 'Try it here, step 1', exact: true })
        .click()
    } else {
      // The link to the workshop sits in the closed section on layered discovery.
      await openSection(page, 'Find all the crypto')
      await page.getByRole('button', { name: /Try the Source Coverage Mapper/i }).click()
    }
    await expect(
      page.getByRole('heading', { level: 2, name: /Step 1: Source Coverage Mapper/i })
    ).toBeVisible()
    await expect(page).toHaveURL((url) => url.searchParams.get('tab') === 'workshop')
    const coverage = page.getByText(/\d+\/\d+ assets discovered/)
    const before = await coverage.textContent()
    await page.getByRole('button', { name: /SBOM \/ SCA pipeline/ }).click()
    await expect(coverage).not.toHaveText(before)
    await expect(page.getByText(/Best next scanner/)).toBeVisible()
  })
}
