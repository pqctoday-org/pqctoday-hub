// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { PQC_STATUS_RANK, productPqcStatus, productVerificationBadge } from './productStatus'

function item(overrides: Partial<SoftwareItem>): SoftwareItem {
  return {
    productId: 'p1',
    softwareName: 'Test Product',
    pqcSupport: '',
    lastVerifiedDate: '',
    ...overrides,
  } as SoftwareItem
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

describe('productPqcStatus', () => {
  it('honors a canonical status when present', () => {
    expect(
      productPqcStatus(item({ pqcStatusCanonical: 'available', pqcSupport: 'No' })).status
    ).toBe('ga')
    expect(productPqcStatus(item({ pqcStatusCanonical: 'none', pqcSupport: 'Yes' })).status).toBe(
      'none'
    )
  })

  it('shows the older canonical spelling "planned" as Roadmap, not Unknown', () => {
    expect(
      productPqcStatus(item({ pqcStatusCanonical: 'planned', pqcSupport: 'Planned (2027)' })).status
    ).toBe('roadmap')
  })

  it('shows both stored spellings, roadmap and planned, with the one word Planned (UX grammar D1)', () => {
    for (const canonical of ['roadmap', 'planned']) {
      expect(productPqcStatus(item({ pqcStatusCanonical: canonical })).label).toBe('Planned')
    }
  })

  it('falls back to a "Yes" pqcSupport as GA', () => {
    expect(productPqcStatus(item({ pqcSupport: 'Yes (ML-KEM)' })).status).toBe('ga')
  })

  it('falls back to a "No" pqcSupport as none', () => {
    expect(productPqcStatus(item({ pqcSupport: 'No' })).status).toBe('none')
  })

  // Regression: migrate-process remediation Phase 5 (U2) — a blank or
  // "Unknown" pqcSupport used to badge as "No PQC" (false negative), same
  // as a genuine "No". An enrichment gap must render as Unknown, not as a
  // confident negative claim.
  it('treats a blank pqcSupport as unknown, not none', () => {
    expect(productPqcStatus(item({ pqcSupport: '' })).status).toBe('unknown')
  })

  it('treats a literal "Unknown" pqcSupport as unknown, not none', () => {
    expect(productPqcStatus(item({ pqcSupport: 'Unknown' })).status).toBe('unknown')
  })

  it('treats "Pending Verification" pqcSupport as unknown, not none', () => {
    expect(productPqcStatus(item({ pqcSupport: 'Pending Verification' })).status).toBe('unknown')
  })

  it('badges a pre-shared-key-only canonical status as PSK, not Partial or Unknown', () => {
    expect(productPqcStatus(item({ pqcStatusCanonical: 'psk' }))).toEqual({
      status: 'psk',
      label: 'PSK',
      tone: 'info',
    })
    expect(
      productPqcStatus(item({ pqcStatusCanonical: 'psk', pqcSupport: 'Partial (ML-KEM)' })).status
    ).toBe('psk')
    expect(productPqcStatus(item({ pqcStatusCanonical: 'PSK' })).label).toBe('PSK')
  })

  it('badges a PSK pqcSupport text as PSK when no canonical status is set', () => {
    expect(productPqcStatus(item({ pqcSupport: 'PSK (pre-shared key)' })).status).toBe('psk')
  })
})

describe('PQC_STATUS_RANK', () => {
  it('sorts PSK after Partial and before Roadmap, None and Unknown', () => {
    expect(PQC_STATUS_RANK.ga).toBeLessThan(PQC_STATUS_RANK.partial)
    expect(PQC_STATUS_RANK.partial).toBeLessThan(PQC_STATUS_RANK.psk)
    expect(PQC_STATUS_RANK.psk).toBeLessThan(PQC_STATUS_RANK.roadmap)
    expect(PQC_STATUS_RANK.roadmap).toBeLessThan(PQC_STATUS_RANK.none)
    expect(PQC_STATUS_RANK.none).toBeLessThan(PQC_STATUS_RANK.unknown)
  })

  it('gives every status a distinct rank', () => {
    const ranks = Object.values(PQC_STATUS_RANK)
    expect(new Set(ranks).size).toBe(ranks.length)
  })
})

// Regression: migrate-process remediation Phase 5 (U1) — a "Verified" badge
// used to render identically whether the row was checked yesterday or four
// months ago, with the date visible only after expanding the row.
describe('productVerificationBadge', () => {
  it('shows a green tone with the date in the title for a recently verified row', () => {
    const badge = productVerificationBadge(
      item({ verificationStatus: 'Verified', lastVerifiedDate: daysAgo(5) })
    )
    expect(badge.tone).toBe('success')
    expect(badge.title).toContain(daysAgo(5))
  })

  it('downgrades to a warning tone when verified more than 90 days ago', () => {
    const badge = productVerificationBadge(
      item({ verificationStatus: 'Verified', lastVerifiedDate: daysAgo(120) })
    )
    expect(badge.tone).toBe('warning')
    expect(badge.label).toBe('Verified')
  })

  it('reports "Evidence never fetched" when lastVerifiedDate is blank', () => {
    const badge = productVerificationBadge(item({ verificationStatus: 'Verified' }))
    expect(badge.title).toBe('Evidence never fetched')
  })

  it('renders every status deriveVerificationStatus can produce with its own label', () => {
    const cases: Array<[string, string]> = [
      ['Verified', 'Verified'],
      ['Verified (No PQC)', 'Verified (No PQC)'],
      ['Partially Verified', 'Partially Verified'],
      ['Pending Verification', 'Pending Verification'],
      ['Needs Review', 'Needs Review'],
      ['Needs Verification', 'Needs Verification'],
    ]
    for (const [status, label] of cases) {
      expect(productVerificationBadge(item({ verificationStatus: status })).label).toBe(label)
    }
  })

  // A reviewed row whose PQC status is unknown must not read as a green
  // "PQC verified"; rows with a known status keep the plain badge.
  it('labels a reviewed row with an unknown PQC status "Evidence reviewed: PQC unknown"', () => {
    const badge = productVerificationBadge(
      item({
        verificationStatus: 'Verified',
        pqcStatusCanonical: 'unknown',
        lastVerifiedDate: daysAgo(5),
      })
    )
    expect(badge.label).toBe('Evidence reviewed: PQC unknown')
    expect(badge.tone).not.toBe('success')
    expect(badge.title).toContain('does not establish')
    expect(badge.title).toContain('Evidence fetched')
  })

  it('keeps the plain Verified badge for every known canonical status', () => {
    for (const canonical of ['available', 'partial', 'roadmap', 'none', '']) {
      const badge = productVerificationBadge(
        item({
          verificationStatus: 'Verified',
          pqcStatusCanonical: canonical,
          lastVerifiedDate: daysAgo(5),
        })
      )
      expect(badge.label).toBe('Verified')
      expect(badge.tone).toBe('success')
    }
  })

  it('leaves non-Verified statuses unchanged when the PQC status is unknown', () => {
    expect(
      productVerificationBadge(
        item({ verificationStatus: 'Pending Verification', pqcStatusCanonical: 'unknown' })
      ).label
    ).toBe('Pending Verification')
    expect(
      productVerificationBadge(
        item({ verificationStatus: 'Verified (No PQC)', pqcStatusCanonical: 'unknown' })
      ).label
    ).toBe('Verified (No PQC)')
  })

  it('never shows a withheld row with a success tone', () => {
    const badge = productVerificationBadge(
      item({ verificationStatus: 'Needs Review', lastVerifiedDate: daysAgo(1) })
    )
    expect(badge.tone).toBe('warning')
    expect(badge.title).toContain('contradicted')
  })
})
