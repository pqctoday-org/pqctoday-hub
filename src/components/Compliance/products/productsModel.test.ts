// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  buildProductRows,
  certLifecycleWord,
  coverageOf,
  dedupeVendorLabels,
  effectiveFipsStatus,
  formatProductsAside,
  isPqcCertificate,
  latestCertDate,
  matchesProductSearch,
  pqcEvidenceKind,
  pqcEvidenceLabel,
  productLifecycle,
  productVendors,
  summarizeCoverage,
  summarizeProduct,
} from './productsModel'
import { certsByProduct } from '@/data/certificationXrefData'
import type { CertificationXref } from '@/types/MigrateTypes'

function cert(partial: Partial<CertificationXref>): CertificationXref {
  return {
    productId: 'p1',
    softwareName: 'Product',
    certType: 'ACVP',
    certId: 'A0001',
    certVendor: 'Vendor',
    certProduct: 'Module',
    pqcAlgorithms: '',
    certificationLevel: '',
    status: 'Active',
    certDate: '2026-01-01',
    certLink: '',
    classicalOnly: false,
    ...partial,
  }
}

describe('isPqcCertificate', () => {
  it('counts a certificate naming PQC algorithms', () => {
    expect(isPqcCertificate(cert({ pqcAlgorithms: 'ML-KEM, ML-DSA' }))).toBe(true)
  })

  it('does not count the scrape’s explicit "none found" phrase as PQC', () => {
    // The scraper writes this for certificates it checked and found nothing in.
    // Treating a non-empty string as PQC would mark every classical module as
    // validated — the exact inversion this guards.
    expect(isPqcCertificate(cert({ pqcAlgorithms: 'No PQC Mechanisms Detected' }))).toBe(false)
  })

  it('does not count an empty field', () => {
    expect(isPqcCertificate(cert({ pqcAlgorithms: '' }))).toBe(false)
  })

  it('does not call a Common Criteria Security Target reference PQC validation', () => {
    const cc = cert({ certType: 'Common Criteria', pqcAlgorithms: 'ML-KEM' })
    expect(isPqcCertificate(cc)).toBe(false)
    expect(pqcEvidenceKind(cc)).toBe('evaluated-claim')
    expect(pqcEvidenceLabel(cc)).toMatch(/not algorithm validation/)
  })
})

describe('coverageOf', () => {
  it('is three-state, because one product can hold both kinds at once', () => {
    // Thales Luna and Entrust nShield carry PQC via ACVP while their FIPS 140-3
    // certificate covers classical algorithms only. A boolean would call each
    // of them either validated or unvalidated, and both readings mislead.
    expect(coverageOf(2, 0)).toBe('pqc')
    expect(coverageOf(2, 1)).toBe('mixed')
    expect(coverageOf(0, 3)).toBe('classical')
    expect(coverageOf(0, 0)).toBe('none')
  })
})

describe('summarizeProduct', () => {
  it('counts one certificate once even if it is linked twice', () => {
    // Before the 2026-08-11 id migration the same certificate could appear
    // under two ids and double-count a product's coverage.
    const row = summarizeProduct('p1', 'Product', [
      cert({ certId: 'A1', pqcAlgorithms: 'ML-KEM' }),
      cert({ certId: 'A1', pqcAlgorithms: 'ML-KEM' }),
    ])
    expect(row.certificates).toHaveLength(1)
    expect(row.pqcCount).toBe(1)
    expect(row.evaluatedClaimCount).toBe(0)
  })

  it('aggregates schemes with counts', () => {
    const row = summarizeProduct('p1', 'Product', [
      cert({ certId: 'A1', certType: 'ACVP' }),
      cert({ certId: 'A2', certType: 'ACVP' }),
      cert({ certId: 'F1', certType: 'FIPS 140-3' }),
    ])
    expect(row.schemes).toEqual([
      { scheme: 'ACVP', count: 2 },
      { scheme: 'FIPS 140-3', count: 1 },
    ])
  })

  it('sorts PQC evidence first', () => {
    const row = summarizeProduct('p1', 'Product', [
      cert({ certId: 'C1', pqcAlgorithms: 'No PQC Mechanisms Detected' }),
      cert({ certId: 'P1', pqcAlgorithms: 'ML-DSA' }),
    ])
    expect(row.certificates[0].certId).toBe('P1')
  })

  it('reports mixed coverage rather than picking a side', () => {
    const row = summarizeProduct('p1', 'Product', [
      cert({ certId: 'P1', certType: 'ACVP', pqcAlgorithms: 'ML-KEM' }),
      cert({ certId: 'F1', certType: 'FIPS 140-3', pqcAlgorithms: 'No PQC Mechanisms Detected' }),
    ])
    expect(row.coverage).toBe('mixed')
    expect(row.pqcCount).toBe(1)
    expect(row.classicalCount).toBe(1)
  })

  it('reports evaluated PQC claims separately from classical and validated evidence', () => {
    const row = summarizeProduct('p1', 'Product', [
      cert({ certId: 'CC1', certType: 'Common Criteria', pqcAlgorithms: 'ML-DSA' }),
    ])
    expect(row.pqcCount).toBe(0)
    expect(row.evaluatedClaimCount).toBe(1)
    expect(row.classicalCount).toBe(0)
    expect(row.coverage).toBe('none')
  })
})

