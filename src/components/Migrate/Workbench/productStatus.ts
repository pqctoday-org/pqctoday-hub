// SPDX-License-Identifier: AGPL-3.0-only
//
// Normalize a catalog product's PQC + FIPS status into badge-ready shapes for
// the workbench product rows. Reads the clean `pqcStatusCanonical` field
// (available | partial | psk | roadmap | none) rather than parsing the
// free-text `pqcSupport`.

import type { SoftwareItem } from '@/types/MigrateTypes'
import { fips1403Stage } from '@/data/kpiCatalog'
import type { ChipWord } from '@/components/grammar'

export type ProductPqcStatus = 'ga' | 'partial' | 'psk' | 'roadmap' | 'none' | 'unknown'

export interface ProductStatusBadge {
  status: ProductPqcStatus
  label: string
  tone: 'success' | 'info' | 'warning' | 'muted'
}

const PQC_BADGE: Record<ProductPqcStatus, ProductStatusBadge> = {
  ga: { status: 'ga', label: 'Available', tone: 'success' },
  partial: { status: 'partial', label: 'Partial', tone: 'info' },
  // Only quantum protection is a pre-shared key mixed into the key exchange:
  // not post-quantum algorithm support, so it is neither Partial nor ready.
  psk: { status: 'psk', label: 'PSK', tone: 'info' },
  // Stored as `roadmap`; shown as Planned (owner, 26 Nov 2026: "Roadmap shown as Planned on screen only").
  roadmap: { status: 'roadmap', label: 'Planned', tone: 'warning' },
  none: { status: 'none', label: 'No PQC', tone: 'muted' },
  // ADDED 2026-07-16 (migrate-process remediation Phase 5, U2): the fallback
  // below used to badge ANY row with no canonical status and a non-"Yes"
  // pqcSupport as "No PQC" — including rows whose pqcSupport was blank or
  // literally "Unknown". An enrichment gap (no assessment yet) rendered
  // identically to a confirmed negative finding, which is a false claim in
  // the "No PQC" direction, not an honest gap.
  unknown: { status: 'unknown', label: 'Unknown', tone: 'muted' },
}

/** Rank for sorting: available first, then Partial, PSK, Roadmap, None, Unknown. */
export const PQC_STATUS_RANK: Record<ProductPqcStatus, number> = {
  ga: 0,
  partial: 1,
  psk: 2,
  roadmap: 3,
  none: 4,
  unknown: 5,
}

/** The support chip's word (grammar family 10) for each status. Roadmap is shown as Planned. */
const SUPPORT_WORD: Record<ProductPqcStatus, ChipWord<'support'>> = {
  ga: 'Available',
  partial: 'Partial',
  psk: 'PSK only',
  roadmap: 'Planned',
  none: 'None',
  unknown: 'Not determined',
}

/** The word of the support chip for a product, read from its canonical status (never from free text alone). */
export function productSupportWord(item: SoftwareItem): ChipWord<'support'> {
  return SUPPORT_WORD[productPqcStatus(item).status]
}

/** The support word of a status already computed. */
export const supportWordOfStatus = (status: ProductPqcStatus): ChipWord<'support'> =>
  SUPPORT_WORD[status]

export function productPqcStatus(item: SoftwareItem): ProductStatusBadge {
  switch ((item.pqcStatusCanonical || '').toLowerCase()) {
    case 'available':
      return PQC_BADGE.ga
    case 'partial':
      return PQC_BADGE.partial
    case 'psk':
      return PQC_BADGE.psk
    case 'roadmap':
    case 'planned':
      // 'planned' is the older canonical spelling of roadmap; the catalogue
      // loader and the "Planned / roadmap" filter already treat it so.
      return PQC_BADGE.roadmap
    case 'none':
      return PQC_BADGE.none
    default: {
      // fall back to the coarse free-text field if canonical is missing —
      // only a field that actually SAYS "no" earns the "No PQC" badge; a
      // blank, "Unknown", or "Pending Verification" value is an honest gap.
      const support = (item.pqcSupport || '').toLowerCase().trim()
      if (support.startsWith('yes')) return PQC_BADGE.ga
      if (support.startsWith('psk')) return PQC_BADGE.psk
      if (support.startsWith('no')) return PQC_BADGE.none
      return PQC_BADGE.unknown
    }
  }
}

