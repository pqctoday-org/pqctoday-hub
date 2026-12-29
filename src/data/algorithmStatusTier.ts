// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Closed status-maturity enum for algorithm rows (WORKSTREAMS.md §WS-A).
 *
 * Replaces free-text status comparison — the old `matchesStatusFilter` /
 * `isDraftCandidate` treated anything not literally `'Candidate'` or
 * `'To Be Checked'` as `'Certified'`, so NIST Additional-Sig Round-2
 * candidates, IETF Internet-Drafts, SP 800-230 drafts, the eliminated LAC
 * scheme, and the two NGCC placeholder rows all silently passed the default
 * "Certified" filter. The tier is a field of each row: the `status_tier` column
 * of the algorithm reference and transitions CSVs. Both loaders
 * (`pqcAlgorithmsData.ts`, `algorithmsData.ts`) read it through
 * `parseStatusTier`, which throws on a blank or unknown value — a future CSV
 * snapshot without a tier fails the local build/test instead of silently
 * reclassifying as "Certified".
 */
export const ALGORITHM_STATUS_TIERS = [
  'final', // published FIPS/SP/RFC/ISO/ETSI standard
  'fips-draft', // NIST FIPS in development, not yet final (FN-DSA/FIPS 206 announced — no public draft published yet; HQC pre-FIPS-number)
  'sp-draft', // NIST Special Publication in draft (e.g. SP 800-230 parameter sets)
  'ietf-draft', // an Internet-Draft, not yet an RFC
  'round2-candidate', // NIST additional signatures candidate, Round 3 since 14 May 2026 (MAYO, UOV, SNOVA, SQIsign, FAEST, ...); id kept for compatibility
  'round4-not-selected', // concluded and not selected (BIKE)
  'eliminated', // publicly broken, withdrawn, or a lost national competition (LAC)
  'regional', // national selection or recommendation (KpqC, BSI, SM2); not always a published standard
  'placeholder', // a program track name with no algorithm selected yet (NGCC)
  // Not part of WS-A's original 9-tier list — added because the raw CSV
  // status 'To Be Checked' / 'Research' means "not yet fact-checked", a
  // data-quality state distinct from any real standards-track tier above.
  // Treating it as e.g. round2-candidate would assert a standards claim
  // the data doesn't actually support.
  'unverified',
  // Added 2026-08-16 (sr25519/Schnorrkel): genuinely outside any standards
  // pipeline, not a draft OF one. Distinct from 'unverified' — the status
  // IS fact-checked (against w3f/schnorrkel's own PUBLIC_KEY_LENGTH/
  // SIGNATURE_LENGTH source constants), it just has no FIPS/IETF/regional
  // track to be a candidate/draft/regional-winner within. Using 'unverified'
  // would render its tooltip's literal "not yet fact-checked against an
  // authoritative source" — false for a row that was.
  'non-standardized',
] as const

export type AlgorithmStatusTier = (typeof ALGORITHM_STATUS_TIERS)[number]

/** Reads a row's `status_tier` cell; fails closed on a blank or unknown value. */
export function parseStatusTier(value: string | undefined, rowLabel: string): AlgorithmStatusTier {
  const tier = (value ?? '').trim()
  if (!(ALGORITHM_STATUS_TIERS as readonly string[]).includes(tier)) {
    throw new Error(
      `[algorithmStatusTier] ${rowLabel}: status_tier ${JSON.stringify(value ?? '')} is not one of ` +
        `${ALGORITHM_STATUS_TIERS.join(', ')}. Set the row's status_tier column.`
    )
  }
  return tier as AlgorithmStatusTier
}

/** Default "Certified" filter whitelist — everything else, including
 *  'placeholder', is excluded from the default view. Drives the green
 *  "success" badge/sort order (AlgorithmComparison, MobileTransitionWizard,
 *  MobileAlgorithmList) and the Playground's Draft-badge suppression
 *  (algorithmPickerStatus.tsx) — keep this strict to genuinely-final tiers,
 *  since widening it would hide the Draft warning on a pre-final algorithm
 *  in the key-generation picker. */
