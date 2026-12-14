// SPDX-License-Identifier: AGPL-3.0-only
// One test per persona. Each checks the rows, their order and their limits against what the
// view's own selection gives for the same input.
import { describe, it, expect } from 'vitest'
import { complianceFrameworks, type ComplianceFramework } from '@/data/complianceData'
import type { ApplicabilityResult } from '@/utils/applicabilityEngine'
import type { DerivedResult } from '@/utils/trustPathTraversal'
import {
  ARCHITECT_PER_REGION,
  DEVELOPER_ROWS,
  OPS_PHASE_LANE,
  OPS_TABLE_ROWS,
  PQC_EXPECTATION,
  REGION_ORDER,
  applicableFrameworks,
  applicableInTierOrder,
  forYouViewRows,
  frameworksByPhase,
  frameworksByRegion,
  rankGlobalForYou,
  ruleMakerBodies,
  sortedByConfidence,
} from './forYouSelection'
import { buildRegister } from '../obligations/obligationsModel'

const active = complianceFrameworks.filter((f) => f.status !== 'deprecated')
const TIERS = ['mandatory', 'recognized', 'cross-border', 'advisory'] as const
const results: ApplicabilityResult<ComplianceFramework>[] = active.slice(0, 120).map((item, i) => ({
  item,
  tier: TIERS[i % 4],
  reason: `reason ${i}`,
}))
const derived: DerivedResult[] = [
  {
    standardId: 'DERIVED-X',
    standardLabel: 'Derived X',
    paths: [],
    bestPath: {} as never,
    derivedTier: 'derived',
  },
]
const ids = (rows: { id: string }[]) => rows.map((r) => r.id)

describe('For You rows by persona', () => {
  it.each(['architect', 'developer', 'ops', 'cert-engineer', 'curious'])(
    '%s: derived frameworks are not listed (its view does not show them)',
    (persona) => {
      const rows = forYouViewRows(persona, results, derived)
      expect(rows.some((r) => r.id === 'DERIVED-X')).toBe(false)
      expect(rows.some((r) => r.section === 'reached through a trust path')).toBe(false)
    }
  )

  it('an unlisted persona id is routed to the default panel, so it lists derived frameworks too', () => {
    const rows = forYouViewRows('stale-persona-id', results, derived)
    expect(rows[rows.length - 1].id).toBe('DERIVED-X')
  })

  it.each(['default', 'executive', 'grc', 'researcher'])(
    '%s: derived frameworks are listed (its view shows them) and carry their reason',
    (persona) => {
      const rows = forYouViewRows(persona === 'default' ? null : persona, results, derived)
      const last = rows[rows.length - 1]
      expect(last.id).toBe('DERIVED-X')
      expect(last.reason).toMatch(/trust path/)
    }
  )

  it('default panel: the applicable set in tier order, then the derived frameworks', () => {
    const rows = forYouViewRows(null, results, derived)
    expect(ids(rows.slice(0, -1))).toEqual(applicableInTierOrder(results).map((r) => r.item.id))
    expect(rows[rows.length - 1]).toMatchObject({ id: 'DERIVED-X', tier: 'derived' })
    expect(rows[rows.length - 1].reason).toMatch(/trust path/)
  })

  it('executive: the applicable set in tier order, with derived frameworks', () => {
    const rows = forYouViewRows('executive', results, derived)
    expect(ids(rows.slice(0, -1))).toEqual(applicableInTierOrder(results).map((r) => r.item.id))
    expect(rows[rows.length - 1].id).toBe('DERIVED-X')
  })

  it('grc: sorted by data confidence, least first, frameworks without a score last', () => {
    const rows = forYouViewRows('grc', results, derived)
    expect(ids(rows.slice(0, -1))).toEqual(
      sortedByConfidence(results, 'ascending').map((r) => r.item.id)
    )
    expect(rows[rows.length - 1].id).toBe('DERIVED-X')
    const scores = rows.map((r) => r.confidenceScore ?? Number.MAX_SAFE_INTEGER)
    expect(scores).toEqual([...scores].sort((a, b) => a - b))
  })

  it('researcher: sorted by data confidence, most first, frameworks without a score last', () => {
    const rows = forYouViewRows('researcher', results, derived)
    expect(ids(rows.slice(0, -1))).toEqual(
      sortedByConfidence(results, 'descending').map((r) => r.item.id)
    )
    expect(rows[rows.length - 1].id).toBe('DERIVED-X')
    const scores = rows.map((r) => r.confidenceScore ?? -1)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })

  it('architect: up to the per-region limit, in region order, each framework with its tier', () => {
    const rows = forYouViewRows('architect', results, derived)
    const byRegion = frameworksByRegion(applicableFrameworks(results))
    const expected = REGION_ORDER.filter((r) => byRegion.has(r)).flatMap((region) =>
      (byRegion.get(region) ?? []).slice(0, ARCHITECT_PER_REGION).map((fw) => `${region}|${fw.id}`)
    )
    expect(rows.map((r) => `${r.section}|${r.id}`)).toEqual(expected)
    expect(rows.every((r) => r.tier !== undefined)).toBe(true)
  })

  it('developer: the first twelve applicable frameworks, in tier order', () => {
    const rows = forYouViewRows('developer', results, derived)
    expect(ids(rows)).toEqual(
      applicableFrameworks(results)
        .slice(0, DEVELOPER_ROWS)
        .map((f) => f.id)
    )
  })

  it('ops: deadline lanes of the per-phase limit, in phase order, then the table of its limit', () => {
    const rows = forYouViewRows('ops', results, derived)
    const byPhase = frameworksByPhase(applicableFrameworks(results))
    const lanes = [...byPhase.keys()].length
    const lanesRows = rows.filter((r) => r.section !== 'table')
    const tableRows = rows.filter((r) => r.section === 'table')
    expect(lanesRows.length).toBeGreaterThan(0)
    expect(lanes).toBeGreaterThan(0)
    for (const phase of new Set(lanesRows.map((r) => r.section))) {
      expect(lanesRows.filter((r) => r.section === phase).length).toBe(
        Math.min(OPS_PHASE_LANE, byPhase.get(phase as never)?.length ?? 0)
      )
    }
    expect(ids(tableRows)).toEqual(
      applicableFrameworks(results)
        .slice(0, OPS_TABLE_ROWS)
        .map((f) => f.id)
    )
  })

  it('cert-engineer: only PQC-expecting certification schemes, in the engine order', () => {
    const rows = forYouViewRows('cert-engineer', results, derived)
    const expected = results
      .map((r) => r.item)
      .filter((fw) => fw.bodyType === 'certification_body')
      .filter((fw) => fw.pqcRequirement && fw.pqcRequirement in PQC_EXPECTATION)
      .map((fw) => fw.id)
    expect(ids(rows)).toEqual(expected)
  })

  it('curious: the six enforcement bodies with the most PQC-requiring frameworks, earliest first', () => {
    const rows = forYouViewRows('curious', results, derived)
    const bodies = ruleMakerBodies()
    expect(ids(rows)).toEqual(bodies.map((b) => b.body))
    expect(rows.length).toBeLessThanOrEqual(6)
    const first = rows[0]
    const independentCount = complianceFrameworks.filter(
      (f) => f.requiresPQC && f.enforcementBody?.trim() === first.id
    ).length
    expect(first.reason).toContain(`${independentCount} framework`)
  })
})