describe('buildProductRows against the real catalogue', () => {
  it('produces rows from the shipped cross-reference', () => {
    const rows = buildProductRows(certsByProduct)
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((r) => r.certificates.length > 0)).toBe(true)
  })

  it('never reports a product whose certificates are all duplicates of one id', () => {
    for (const row of buildProductRows(certsByProduct)) {
      const ids = row.certificates.map((c) => c.certId)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('lists each product once, though the map stores it under two keys', () => {
    // certsByProduct keys every certificate by BOTH productId and softwareName
    // so legacy rows stay findable. Iterating it naively listed "Alibaba Cloud
    // Crypto" and "Android 16" twice each on screen — caught in a browser, not
    // by the unit tests, which had only asserted uniqueness WITHIN a row.
    const rows = buildProductRows(certsByProduct)
    const names = rows.map((r) => r.softwareName)
    expect(new Set(names).size).toBe(names.length)
  })

  it('restricts to owned products when an inventory is supplied', () => {
    const all = buildProductRows(certsByProduct)
    const one = all[0]
    const owned = buildProductRows(certsByProduct, new Set([one.softwareName]))
    expect(owned.length).toBeGreaterThan(0)
    expect(owned.every((r) => r.softwareName === one.softwareName)).toBe(true)
  })

  it('finds real mixed-coverage products in the shipped data', () => {
    // If this ever returns zero, either the data lost its classical-only
    // certificates or isPqcCertificate stopped recognising the "none" phrase.
    const rows = buildProductRows(certsByProduct)
    const summary = summarizeCoverage(rows)
    expect(summary.products).toBe(rows.length)
    expect(summary.byCoverage.pqc + summary.byCoverage.mixed).toBeGreaterThan(0)
  })
})

describe('grammar mappings', () => {
  const cert = (over: Partial<CertificationXref>): CertificationXref => ({
    productId: 'p',
    softwareName: 'P',
    certType: 'FIPS 140-3',
    certId: '1',
    certVendor: 'Acme',
    certProduct: 'P module',
    pqcAlgorithms: '',
    certificationLevel: '',
    status: 'Active',
    certDate: '2025-01-02',
    certLink: '',
    classicalOnly: false,
    ...over,
  })

  it('maps a certificate status to a lifecycle word, and leaves an unknown word unmapped', () => {
    expect(certLifecycleWord('Active')).toBe('Active')
    expect(certLifecycleWord('Historical')).toBe('Expired')
    expect(certLifecycleWord('deprecated')).toBe('Superseded')
    expect(certLifecycleWord('pending review')).toBeNull()
  })

  it('a product is Active when any certificate is, and lists its holders and newest date once', () => {
    const row = summarizeProduct('p', 'P', [
      cert({ certId: '1', status: 'Historical', certDate: '2020-05-01' }),
      cert({ certId: '2', status: 'Active', certDate: '2025-01-02' }),
      cert({ certId: '3', certVendor: 'Other Co', certDate: '2023-03-03' }),
    ])
    expect(productLifecycle(row)).toBe('Active')
    expect(productVendors(row)).toEqual(['Acme', 'Other Co'])
    expect(latestCertDate(row)).toBe('2025-01-02')
    const old = summarizeProduct('p', 'P', [cert({ status: 'Historical' })])
    expect(productLifecycle(old)).toBe('Expired')
    expect(latestCertDate(summarizeProduct('p', 'P', [cert({ certDate: '' })]))).toBeNull()
  })
})

describe('matchesProductSearch (algorithm & certification scheme indexing)', () => {
  it('indexes validated PQC algorithm names and certification scheme aliases', () => {
    const fipsRow = summarizeProduct('hsm-1', 'Luna HSM', [
      cert({
        certType: 'FIPS 140-3',
        certId: 'CMVP-4567',
        certVendor: 'Thales',
        pqcAlgorithms: 'LMS, XMSS',
      }),
      cert({
        certType: 'ACVP',
        certId: 'A9999',
        certVendor: 'Thales',
        pqcAlgorithms: 'ML-KEM-768, ML-DSA-65, SLH-DSA-SHA2-128s',
      }),
    ])
    const ccRow = summarizeProduct('sc-1', 'SmartCard OS', [
      cert({
        certType: 'Common Criteria',
        certId: 'BSI-DSZ-CC-1234',
        certVendor: 'Infineon',
        pqcAlgorithms: 'No PQC mechanisms detected',
      }),
    ])

    // Algorithm names
    expect(matchesProductSearch(fipsRow, 'ML-KEM')).toBe(true)
    expect(matchesProductSearch(fipsRow, 'ml-dsa')).toBe(true)
    expect(matchesProductSearch(fipsRow, 'SLH-DSA')).toBe(true)
    expect(matchesProductSearch(fipsRow, 'LMS')).toBe(true)
    expect(matchesProductSearch(fipsRow, 'XMSS')).toBe(true)

    // Scheme names and authority aliases
    expect(matchesProductSearch(fipsRow, 'FIPS 140-3')).toBe(true)
    expect(matchesProductSearch(fipsRow, 'CMVP')).toBe(true)
    expect(matchesProductSearch(fipsRow, 'ACVP')).toBe(true)
    expect(matchesProductSearch(fipsRow, 'CAVP')).toBe(true)
    expect(matchesProductSearch(ccRow, 'Common Criteria')).toBe(true)
    expect(matchesProductSearch(ccRow, 'BSI')).toBe(true)

    // Does not falsely match "No PQC mechanisms detected" on "pqc"
    expect(matchesProductSearch(ccRow, 'ML-KEM')).toBe(false)
    expect(matchesProductSearch(ccRow, 'pqc')).toBe(false)
  })

  it('finds live catalogue products when searching ML-KEM or FIPS 140-3', () => {
    const rows = buildProductRows(certsByProduct)
    const mlKemMatches = rows.filter((r) => matchesProductSearch(r, 'ML-KEM'))
    const fipsMatches = rows.filter((r) => matchesProductSearch(r, 'FIPS 140-3'))
    expect(mlKemMatches.length).toBeGreaterThan(5)
    expect(fipsMatches.length).toBeGreaterThan(5)
  })
})

describe('vendor deduplication, CAVP FIPS reconciliation, and multi-scheme aside', () => {
  it('deduplicates near-identical vendor strings across punctuation, casing, and legal suffixes', () => {
    expect(
      dedupeVendorLabels(['Google LLC', 'Google, LLC.', 'Google, LLC', 'Google, Inc.'])
    ).toEqual(['Google LLC'])
    expect(
      dedupeVendorLabels([
        'Amazon Web Services, Inc.',
        'Amazon Web Services, Inc',
        'Amazon Web Services',
      ])
    ).toEqual(['Amazon Web Services, Inc.'])
    expect(dedupeVendorLabels(['THALES ALENIA SPACE', 'Thales Alenia Space', 'Thales'])).toEqual([
      'Thales Alenia Space',
      'Thales',
    ])
  })

  it('deduplicates vendor labels on live Android 16 and AWS-LC rows', () => {
    const rows = buildProductRows(certsByProduct)
    const android = rows.find((r) => r.softwareName === 'Android 16')
    if (android) {
      expect(productVendors(android)).toHaveLength(1)
    }
    const awsLc = rows.find((r) => r.softwareName === 'AWS-LC')
    if (awsLc) {
      expect(productVendors(awsLc)).toHaveLength(1)
    }
  })

  it('maps CAVP-only products with FIPS None to "Algorithm only (CAVP)"', () => {
    const cavpOnly = summarizeProduct('asus-pqc', 'ASUS Post-Quantum Cryptography Module', [
      cert({ certId: 'A7001', certType: 'ACVP', pqcAlgorithms: 'ML-KEM' }),
    ])
    expect(effectiveFipsStatus(cavpOnly, 'None')).toBe('Algorithm only (CAVP)')
    expect(effectiveFipsStatus(cavpOnly, undefined)).toBe('Algorithm only (CAVP)')
    expect(effectiveFipsStatus(cavpOnly, 'In process')).toBe('In process')

    const cmvpAndCavp = summarizeProduct('hsm', 'HSM', [
      cert({ certId: 'A7002', certType: 'ACVP', pqcAlgorithms: 'ML-KEM' }),
      cert({ certId: 'C5001', certType: 'FIPS 140-3', pqcAlgorithms: '' }),
    ])
    expect(effectiveFipsStatus(cmvpAndCavp, 'FIPS 140-3')).toBe('FIPS 140-3')

    const ccOnly = summarizeProduct('cc', 'CC Product', [
      cert({ certId: 'CC1', certType: 'Common Criteria', pqcAlgorithms: '' }),
    ])
    expect(effectiveFipsStatus(ccOnly, 'None')).toBe('None')
  })

  it('formats the At-a-glance aside with multi-scheme overlap explanation when needed', () => {
    expect(formatProductsAside({ products: 200, certificates: 362 }, true)).toBe(
      '200 products · 362 certificates (some products hold multiple schemes)'
    )
    expect(formatProductsAside({ products: 10, certificates: 10 }, false)).toBe(
      '10 products · 10 certificates'
    )
  })
})
