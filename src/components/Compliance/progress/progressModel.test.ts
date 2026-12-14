// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  buildProgress,
  formatProgressAside,
  groupProgress,
  nextMilestone,
  summarizeProgressScope,
} from './progressModel'
import {
  buildObligations,
  buildRegister,
  type ObligationRow,
} from '../obligations/obligationsModel'
import type { ComplianceFramework } from '@/data/complianceData'

const EU_FINANCE = { country: 'France', industry: 'Finance & Insurance', region: 'eu' as const }
const ROWS = buildObligations(EU_FINANCE)

describe('buildProgress', () => {
  it('emits one entry per stated milestone', () => {
    const eidas = ROWS.filter((r) => r.framework.id === 'EIDAS')
    const entries = buildProgress(eidas, 2026)
    expect(entries.length).toBe(eidas[0].milestones.length)
    expect(entries.every((e) => e.year !== undefined)).toBe(true)
  })

  it('keeps undated obligations instead of dropping them', () => {
    // GDPR, ENISA and ETSI record no structured date. Only 62 of 197
    // catalogue rows carry dates at all — a purely dated view would silently
    // omit the majority and read as an omission rather than a fact.
    const entries = buildProgress(ROWS, 2026)
    const ongoing = entries.filter((e) => e.bucket === 'ongoing')
    expect(ongoing.length).toBeGreaterThan(0)
    expect(ongoing.map((e) => e.framework.id)).toContain('GDPR')
    expect(ongoing.every((e) => e.year === undefined)).toBe(true)
  })

  it('buckets strictly by year against the injected current year', () => {
    const entries = buildProgress(ROWS, 2026)
    for (const e of entries) {
      if (e.year === undefined) continue
      if (e.year < 2026) expect(e.bucket).toBe('passed')
      else if (e.year === 2026) expect(e.bucket).toBe('thisYear')
      else expect(e.bucket).toBe('ahead')
    }
  })

  it('never invents a date for a row whose data carries none', () => {
    const gdpr = ROWS.filter((r) => r.framework.id === 'GDPR')
    expect(buildProgress(gdpr, 2026)).toEqual([{ framework: gdpr[0].framework, bucket: 'ongoing' }])
  })
})

describe('groupProgress', () => {
  it('orders groups passed → this year → ahead → ongoing, dropping empties', () => {
    const groups = groupProgress(buildProgress(ROWS, 2026))
    const order = groups.map((g) => g.bucket)
    expect(order).toEqual(
      [...order].sort((a, b) => {
        const rank = { passed: 0, thisYear: 1, ahead: 2, ongoing: 3 }
        return rank[a] - rank[b]
      })
    )
    expect(groups.every((g) => g.entries.length > 0)).toBe(true)
  })

  it('runs passed dates most-recent-first and future dates earliest-first', () => {
    const groups = groupProgress(buildProgress(ROWS, 2026))
    const passed = groups.find((g) => g.bucket === 'passed')
    if (passed && passed.entries.length > 1) {
      const years = passed.entries.map((e) => e.year as number)
      expect(years).toEqual([...years].sort((a, b) => b - a))
    }
    const ahead = groups.find((g) => g.bucket === 'ahead')
    if (ahead && ahead.entries.length > 1) {
      const years = ahead.entries.map((e) => e.year as number)
      expect(years).toEqual([...years].sort((a, b) => a - b))
    }
  })

  it('never labels a group "overdue"', () => {
    // A past date is a fact; "overdue" is a claim about the reader that this
    // page has no basis for. If this assertion is ever relaxed, the copy has
    // started asserting something the data cannot support.
    const groups = groupProgress(buildProgress(ROWS, 2026))
    for (const g of groups) {
      expect(`${g.title} ${g.note}`.toLowerCase()).not.toContain('overdue')
    }
  })
})

describe('nextMilestone', () => {
  it('returns the earliest date at or after the current year', () => {
    const entries = buildProgress(ROWS, 2026)
    const next = nextMilestone(entries, 2026)
    expect(next?.year).toBeGreaterThanOrEqual(2026)
    const earlierUpcoming = entries.filter(
      (e) => e.year !== undefined && e.year >= 2026 && e.year < (next?.year as number)
    )
    expect(earlierUpcoming).toHaveLength(0)
  })

  it('returns null when nothing is dated', () => {
    const gdpr = ROWS.filter((r) => r.framework.id === 'GDPR')
    expect(nextMilestone(buildProgress(gdpr, 2026), 2026)).toBeNull()
  })
})

describe('sources with no structured date', () => {
  const undated = (
    bindingStatus: ComplianceFramework['bindingStatus'],
    id: string
  ): ObligationRow =>
    ({
      framework: { id, label: id, deadline: 'Ongoing', bindingStatus } as ComplianceFramework,
      milestones: [],
    }) as unknown as ObligationRow

  it('says no structured date is recorded, not that the source binds continuously', () => {
    const group = groupProgress(buildProgress([undated('recommendation', 'ADVICE')], 2026))[0]
    expect(group.bucket).toBe('ongoing')
    const copy = `${group.title} ${group.note}`
    expect(copy).toMatch(/No structured date/)
    expect(group.title).not.toMatch(/ongoing/i)
    // The only mention of binding continuously is the denial of it.
    expect(copy).toMatch(/does not mean a source binds continuously/)
    expect(copy.replace(/does not mean a source binds continuously/, '')).not.toMatch(
      /bind(s)? continuously/
    )
  })

  it('keeps each source its own binding status whether or not it has a date', () => {
    const rows = [
      undated('recommendation', 'ADVICE'),
      undated('binding', 'LAW'),
      undated(undefined, 'UNREVIEWED'),
    ]
    const status = Object.fromEntries(
      buildProgress(rows, 2026).map((e) => [e.framework.id, e.framework.bindingStatus])
    )
    expect(status).toEqual({ ADVICE: 'recommendation', LAW: 'binding', UNREVIEWED: undefined })
  })
})

describe('summarizeProgressScope & formatProgressAside', () => {
  it('reconciles multi-phase overlap so date buckets account for every active entry', () => {
    const allRows = buildRegister({ industry: null, country: null })
    const entries = buildProgress(allRows, 2026)
    const summary = summarizeProgressScope(entries)
    expect(summary.uniqueFrameworks).toBe(allRows.length)
    expect(summary.passed + summary.ahead + summary.undated).toBe(
      summary.uniqueFrameworks + summary.multiPhaseOverlap
    )
    if (summary.multiPhaseOverlap > 0) {
      expect(formatProgressAside(summary)).toContain(
        `(${summary.multiPhaseOverlap} with both passed and ahead dates)`
      )
    }
  })

  it('omits the overlap note when no framework spans both passed and ahead dates', () => {
    expect(
      formatProgressAside({
        uniqueFrameworks: 10,
        passed: 3,
        ahead: 4,
        undated: 3,
        multiPhaseOverlap: 0,
      })
    ).toBe('10 active entries')
  })
})
