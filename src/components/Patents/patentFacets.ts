// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Explore facet groups of the Patents page (owner decision 59): every filter the page has, as a
 * group of values with counts for the left column. Each group is one URL key of `filterPatents`; its
 * counts are taken over every OTHER filter, so a value's number is the number of patents its press
 * leaves. Pure: no JSX, so the phone's Filters sheet can use the same table.
 */
import type { PatentItem } from '@/types/PatentTypes'
import { AGILITY_LABELS } from '@/data/patentAgilityLabels'
import {
  filingJurisdictionLabel,
  filterPatents,
  NIST_STATUS_LABELS,
  pqcCountingLabel,
  pqcCountingName,
  PUBLICATION_KIND_LABELS,
  QUANTUM_SAFE_BASIS_LABELS,
  tagKey,
} from '@/data/patentFilters'

export interface PatentFacetDef {
  /** The URL key `filterPatents` reads. */
  param: string
  title: string
  /** The values a patent has in this group (one for a single-value field, several for a list). */
  values: (p: PatentItem) => string[]
  /** A value's words ("hybrid" is "Hybrid"); the URL carries the raw value. */
  label?: (raw: string) => string
  /** Groups past the first four sit behind the column's closed groups (live's "More filters"). */
  more?: boolean
  /** Order of the values: by count (default) or as the table lists them. */
  order?: string[]
}

const unscore = (l: string) => l.replace(/_/g, ' ')
const RELEVANCE_LABELS: Record<string, string> = {
  core_invention: 'Core invention',
  dependent_claim_only: 'Dependent claim',
  background_only: 'Background only',
  none: 'None',
}

const single = (v: string | undefined) => (v ? [v] : [])

export const PATENT_FACETS: PatentFacetDef[] = [
  { param: 'region', title: 'Filing office', values: (p) => [filingJurisdictionLabel(p)] },
  {
    param: 'agility',
    title: 'Crypto agility',
    values: (p) => single(p.cryptoAgilityMode),
    label: (r) => (AGILITY_LABELS as Record<string, string>)[r] ?? r,
    order: ['classical_only', 'hybrid', 'pqc_only', 'negotiated', 'unclear'],
  },
  {
    param: 'impact',
    title: 'Impact',
    values: (p) => single(p.impactLevel),
    order: ['High', 'Medium', 'Low'],
  },
  { param: 'domain', title: 'Application domain', values: (p) => p.applicationDomain },
  { param: 'assignee', title: 'Assignee', values: (p) => single(p.assignee), more: true },
  {
    param: 'quantumRelevance',
    title: 'Quantum relevance',
    values: (p) => single(p.quantumRelevance),
    label: (r) => RELEVANCE_LABELS[r] ?? r,
    more: true,
    order: ['core_invention', 'dependent_claim_only', 'background_only', 'none'],
  },
  {
    param: 'pqc',
    title: 'PQC algorithm',
    values: (p) => Array.from(new Set(p.pqcAlgorithms.map(pqcCountingName))),
    label: pqcCountingLabel,
    more: true,
  },
  {
    param: 'classicalAlgorithm',
    title: 'Classical algorithm',
    values: (p) => p.classicalAlgorithms,
    more: true,
  },
  { param: 'protocol', title: 'Protocol', values: (p) => p.protocols, more: true },
  {
    param: 'hardwareComponent',
    title: 'Hardware',
    values: (p) => p.hardwareComponents,
    label: unscore,
    more: true,
  },
  {
    param: 'quantumTech',
    title: 'Quantum hardware',
    values: (p) => p.quantumTechnology.filter((t) => t && t !== 'none'),
    more: true,
  },
  {
    param: 'nistStatus',
    title: 'NIST status',
    values: (p) => Array.from(new Set(p.nistRoundStatus.map((n) => n.status))),
    label: (r) => NIST_STATUS_LABELS[r] ?? r,
    more: true,
  },
  {
    param: 'publication',
    title: 'Publication',
    values: (p) => single(p.publicationKind),
    label: (r) => PUBLICATION_KIND_LABELS[r] ?? r,
    more: true,
  },
  {
    param: 'quantumSafeBasis',
    title: 'Quantum-safe basis',
    values: (p) => single(p.quantumSafeBasis),
    label: (r) => QUANTUM_SAFE_BASIS_LABELS[r] ?? r,
    more: true,
  },
  { param: 'threatModel', title: 'Threat model', values: (p) => p.threatModel, more: true },
  {
    param: 'standard',
    title: 'Standard referenced',
    values: (p) => p.standardsReferenced,
    more: true,
  },
  {
    param: 'migrationStrategy',
    title: 'Migration strategy',
    values: (p) => single(p.migrationStrategy),
    label: unscore,
    more: true,
  },
]

const TAG_PARAMS = new Set([
  'protocol',
  'classicalAlgorithm',
  'hardwareComponent',
  'threatModel',
  'standard',
])

/** The values of one group over the patents every other filter leaves, with their counts. */
export function facetValues(
  patents: PatentItem[],
  params: URLSearchParams,
  def: PatentFacetDef
): { value: string; label: string; count: number }[] {
  const without = new URLSearchParams(params)
  without.delete(def.param)
  // The year chips are a facet of their own; an older ?year= is read as ?filingYear= by the page.
  const pool = filterPatents(patents, without)
  const counts = new Map<string, number>()
  const seenKeys = new Map<string, string>()
  for (const p of pool) {
    for (const raw of def.values(p)) {
      // Spellings of one tag are one value (tagKey), shown as the first spelling met; the filters that
      // compare with `hasTag` do the same.
      const key = TAG_PARAMS.has(def.param) ? tagKey(raw) : raw
      const value = seenKeys.get(key) ?? raw
      seenKeys.set(key, value)
      counts.set(value, (counts.get(value) ?? 0) + 1)
    }
  }
  const labelOf = def.label ?? ((r: string) => r)
  const rows = [...counts.entries()].map(([value, count]) => ({
    value,
    label: labelOf(value),
    count,
  }))
  const order = def.order
  return rows.sort((a, b) =>
    order
      ? order.indexOf(a.value) - order.indexOf(b.value)
      : b.count - a.count || a.label.localeCompare(b.label)
  )
}
