// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Pure adapters mapping the Library CBOM Builder's catalog/SBOM rows onto the
 * shared CycloneDX 1.7 component model (`services/cbom/cycloneDx.ts`), plus the
 * version-aware SBOM→catalog matcher. Split out of the component so the matcher
 * and adapters stay unit-testable (and the component file stays component-only).
 */
import {
  CRYPTO_LIBRARIES,
  type CryptoLibrary,
  type EsvStatus,
  type FipsStatus,
  type RiskColor,
} from '../data/cryptoLibraries'
import { getHsmPqcPosture, type HsmVendorRecord } from '../data/hsmVendors'
import type { FileArtifactRecord } from '../data/fileArtifacts'
import {
  cbomBomRef,
  extractAllAlgorithmsFromText,
  type CbomComponentInput,
  type CbomProperty,
} from '@/services/cbom/cycloneDx'

export interface CbomRow {
  name: string
  version: string
  purl?: string
  matched: boolean
  fipsStatus: FipsStatus
  esvStatus: EsvStatus
  pqcSupport: string
  posture: RiskColor
  notes: string
  /** Catalogue end-of-life date; null = active; undefined = no catalogue record. */
  eolDate?: string | null
}

/** True when the catalogue end-of-life date has passed. */
export function isPastEol(row: Pick<CbomRow, 'matched' | 'eolDate'>, now = new Date()): boolean {
  if (!row.matched || !row.eolDate) return false
  return row.eolDate <= now.toISOString().slice(0, 10)
}

/** Display text for a CBOM row's end-of-life column. */
export function eolLabel(row: Pick<CbomRow, 'matched' | 'eolDate'>, now = new Date()): string {
  if (!row.matched || row.eolDate === undefined) return 'Unknown'
  if (row.eolDate === null) return 'Active'
  return isPastEol(row, now) ? `EoL (${row.eolDate})` : `Supported until ${row.eolDate}`
}

/** SBOM package names that differ from the catalog's display name. */
const LIB_NAME_ALIASES: Record<string, string> = {
  'bcprov-fips': 'bouncy castle fips (java)',
  'bcpkix-fips': 'bouncy castle fips (java)',
  'bc-fips': 'bouncy castle fips (java)',
}

/** The leading numeric portion of a version string ("1.1.1w" → "1.1.1"). */
function numericVersion(v: string): string {
  const m = v.match(/\d+(\.\d+)*/)
  return m ? m[0] : ''
}

/** "1.1.1" → "1.1" (major.minor) for disambiguating same-name catalog entries. */
function majorMinor(v: string): string {
  return v.split('.').slice(0, 2).join('.')
}

/**
 * Match an SBOM component to a catalog library. Unlike a naive first-token
 * `includes()`, this is version-aware: when several catalog entries share a name
 * (e.g. OpenSSL 3.5 vs the EoL 1.1.1), the version disambiguates — so a legacy
 * `openssl@1.1.1w` resolves to the red "crypto-debt" record, not the green 3.5.
 */
export function matchLibrary(name: string, version: string): CryptoLibrary | undefined {
  const n = name.toLowerCase().trim()
  const aliased = LIB_NAME_ALIASES[n] ?? n
  const candidates = CRYPTO_LIBRARIES.filter((l) => {
    const ln = l.name.toLowerCase()
    if (ln === aliased) return true
    const primary = ln.split(/[\s/]+/)[0]
    return (
      primary.length >= 4 &&
      (aliased === primary || aliased.startsWith(primary) || n.includes(primary))
    )
  })
  if (candidates.length <= 1) return candidates[0]
  // Several release lines share the name: a version on none of them has no record.
  const cv = numericVersion(version)
  return candidates.find((l) => majorMinor(numericVersion(l.latestVersion)) === majorMinor(cv))
}

/** True when the version is one the library's certificate names. */
function isCertifiedVersion(lib: CryptoLibrary, version: string): boolean {
  return Boolean(lib.moduleVersions?.includes(version.trim().replace(/^v/i, '')))
}

/**
 * The FIPS status and note for one SBOM component. A certificate names specific module
 * versions, so another version of the same library does not inherit its status.
 */
export function componentValidation(
  lib: CryptoLibrary,
  version: string
): { fipsStatus: FipsStatus; notes: string } {
  if (!lib.cmvpCertNumber || isCertifiedVersion(lib, version)) {
    return { fipsStatus: lib.fipsStatus, notes: lib.notes }
  }
  return {
    fipsStatus: 'unknown',
    notes: `Version ${version || '(not given)'} is not a module version on the certificate listed for this library, so its FIPS status is not established. ${lib.notes}`,
  }
}

