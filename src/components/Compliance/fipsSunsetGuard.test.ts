// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  applyRecordScope,
  isCurrentRecord,
  isFipsSunsetPassed,
} from './recordSemantics'
import type { ComplianceRecord } from './types'

function fipsRecord(overrides: Partial<ComplianceRecord> = {}): ComplianceRecord {
  return {
    id: '4917',
    source: 'NIST',
    date: '2025-01-10',
    link: 'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4917',
    type: 'FIPS 140-3',
    status: 'Active',
    pqcCoverage: false,
    productName: 'Sample Module',
    productCategory: 'Hardware Security Module',
    vendor: 'Sample Vendor',
    sunsetDate: '2026-12-12',
    ...overrides,
  }
}

describe('FIPS 140-3 sunset display guard', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('flags Active FIPS 140-3 records whose sunsetDate is strictly before today', () => {
    const fixedNow = new Date('2026-12-13T12:00:00Z')
    expect(isFipsSunsetPassed(fipsRecord({ sunsetDate: '2026-12-12' }), fixedNow)).toBe(true)
    expect(isFipsSunsetPassed(fipsRecord({ sunsetDate: '2026-12-13' }), fixedNow)).toBe(false)
    expect(isFipsSunsetPassed(fipsRecord({ sunsetDate: '2027-01-01' }), fixedNow)).toBe(false)
    expect(isFipsSunsetPassed(fipsRecord({ sunsetDate: null }), fixedNow)).toBe(false)
  })

  it('does not flag Historical or non-FIPS records', () => {
    const fixedNow = new Date('2026-12-13T12:00:00Z')
    expect(
      isFipsSunsetPassed(fipsRecord({ status: 'Historical', sunsetDate: '2026-01-01' }), fixedNow)
    ).toBe(false)
    expect(
      isFipsSunsetPassed(
        fipsRecord({ type: 'Common Criteria', sunsetDate: '2026-01-01' }),
        fixedNow
      )
    ).toBe(false)
  })

  it('excludes sunset-past-due FIPS records from current scope while keeping them in all scope', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-13T12:00:00Z'))

    const expired = fipsRecord({ id: '4917', sunsetDate: '2026-12-12' })
    const valid = fipsRecord({ id: '5000', sunsetDate: '2027-06-01' })

    expect(isCurrentRecord(expired)).toBe(false)
    expect(isCurrentRecord(valid)).toBe(true)
    expect(applyRecordScope([expired, valid], 'current').map((r) => r.id)).toEqual(['5000'])
    expect(applyRecordScope([expired, valid], 'all').map((r) => r.id)).toEqual(['4917', '5000'])
  })
})