export interface FipsBadge {
  label: string
  tone: 'success' | 'warning' | 'info'
}

/**
 * FIPS 140-3 stage badge, or null when no FIPS 140-3 record backs one. Reads
 * the source-backed stage (`fips1403Stage`), not the free-text field alone —
 * which used to turn "Yes (FIPS 140-2)", "Yes (FedRAMP)" and CAVP-only rows
 * into a green FIPS 140-3 badge (fixed 2026-09-29).
 */
export function productFipsBadge(item: SoftwareItem): FipsBadge | null {
  switch (fips1403Stage(item)) {
    case 'certified':
      return { label: 'FIPS 140-3', tone: 'success' }
    case 'in_process':
      return { label: 'FIPS 140-3 in process', tone: 'warning' }
    case 'cavp':
      return { label: 'CAVP only', tone: 'info' }
    default:
      return null
  }
}

export interface VerificationBadge {
  label: string
  /** The Evidence word (grammar family 8) the product's verification status is shown as. A product's
   *  PQC support is never folded into it: that is the support chip beside it. */
  word: ChipWord<'evidence'>
  tone: 'success' | 'info' | 'warning' | 'muted'
  /** Tooltip text — the actual last_verified_date. ADDED 2026-07-16
   *  (migrate-process remediation Phase 5, U1): a collapsed ProductRow used
   *  to show this badge with no date at all, so a row verified 4 months ago
   *  read identically to one verified yesterday. */
  title: string
}

/** Rows verified longer ago than this read as stale (amber), not a
 *  confident-looking green "Verified". Matches the remediation plan's
 *  90-day threshold. */
const STALE_DAYS = 90

function daysSince(dateStr: string): number | null {
  if (!dateStr) return null
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return null
  return Math.floor((Date.now() - parsed.getTime()) / 86_400_000)
}

/**
 * Badge for the already-computed `verificationStatus` field (derived from proof
 * evidence at load time, see `deriveVerificationStatus` in migrateData.ts) — makes
 * the proof-gate discipline visible on the product card/detail, not just enforced
 * silently behind the scenes.
 */
export function productVerificationBadge(item: SoftwareItem): VerificationBadge {
  const days = daysSince(item.lastVerifiedDate)
  // lastVerifiedDate is stamped by the evidence FETCH step, not by a claim
  // decision — so the tooltip says what it measures.
  const title = item.lastVerifiedDate
    ? `Evidence fetched ${item.lastVerifiedDate}${days !== null ? ` (${days} day${days === 1 ? '' : 's'} ago)` : ''}`
    : 'Evidence never fetched'
  const stale = days !== null && days > STALE_DAYS

  switch ((item.verificationStatus || '').toLowerCase()) {
    case 'verified':
      // "Verified" means the evidence was reviewed. When that review left the
      // PQC status unknown, a plain green "Verified" reads as "PQC verified",
      // so say what the review established instead. Keyed on the canonical
      // status only: rows with a known status keep their badge.
      if ((item.pqcStatusCanonical || '').trim().toLowerCase() === 'unknown') {
        return {
          label: 'Evidence reviewed: PQC unknown',
          word: 'Reviewed',
          tone: stale ? 'warning' : 'info',
          title: `The cited evidence was reviewed and does not establish whether this product supports PQC. ${title}`,
        }
      }
      return { label: 'Verified', word: 'Verified', tone: stale ? 'warning' : 'success', title }
    case 'verified (no pqc)':
      return {
        label: 'Verified (No PQC)',
        word: 'Verified',
        tone: stale ? 'warning' : 'success',
        title,
      }
    case 'needs review':
      return {
        label: 'Needs Review',
        word: 'Reviewed',
        tone: 'warning',
        title: `A claim on this product was contradicted by its evidence and is under review. ${title}`,
      }
    case 'partially verified':
      return { label: 'Partially Verified', word: 'Recorded', tone: 'info', title }
    case 'pending verification':
      return { label: 'Pending Verification', word: 'Planned', tone: 'warning', title }
    default:
      return { label: 'Needs Verification', word: 'Unknown', tone: 'muted', title }
  }
}
