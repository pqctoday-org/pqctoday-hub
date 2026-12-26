// SPDX-License-Identifier: AGPL-3.0-only
//
// The rows of the Vendor roadmaps list: one per vendor that publishes a roadmap or has an
// analysis, plus the reader's own vendors that have neither. Pure, so the list, its facet counts
// and its tests read the same rows.

import type { ChipWord } from '@/components/grammar'
import { slugify } from '@/components/grammar'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import { enrichmentByVendorId } from '@/data/vendorRoadmapEnrichmentData'
import { vendorMap } from '@/data/migrateData'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { PQC_STATUS_RANK, productPqcStatus, supportWordOfStatus } from './productStatus'
import { productsForVendor } from './workbenchCatalog'

export type SupportWord = ChipWord<'support'>

/** The six support words in the order the facet shows them. */
export const SUPPORT_WORDS: readonly SupportWord[] = [
  'Available',
  'Partial',
  'Planned',
  'PSK only',
  'None',
  'Not determined',
]

/** The URL slug of a support word (`?support=psk-only`). */
export const supportSlug = (w: SupportWord): string => slugify(w)

export const supportFromSlug = (slug: string | null): SupportWord | null =>
  SUPPORT_WORDS.find((w) => supportSlug(w) === slug) ?? null

export interface RoadmapEntry {
  /** The vendor's tag (the single ID). */
  vendorId: string
  vendorName: string
  /** The best support among the vendor's catalogue products; "Not determined" when it has none. */
  support: SupportWord
  productCount: number
  /** The latest date a roadmap row of the vendor was verified, or null. */
  verified: string | null
  /** The vendor has no roadmap row and no analysis: it is listed only because the reader chose its products. */
  empty: boolean
}

/** The best status among a vendor's products (lowest rank), as a support word. */
export function vendorSupportWord(products: readonly SoftwareItem[]): SupportWord {
  let best: ReturnType<typeof productPqcStatus>['status'] | null = null
  for (const p of products) {
    const s = productPqcStatus(p).status
    if (best === null || PQC_STATUS_RANK[s] < PQC_STATUS_RANK[best]) best = s
  }
  return best === null ? 'Not determined' : supportWordOfStatus(best)
}

const latest = (dates: string[]): string | null => dates.filter(Boolean).sort().at(-1) ?? null

function entryFor(vendorId: string, empty: boolean): RoadmapEntry {
  const roadmaps = roadmapByVendorId.get(vendorId) ?? []
  const products = productsForVendor(vendorId)
  const vendor = vendorMap.get(vendorId)
  return {
    vendorId,
    vendorName: roadmaps[0]?.vendorName || vendor?.vendorDisplayName || vendorId,
    support: vendorSupportWord(products),
    productCount: products.length,
    verified: latest(roadmaps.map((r) => r.lastVerifiedDate)),
    empty,
  }
}

const NON_VENDOR_TYPE_RE = /\b(government|standards?\s*body|regulator|regulatory|agency)\b/i

/**
 * True when a roadmap row represents an actual published roadmap rather than a
 * "no public PQC roadmap found" placeholder record.
 */
export function isPublishedRoadmapRow(row: {
  roadmapType?: string
  roadmapTitle?: string
}): boolean {
  const type = String(row.roadmapType ?? '')
    .trim()
    .toLowerCase()
  if (type === 'no_public_roadmap') return false
  if (/^no public pqc roadmap/i.test((row.roadmapTitle ?? '').trim())) return false
  return true
}

/**
 * True when a vendor belongs in the Vendor roadmaps list:
 * - Excludes non-vendor regulators, government agencies, and standards bodies
 *   that ship 0 catalogue products (e.g. ANSSI, NCSC UK, DST India, NICT).
 * - Excludes entries whose only roadmap rows are `no_public_roadmap`
 *   placeholders (e.g. AIMS).
 */
export function isEligibleRoadmapVendor(vendorId: string): boolean {
  const products = productsForVendor(vendorId)
  const vendor = vendorMap.get(vendorId)
  if (products.length === 0 && NON_VENDOR_TYPE_RE.test(vendor?.vendorType ?? '')) {
    return false
  }
  const roadmaps = roadmapByVendorId.get(vendorId) ?? []
  const hasPublished = roadmaps.some(isPublishedRoadmapRow)
  const hasEnrichment = enrichmentByVendorId.has(vendorId)
  if (roadmaps.length > 0 && !hasPublished) return false
  return hasPublished || hasEnrichment
}

/** Vendors with a published roadmap row and/or an analysis, excluding non-vendor regulators and no-public-roadmap placeholders. */
export function roadmapEntries(): RoadmapEntry[] {
  const ids = new Set<string>([...roadmapByVendorId.keys(), ...enrichmentByVendorId.keys()])
  return [...ids]
    .filter(isEligibleRoadmapVendor)
    .map((id) => entryFor(id, false))
    .sort((a, b) => a.vendorName.localeCompare(b.vendorName))
}

/** The reader's own vendors that have no roadmap row and no analysis. */
export function emptyEntriesFor(vendorIds: Iterable<string>): RoadmapEntry[] {
  const covered = new Set<string>(roadmapEntries().map((e) => e.vendorId))
  return [...new Set(vendorIds)]
    .filter((id) => !covered.has(id))
    .map((id) => entryFor(id, true))
    .sort((a, b) => a.vendorName.localeCompare(b.vendorName))
}

/** Row count per support word. */
export function supportCounts(entries: readonly RoadmapEntry[]): Record<SupportWord, number> {
  const out = Object.fromEntries(SUPPORT_WORDS.map((w) => [w, 0])) as Record<SupportWord, number>
  for (const e of entries) out[e.support] += 1
  return out
}