const CERTIFIED_TIERS: ReadonlySet<AlgorithmStatusTier> = new Set(['final', 'regional'])

export function isCertifiedTier(tier: AlgorithmStatusTier): boolean {
  return CERTIFIED_TIERS.has(tier)
}

export interface TierBadge {
  label: string
  tooltip: string
  /** 'pending' = still moving through a standards process; 'inactive' = not on one. */
  tone: 'pending' | 'inactive'
}

/**
 * The badge a non-final tier shows. Uses the same vocabulary as the status
 * filter, so a withdrawn, broken or unverified scheme is never labelled as a
 * draft on its way to becoming a standard. Final and regional tiers return
 * null (they show no warning badge).
 */
export function tierBadge(tier: AlgorithmStatusTier): TierBadge | null {
  switch (tier) {
    case 'final':
    case 'regional':
      return null
    case 'fips-draft':
      return {
        label: 'Selected; standard pending',
        tooltip:
          'Selected for standardization; the standard is not yet published, so sizes and parameters may change.',
        tone: 'pending',
      }
    case 'sp-draft':
    case 'ietf-draft':
      return {
        label: 'Draft',
        tooltip: 'Draft standard: sizes and parameters may change before finalization.',
        tone: 'pending',
      }
    case 'round2-candidate':
      return {
        label: 'Candidate',
        tooltip: 'Active candidate in a selection round: it may change or be dropped.',
        tone: 'pending',
      }
    case 'round4-not-selected':
      return {
        label: 'Not selected',
        tooltip: 'The selection round concluded without selecting this scheme.',
        tone: 'inactive',
      }
    case 'eliminated':
      return {
        label: 'Withdrawn or eliminated',
        tooltip:
          'Withdrawn, broken, or eliminated from its competition; not on a path to a standard.',
        tone: 'inactive',
      }
    case 'placeholder':
      return {
        label: 'Placeholder',
        tooltip: 'A program track with no algorithm selected yet.',
        tone: 'inactive',
      }
    case 'unverified':
      return {
        label: 'Not verified',
        tooltip: 'This status has not yet been checked against an authoritative source.',
        tone: 'inactive',
      }
    case 'non-standardized':
      return {
        label: 'Outside a standards track',
        tooltip: 'Used in practice but not part of a formal standards process.',
        tone: 'inactive',
      }
  }
}

/** Badge classes for a tier badge tone. */
export function tierBadgeClasses(tone: TierBadge['tone']): string {
  return tone === 'pending'
    ? 'bg-status-warning/15 text-status-warning border-status-warning/30'
    : 'bg-muted text-foreground border-border'
}

/** Draft/Candidate badge condition — anything not whitelisted as Certified. */
export function isDraftTier(tier: AlgorithmStatusTier): boolean {
  return !isCertifiedTier(tier)
}

/** Status-filter "Certified" dropdown bucket (Transition Guide / Detailed
 *  Comparison default view) — one tier broader than CERTIFIED_TIERS:
 *  'fips-draft' (HQC, FN-DSA) is already NIST-selected, just pre-publication,
 *  so hiding it from the default view misleads migration planning — see
 *  personaConfig.ts's executive `highlight` list, which already names
 *  FN-DSA-512 as a headline algorithm the old default silently hid.
 *  Deliberately NOT reused for the badge/sort/Playground call sites above:
 *  those must keep showing "Draft" on fips-draft rows even though this
 *  filter now surfaces them by default. */
const STATUS_FILTER_TIERS: ReadonlySet<AlgorithmStatusTier> = new Set([
  'final',
  'regional',
  'fips-draft',
])

export function isStatusFilterTier(tier: AlgorithmStatusTier): boolean {
  return STATUS_FILTER_TIERS.has(tier)
}