// ── Adapters: each catalog shape → a neutral CBOM component input ────────────

const CMVP_ASSOCIATION_TYPE = 'CMVP catalogue association'
const CMVP_EDITION_SCOPE =
  'Edition and module scope, where recorded, are preserved in this catalogue certificate reference and source notes. An unstated edition is unknown; this reference alone does not establish validation of the selected product version.'

export function libraryToCbomInput(lib: CryptoLibrary): CbomComponentInput {
  const properties: CbomProperty[] = [
    { name: 'pqctoday:fipsStatus', value: lib.fipsStatus },
    { name: 'pqctoday:esvStatus', value: lib.esvStatus },
    { name: 'pqctoday:posture', value: lib.posture },
  ]
  if (lib.eolDate) properties.push({ name: 'pqctoday:eolDate', value: lib.eolDate })
  if (lib.cmvpCertNumber) {
    properties.push({ name: 'pqctoday:cmvpEditionScope', value: CMVP_EDITION_SCOPE })
  }
  return {
    type: 'library',
    name: lib.name,
    bomRef: cbomBomRef(lib.name, lib.id),
    version: lib.latestVersion,
    description: lib.notes,
    publisher: lib.vendor,
    properties,
    certifications: lib.cmvpCertNumber
      ? [{ certType: CMVP_ASSOCIATION_TYPE, certId: lib.cmvpCertNumber }]
      : [],
    algorithms: extractAllAlgorithmsFromText(lib.pqcSupport),
  }
}

export function hsmToCbomInput(h: HsmVendorRecord): CbomComponentInput {
  return {
    type: 'device',
    name: `${h.vendor} ${h.product}`,
    bomRef: cbomBomRef(h.product, h.id),
    version: h.firmwareRev,
    description: h.notes,
    publisher: h.vendor,
    properties: [
      { name: 'pqctoday:fipsLevel', value: `Reported level ${h.fipsLevel}` },
      { name: 'pqctoday:fipsStatus', value: h.fipsStatus },
      { name: 'pqctoday:platformBinding', value: h.platformBinding },
      { name: 'pqctoday:posture', value: getHsmPqcPosture(h) },
      ...(h.cmvpCertNumber
        ? [{ name: 'pqctoday:cmvpEditionScope', value: CMVP_EDITION_SCOPE }]
        : []),
    ],
    certifications: h.cmvpCertNumber
      ? [{ certType: CMVP_ASSOCIATION_TYPE, certId: h.cmvpCertNumber }]
      : [],
    algorithms: extractAllAlgorithmsFromText(h.pqcSupport),
  }
}

export function fileArtifactToCbomInput(f: FileArtifactRecord): CbomComponentInput {
  return {
    type: 'file',
    name: f.label,
    bomRef: cbomBomRef(f.label, f.id),
    description: f.notes,
    properties: [
      { name: 'pqctoday:category', value: f.category },
      { name: 'pqctoday:classical', value: f.classical },
      { name: 'pqctoday:pqcTarget', value: f.pqcTarget },
      { name: 'pqctoday:posture', value: f.posture },
    ],
    // Emit only currently deployed algorithms (`f.classical`) as cryptographic-asset
    // components; `pqctoday:pqcTarget` remains a planning property so target PQC
    // algorithms are never misreported as already deployed in the CBOM inventory.
    algorithms: extractAllAlgorithmsFromText(f.classical),
  }
}

export function cbomRowToCbomInput(r: CbomRow, duplicateOrdinal?: number): CbomComponentInput {
  const baseSlug = `${r.name || 'unknown'}-${r.version || '0'}`
  const slug =
    duplicateOrdinal && duplicateOrdinal > 1 ? `${baseSlug}-${duplicateOrdinal}` : baseSlug
  return {
    type: 'library',
    name: r.name || 'unknown-component',
    bomRef: cbomBomRef(slug),
    version: r.version || undefined,
    ...(r.purl ? { purl: r.purl } : {}),
    properties: [
      { name: 'pqctoday:matched', value: String(r.matched) },
      { name: 'pqctoday:fipsStatus', value: r.fipsStatus },
      { name: 'pqctoday:esvStatus', value: r.esvStatus },
      { name: 'pqctoday:posture', value: r.posture },
    ],
    algorithms:
      r.pqcSupport && r.pqcSupport !== '—' ? extractAllAlgorithmsFromText(r.pqcSupport) : [],
  }
}
