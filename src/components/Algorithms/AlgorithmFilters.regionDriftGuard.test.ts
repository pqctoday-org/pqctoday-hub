// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import Papa from 'papaparse'
import {
  REGION_ALIASES,
  REGION_ITEMS,
  filterValueLabel,
  shownRegion,
} from './algorithmFilterOptions'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data')

/** Finds the CSV in src/data the loaders would actually pick — same
 *  (date desc, revision desc) precedence as `loadLatestCSV`/`loadLatestCSVAsync`
 *  in csvUtils.ts — so this test tracks whichever snapshot is actually wired
 *  even when an older un-archived snapshot is still present alongside it.
 *  Mirrors the helper in algorithmStatusTier.driftguard.test.ts. */
function findWiredCsv(pattern: RegExp): string {
  const matches = readdirSync(dataDir)
    .filter((f) => pattern.test(f))
    .map((f) => {
      const m = f.match(/_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/)
      const date = m ? new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2])) : new Date(0)
      const revision = m?.[4] ? parseInt(m[4], 10) : 0
      return { file: f, date, revision }
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime() || b.revision - a.revision)
  expect(
    matches.length,
    `expected at least one CSV matching ${pattern} in src/data`
  ).toBeGreaterThan(0)
  return join(dataDir, matches[0].file)
}

function parseRows(path: string): Record<string, string>[] {
  const content = readFileSync(path, 'utf-8')
  const { data } = Papa.parse<Record<string, string>>(content.trim(), {
    header: true,
    skipEmptyLines: true,
  })
  return data
}

// The region filter is shared by the Transition Guide and the Detailed Comparison, which read two
// files with two region vocabularies. This guard fails when an offered region matches no row in
// either file, or when a file brings a region value the filter does not offer.
describe('AlgorithmFilters REGION_ITEMS — drift guard', () => {
  const referenceRows = parseRows(
    findWiredCsv(/^pqc_complete_algorithm_reference_\d{8}(?:_r\d+)?\.csv$/)
  )
  const transitionRows = parseRows(findWiredCsv(/^algorithms_transitions_\d{8}(?:_r\d+)?\.csv$/))

  const referenceRegions = new Set(
    referenceRows.map((r) => (r.region || '').trim()).filter(Boolean)
  )
  const transitionRegions = new Set(
    transitionRows.map((r) => (r.Region || '').trim()).filter(Boolean)
  )

  const dataRegions = [...new Set([...referenceRegions, ...transitionRegions])].sort()

  it('every offered region matches at least one row of either file', () => {
    const shown = new Set(dataRegions.map(shownRegion))
    const offenders = REGION_ITEMS.filter((item) => item.id !== 'All' && !shown.has(item.id))
    expect(offenders.map((o) => o.id)).toEqual([])
  })

  it('every distinct region value in the data maps to exactly one offered region and label', () => {
    expect(dataRegions.length).toBeGreaterThan(0)
    for (const region of dataRegions) {
      const items = REGION_ITEMS.filter((item) => item.id === shownRegion(region))
      expect(items, region).toHaveLength(1)
      expect(filterValueLabel('region', region)).toBe(items[0].label)
    }
  })

  it('offers each country once', () => {
    const country = (label: string) => /\(([^)]+)\)/.exec(label)?.[1] ?? label
    const national = REGION_ITEMS.map((i) => country(i.label))
    for (const name of ['South Korea', 'China'])
      expect(national.filter((n) => n.includes(name))).toEqual([name])
  })

  it('an alias never points at another alias and is never offered itself', () => {
    for (const [from, to] of REGION_ALIASES) {
      expect(shownRegion(to)).toBe(to)
      expect(REGION_ITEMS.some((i) => i.id === from)).toBe(false)
    }
  })
})
