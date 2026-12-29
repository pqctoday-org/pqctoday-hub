// SPDX-License-Identifier: AGPL-3.0-only
/**
 * GENERATED — do not edit by hand.
 * Source: the latest dated CSV of each tracked data source in src/data/.
 * Regenerate: npm run generate:data-filenames
 *
 * Filenames ONLY. This module exists so `useVersionStore` can fingerprint the
 * data sources without importing ten CSV-inlining loaders into the eager
 * first-paint bundle (that cost ~7.2 MB against a 15 MB `gate:precache` cap).
 * See scripts/generate-data-filenames.ts for the full reasoning.
 */

/** Current dated CSV filename per tracked source; `null` if none resolved. */
export interface GeneratedDataFilenames {
  library: string | null
  timeline: string | null
  migrate: string | null
  threats: string | null
  leaders: string | null
  compliance: string | null
  algorithms: string | null
  authoritativeSources: string | null
  certificationXref: string | null
  hsmCapabilityXref: string | null
  quiz: string | null
}

export const DATA_FILENAMES: GeneratedDataFilenames = {
  library: 'library_12292026_r24.csv',
  timeline: 'timeline_12292026_r7.csv',
  migrate: 'pqc_product_catalog_12292026_r12.csv',
  threats: 'quantum_threats_hsm_industries_12242026.csv',
  leaders: 'leaders_12212026.csv',
  compliance: 'compliance_12292026_r14.csv',
  algorithms: 'algorithms_transitions_12292026_r19.csv',
  authoritativeSources: 'trusted_sources_12292026_r6.csv',
  certificationXref: 'migrate_certification_xref_12282026_r5.csv',
  hsmCapabilityXref: 'migrate_hsm_capability_xref_12262026.csv',
  quiz: 'pqcquiz_12292026_r2.csv',
}
