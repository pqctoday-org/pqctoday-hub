// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { mapComplianceRow, type RawComplianceRow } from './complianceData'

/** Owner, 26 Nov 2026 ("Year, month when stated"): deadline_dates takes YYYY or YYYY-MM. */
const row = (dates: string) =>
  ({
    id: 'T-1',
    label: 'Test framework',
    description: 'd',
    industries: 'Finance & Banking',
    countries: 'US',
    requires_pqc: 'yes',
    deadline: 'see dates',
    deadline_kind: 'phased',
    deadline_dates: dates,
    status: 'active',
  }) as unknown as RawComplianceRow

describe('deadline_dates: year, month when stated', () => {
  it('keeps the month when the source states it, and the year alone otherwise', () => {
    const fw = mapComplianceRow(row('2027-03:plan due;2028:procurement'))
    expect(fw?.deadlineDates).toEqual([
      { year: 2027, month: 3, label: 'plan due' },
      { year: 2028, label: 'procurement' },
    ])
    expect(fw?.deadlineStart).toBe(2027)
    expect(fw?.deadlineEnd).toBe(2028)
  })

  it('orders by year, then month, whatever order the cell is in', () => {
    const fw = mapComplianceRow(row('2027-09:b;2027-03:a;2026:z'))
    expect(fw?.deadlineDates?.map((d) => `${d.year}-${d.month ?? ''}`)).toEqual([
      '2026-',
      '2027-3',
      '2027-9',
    ])
  })

  it('a plain year behaves as before', () => {
    const fw = mapComplianceRow(row('2030:deprecated under nist ir 8547'))
    expect(fw?.deadlineDates).toEqual([{ year: 2030, label: 'deprecated under nist ir 8547' }])
  })
})
