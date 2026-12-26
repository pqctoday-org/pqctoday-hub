// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Trust-spine registry consistency guard.
 *
 * The tiered registry (trusted_sources_*.csv) is the single source of truth
 * for trust and per-view source provenance. These tests read the LATEST dated
 * snapshot directly from disk so drift fails loudly.
 */
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import Papa from 'papaparse'

const DATA_DIR = path.join(process.cwd(), 'src', 'data')

const CANONICAL_SOURCE_TYPES = new Set([
  'Government',
  'Standards_Body',
  'Industry_Workgroup',
  'Academic',
  'Industry_Analyst',
  'Vendor',
  'Open_Source_Project',
])

const KNOWN_TIERS = new Set(['1_Authoritative', '2_Core', '3_Supporting', '4_Contextual'])

// Draft source rows deliberately stub source_type/trust_tier as
// "PENDING — needs human ... assignment" rather than guessing — trust-tier
// assignment is a required human decision. Exclude that temporary placeholder
// here rather than adding it to the canonical sets.
const PENDING_PLACEHOLDER_RE = /^PENDING — needs human/

/** Resolve the latest dated CSV (MMDDYYYY, optional _rN) for a prefix. */
function latestCsvPath(prefix: string): string {
  const re = new RegExp(`^${prefix}_(\\d{2})(\\d{2})(\\d{4})(?:_r(\\d+))?\\.csv$`)
  const candidates = fs
    .readdirSync(DATA_DIR)
    .map((f) => {
      const m = f.match(re)
      if (!m) return null
      const [, mm, dd, yyyy, rev] = m
      return { f, date: Number(yyyy + mm + dd), rev: rev ? Number(rev) : 0 }
    })
    .filter((c): c is { f: string; date: number; rev: number } => c !== null)
    .sort((a, b) => b.date - a.date || b.rev - a.rev)
  if (candidates.length === 0) throw new Error(`No ${prefix}_*.csv found in ${DATA_DIR}`)
  return path.join(DATA_DIR, candidates[0].f)
}

function parseCsv(csvPath: string): Record<string, string>[] {
  const raw = fs.readFileSync(csvPath, 'utf-8')
  const parsed = Papa.parse<Record<string, string>>(raw, {
    header: true,
    skipEmptyLines: true,
  })
  expect(parsed.errors.filter((e) => e.code !== 'TooFewFields')).toEqual([])
  return parsed.data
}

const trustedRows = parseCsv(latestCsvPath('trusted_sources'))

describe('tiered registry (trusted_sources) completeness', () => {
  it('has zero rows missing source_name, source_type, or trust_tier', () => {
    const incomplete = trustedRows
      .filter((r) => !r.source_name?.trim() || !r.source_type?.trim() || !r.trust_tier?.trim())
      .map((r) => r.source_id)
    expect(incomplete, `Skeleton/incomplete registry rows: ${JSON.stringify(incomplete)}`).toEqual(
      []
    )
  })

  it('uses only the canonical source_type vocabulary (or the documented PENDING placeholder)', () => {
    const offenders = [
      ...new Set(
        trustedRows
          .map((r) => r.source_type?.trim() ?? '')
          .filter((t) => !CANONICAL_SOURCE_TYPES.has(t) && !PENDING_PLACEHOLDER_RE.test(t))
      ),
    ]
    expect(
      offenders,
      `Non-canonical source_type value(s): ${JSON.stringify(offenders)} — ` +
        `allowed: ${[...CANONICAL_SOURCE_TYPES].join(' | ')}`
    ).toEqual([])
  })

  it('uses only the four known trust tiers (or the documented PENDING placeholder)', () => {
    const offenders = [
      ...new Set(
        trustedRows
          .map((r) => r.trust_tier?.trim() ?? '')
          .filter((t) => !KNOWN_TIERS.has(t) && !PENDING_PLACEHOLDER_RE.test(t))
      ),
    ]
    expect(offenders, `Unknown trust_tier value(s): ${JSON.stringify(offenders)}`).toEqual([])
  })

  it('has unique source_id values', () => {
    const ids = trustedRows.map((r) => r.source_id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
