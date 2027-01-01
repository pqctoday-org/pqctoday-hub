// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'

const records = [
  {
    domain: 'module',
    id: 'hybrid-crypto',
    scope: 'Content edit: hybrid-crypto',
    date: '2026-11-15',
    name: /Hybrid Cryptography/i,
    path: '/learn/hybrid-crypto',
  },
  {
    domain: 'tool',
    id: 'PT-016',
    scope: 'Baseline review — PT-016 v1.0.0',
    date: '2026-05-07',
    name: /Hybrid Certificates/i,
    path: '/playground/hybrid-certs',
  },
  {
    domain: 'library',
    id: 'FIPS 203',
    scope: 'Plans 03-06: concept_xwalks_05072026.csv',
    date: '2026-05-07',
    name: /Module-Lattice-Based Key-Encapsulation/i,
    path: '/library?ref=FIPS%20203',
  },
  {
    domain: 'compliance',
    id: 'NIST',
    scope: 'Compliance catalogue corrected: deadlines',
    date: '2026-11-08',
    name: /NIST$/i,
    path: '/compliance?framework=NIST',
  },
  {
    domain: 'threats',
    id: 'AUS-FIN-002',
    scope: 'Threat notes: internal review labels replaced',
    date: '2026-11-09',
    name: /AUS-FIN-002/,
    path: '/threats?id=AUS-FIN-002',
  },
  {
    domain: 'migrate',
    id: 'aws-certificate-manager',
    scope: 'Release 4.124.2 hotfix: restores pqc_support',
    date: '2026-09-27',
    name: /AWS Certificate Manager/i,
    path: '/migrate?product=aws-certificate-manager',
  },
] as const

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

/** The feed's day format: "15 Nov 2026", "27 Sep 2026". */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const shownDay = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

for (const width of [1280, 390]) {
  for (const { domain, id, scope, date, name, path } of records) {
    test(`trace the ${id} revision to an active record at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const entity = encodeURIComponent(id)
      // An exact entity link without a domain also works for known recorded IDs.
      const revisionUrl =
        domain === 'tool' ? `?entity=${entity}` : `?domain=${domain}&entity=${entity}`
      await page.goto(`/revisions${revisionUrl}`)
      // 4.229: the revision log is a table (cards on a phone); a revision opens in the record
      // viewer, which holds its date, review line and the link to the current record.
      const entry = page
        .locator('[data-record-tag]:visible')
        .filter({ hasText: scope })
        .filter({ hasText: shownDay(date) })
      await expect(entry).toHaveCount(1)
      await entry.press('Enter')
      const viewer = page.locator('aside[data-record-viewer]:visible')
      await expect(viewer).toBeVisible()
      await expect(viewer.getByRole('heading', { level: 2 })).toContainText(scope)
      await expect(viewer.getByText(`Published ${shownDay(date)}`)).toBeVisible()
      await expect(
        viewer.getByText(/Recorded reviewer:|Reviewer not recorded|Review metadata not recorded/)
      ).toBeVisible()
      const link = viewer.getByRole('link', { name }).filter({ hasText: 'Open current record for' })
      await expect(link).toHaveAttribute('href', path)
      await link.press('Enter')
      await expect(page).toHaveURL(new URL(path, page.url()).href)
      if (domain === 'tool') {
        await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
      } else if (domain === 'module') {
        await expect(
          page.getByRole('heading', { level: 1, name: 'Hybrid & Composite Cryptography' })
        ).toBeVisible()
      }
      await page.goBack()
      await expect(viewer.getByRole('heading', { level: 2 })).toContainText(scope)
      await expect(entry).toBeVisible()
      expect(new URL(page.url()).searchParams.get('entity')).toBe(id)
    })
  }
  test(`an unknown revision scope recovers at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/revisions?entity=fictional-missing-record')
    await expect(page.getByText('No revision records match these filters.')).toBeVisible()
    await page.getByRole('button', { name: '← All revisions' }).press('Enter')
    await expect(page.locator('[data-record-tag]:visible').first()).toBeVisible()
    expect(new URL(page.url()).searchParams.get('entity')).toBeNull()
  })
}