describe('rankGlobalForYou', () => {
  it('ranks foundational global PQC standards ahead of historical regional rules when Region is Global', () => {
    const register = buildRegister({ industry: null, country: null })
    // Simulate a role ordering that puts oldest milestones first (e.g. 2016 RBI, 2020 ETSI TS 103 744)
    const oldestFirst = [...register].sort(
      (a, b) =>
        (a.milestones[0]?.year ?? Number.MAX_SAFE_INTEGER) -
        (b.milestones[0]?.year ?? Number.MAX_SAFE_INTEGER)
    )
    const ranked = rankGlobalForYou(oldestFirst)
    const idsList = ranked.map((r) => r.framework.id)

    const idx = (id: string) => idsList.indexOf(id)
    expect(idx('FIPS-203')).toBeGreaterThanOrEqual(0)
    expect(idx('FIPS-204')).toBeGreaterThanOrEqual(0)
    expect(idx('FIPS-205')).toBeGreaterThanOrEqual(0)
    expect(idx('FIPS-140-3')).toBeGreaterThanOrEqual(0)
    expect(idx('NIST-IR-8547')).toBeGreaterThanOrEqual(0)
    expect(idx('CNSA-2')).toBeGreaterThanOrEqual(0)
    expect(idx('BSI-TR-02102')).toBeGreaterThanOrEqual(0)
    expect(idx('ANSSI')).toBeGreaterThanOrEqual(0)

    const rbiIdx = idx('rbi-cyber-security-framework-2016')
    const etsiIdx = idx('ETSI-TS103744')
    if (rbiIdx >= 0) {
      expect(idx('FIPS-203')).toBeLessThan(rbiIdx)
      expect(idx('NIST-IR-8547')).toBeLessThan(rbiIdx)
      expect(idx('CNSA-2')).toBeLessThan(rbiIdx)
      expect(idx('ANSSI')).toBeLessThan(rbiIdx)
    }
    if (etsiIdx >= 0) {
      expect(idx('FIPS-203')).toBeLessThan(etsiIdx)
      expect(idx('FIPS-140-3')).toBeLessThan(etsiIdx)
      expect(idx('BSI-TR-02102')).toBeLessThan(etsiIdx)
    }
  })
})
