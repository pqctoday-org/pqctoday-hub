// SPDX-License-Identifier: AGPL-3.0-only
import { expect } from '@playwright/test'
import { getViolations, injectAxe } from 'axe-playwright'
import { test } from './fixtures/blockAnalytics'
import { openSection } from './fixtures/learnSection'

test('SBOM lesson and both workshops pass axe and fit desktop and phone viewports', async ({
  page,
}) => {
  // Five pages at two widths, each loaded and scanned on the dev server.
  test.setTimeout(240_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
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

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    for (const route of [
      '/learn/sbom',
      '/learn/sbom?tab=learn',
      '/learn/sbom?tab=references',
      '/learn/sbom?tab=workshop&step=0',
      '/learn/sbom?tab=workshop&step=1',
    ]) {
      await page.goto(route)
      await expect(page.locator('h1, h2').first()).toBeVisible()
      if (route === '/learn/sbom?tab=learn') {
        // Only the first section is open on arrival; each claim is read once its own section is open.
        const claims: [title: string, text: RegExp][] = [
          ['Why an SBOM', /should not be assumed to include every dependency/],
          ['Minimum Elements', /some 2021 items are\s+renamed or removed/],
          ['Minimum Elements', /the first five fields to components/],
          [
            'VEX & Vulnerability Triage',
            /known affected, known not affected, fixed, or under investigation/,
          ],
          [
            'EO 14028 & EU CRA',
            /rather than imposing a blanket rule that every federal software vendor/,
          ],
        ]
        for (const [title, text] of claims) {
          const closed = page
            .locator('button[aria-expanded="false"]')
            .filter({ hasText: new RegExp(`^(?:Section\\s*\\d+\\s*)?${title}`) })
          if (await closed.count()) await openSection(page, title)
          await expect(page.getByText(text)).toBeVisible()
        }
      }
      if (route === '/learn/sbom?tab=references') {
        // The memo that rescinded M-22-18 and M-23-16 is the one the lesson cites, and it opens the Library record.
        await expect(page.getByRole('link', { name: /OMB M-26-05/ })).toHaveAttribute(
          'href',
          '/library?ref=OMB-M-26-05'
        )
      }
      if (route.includes('step=0')) {
        await expect(
          page.getByRole('heading', { name: /Example mappings for ten minimum elements/ })
        ).toBeVisible()
        // 6cd662ee4: the step frame now carries the caveat in these words.
        await expect(page.getByText(/this is not a CISA conformance check/)).toBeVisible()
      }
      if (route.includes('step=1')) {
        await page.getByRole('button', { name: 'npm / Node package' }).click()
        await expect(page.getByRole('link', { name: 'npm sbom documentation' })).toBeVisible()
        await expect(page.getByText(/not a compliance score/)).toBeVisible()
      }
      await injectAxe(page)
      const violations = await getViolations(page, undefined, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
      })
      expect(
        violations.filter((violation) => ['critical', 'serious'].includes(violation.impact ?? '')),
        `${route} at ${width}px: ${JSON.stringify(violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })))}`
      ).toEqual([])
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }))
      expect(dimensions.content, `${route} at ${width}px`).toBeLessThanOrEqual(dimensions.viewport)
    }
  }
})
