// SPDX-License-Identifier: AGPL-3.0-only
//
// Optional per-module enrichments used by the persona-path view to surface:
//   - P2-1: "Try in /playground" affordance for ops persona, when a module
//           has an obvious hands-on counterpart in the Playground workshop
//           registry (src/components/Playground/workshopRegistry.tsx).
//   - P2-3: "Browse by algorithm / standard" secondary axis for researcher,
//           derived from a curated taxonomy that maps each Learn module to
//           the PQC algorithms it covers and the standards / RFCs / drafts
//           it references.
//
// Both maps are intentionally PARTIAL — they only cover modules where the
// mapping is unambiguous from the module's curriculum. Unknown modules return
// undefined / [] and the UI degrades to the same affordances as before.

import type { PersonaId } from '@/data/learningPersonas'
import { TOOL_BY_MODULE_ID } from '@/data/moduleToolLinks'
import { MANIFESTS } from './manifest/registry'
import { buildPlaygroundTools, buildTaxonomy } from './manifest/derive'

/**
 * Learn-module → Playground-tool mapping. The string value is a Playground
 * tool `id` (validated against workshopRegistry at runtime is overkill —
 * mismatches degrade to a dead link, not a crash).
 */
export const MODULE_PLAYGROUND_TOOL: Readonly<Record<string, string>> =
  buildPlaygroundTools(MANIFESTS)

/**
 * Returns the matching Playground tool id (curated `playground_tool` first,
 * falling back to the reverse `tools_*.csv` → module derivation), or undefined
 * when neither mapping exists.
 */
export function getPlaygroundToolForModule(moduleId: string): string | undefined {
  // eslint-disable-next-line security/detect-object-injection
  return MODULE_PLAYGROUND_TOOL[moduleId] ?? TOOL_BY_MODULE_ID.get(moduleId)
}

/**
 * Returns true when the active persona should see the "Try in /playground"
 * affordance for this module. Plan says ops persona only.
 */
export function shouldShowPlaygroundLink(
  personaId: PersonaId | null | undefined,
  moduleId: string
): boolean {
  if (personaId !== 'ops') return false
  return getPlaygroundToolForModule(moduleId) !== undefined
}

// ---------------------------------------------------------------------------
// P2-3: researcher taxonomy
// ---------------------------------------------------------------------------

/**
 * Algorithm tokens used by the researcher 2nd-axis filter. Kept short and
 * standardised so the chip row stays compact. ML-KEM / ML-DSA / SLH-DSA are
 * the three FIPS-finalised PQC primitives; the rest are protocol-relevant
 * classical algorithms or NIST 4th-round / draft candidates.
 */
export const ALGORITHM_TAXONOMY = [
  'ML-KEM',
  'ML-DSA',
  'SLH-DSA',
  'Falcon',
  'LMS/XMSS',
  'HQC',
  'RSA',
  'ECDSA',
  'ECDH',
  'X25519',
] as const

export type AlgorithmTaxon = (typeof ALGORITHM_TAXONOMY)[number]

/**
 * Standard / specification tokens. Short labels keep the chip row readable.
 * The values mirror the canonical doc-ID shapes used elsewhere
 * (`FIPS 203`, `RFC 9421`, `IETF draft-ietf-...`).
 */
export const STANDARD_TAXONOMY = [
  'FIPS 202',
  'FIPS 203',
  'FIPS 204',
  'FIPS 205',
  'NIST SP 800-208',
  // RFC 9846 (July 2026) obsoleted RFC 8446; no manifest names 8446 any more.
  'RFC 9846',
  'RFC 9421',
  'RFC 9180',
  'RFC 9442',
  'RFC 9794',
  'RFC 4034',
  'RFC 9364',
  'draft-westerbaan-dnssec-mldsa',
  'X.509',
  'PKCS#11',
  'JOSE',
  // Wave B (2026-09-18): 20 tokens added when taxonomy was derived for the 43
  // manifests that had none. Each is declared by ≥3 modules' content.ts, so
  // it is a real browse facet, not a one-off. Order: NIST guidance, mandates,
  // then protocol RFCs.
  'NIST IR 8547',
  'FIPS 140-3',
  'FIPS 186-5',
  'NIST SP 800-227',
  'NIST SP 800-57',
  'NIST SP 800-131A',
  'NIST SP 800-90B',
  'NIST SP 800-53',
  'NIST SP 800-161r1',
  'NIST CSWP 39',
  'NSA CNSA 2.0',
  'NSM-10',
  'EO 14306',
  'OMB M-23-02',
  'OMB M-26-15',
  'ETSI TS 103 744',
  'CycloneDX CBOM',
  'RFC 9370',
  // RFC 10024 (August 2026): hybrid key agreement for TLS 1.3; Digital Assets cites it for the TLS 1.3 hybrid key exchange.
  'RFC 10024',
  'RFC 10073',
  'RFC 8555',
  'RFC 3161',
  'RFC 9580',
  'RFC 9980',
] as const

export type StandardTaxon = (typeof STANDARD_TAXONOMY)[number]

interface ModuleTaxonomyEntry {
  algorithms?: AlgorithmTaxon[]
  standards?: StandardTaxon[]
}

/**
 * Curated taxonomy for the researcher 2nd-axis filter. PARTIAL on purpose:
 * only modules with unambiguous algorithm / standard coverage are tagged.
 */
export const MODULE_TAXONOMY: Readonly<Record<string, ModuleTaxonomyEntry>> = buildTaxonomy(
  MANIFESTS
) as Readonly<Record<string, ModuleTaxonomyEntry>>

export function getModuleAlgorithms(moduleId: string): readonly AlgorithmTaxon[] {
  // eslint-disable-next-line security/detect-object-injection
  return MODULE_TAXONOMY[moduleId]?.algorithms ?? []
}

export function getModuleStandards(moduleId: string): readonly StandardTaxon[] {
  // eslint-disable-next-line security/detect-object-injection
  return MODULE_TAXONOMY[moduleId]?.standards ?? []
}

/**
 * Returns the subset of module IDs whose taxonomy includes the given algorithm.
 * O(taxonomy-size) — kept linear since taxonomy is < 50 entries.
 */
export function modulesByAlgorithm(algorithm: AlgorithmTaxon): string[] {
  const ids: string[] = []
  for (const [moduleId, entry] of Object.entries(MODULE_TAXONOMY)) {
    if (entry.algorithms?.includes(algorithm)) ids.push(moduleId)
  }
  return ids
}

export function modulesByStandard(standard: StandardTaxon): string[] {
  const ids: string[] = []
  for (const [moduleId, entry] of Object.entries(MODULE_TAXONOMY)) {
    if (entry.standards?.includes(standard)) ids.push(moduleId)
  }
  return ids
}
