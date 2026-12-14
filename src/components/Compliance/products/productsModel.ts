// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Products model — "which of the things I run are certified, and under which
 * scheme?"
 *
 * The chain is already in the repo; this only assembles it:
 *
 *   pqc_product_catalog  ->  migrate_certification_xref  ->  CMVP / ACVP / CC
 *      (what you run)         (product -> certificate)        (the evidence)
 *
 * Two rules, both learned the hard way on this data:
 *
 *  1. **Coverage is three-state.** One product can hold PQC and classical-only
 *     certificates at once — Thales Luna and Entrust nShield both carry PQC via
 *     ACVP while their FIPS 140-3 certificate covers classical algorithms only.
 *     Collapsing that to a yes/no would report either as "PQC validated" or as
 *     "not validated", and both readings are wrong.
 *
 *  2. **Count certificates, not rows.** Until 2026-08-11 the same certificate
 *     could appear under two ids, so a naive row count double-counted coverage.
 *     That is fixed in the data, but counting distinct certIds here means a
 *     future recurrence shows up as a stable number rather than an inflated one.
 */
import type { CertificationXref } from '@/types/MigrateTypes'

export type Coverage = 'pqc' | 'mixed' | 'classical' | 'none'

export interface ProductCertification {
  productId: string
  softwareName: string
  certificates: CertificationXref[]
  /** Distinct schemes with a count, e.g. `ACVP ×3`. */
  schemes: { scheme: string; count: number }[]
  pqcCount: number
  /** Evaluation records that name PQC but do not validate the algorithm or module. */
  evaluatedClaimCount: number
  classicalCount: number
  coverage: Coverage
}

export type PqcEvidenceKind =
  'algorithm-validation' | 'module-validation' | 'evaluated-claim' | 'none'

/** Classify what a named algorithm means under the record's actual scheme. */
export function pqcEvidenceKind(cert: CertificationXref): PqcEvidenceKind {
  const algos = (cert.pqcAlgorithms ?? '').trim()
  if (!algos || /no pqc mechanisms detected/i.test(algos)) return 'none'
  if (cert.certType === 'ACVP') return 'algorithm-validation'
  if (cert.certType === 'FIPS 140-3') return 'module-validation'
  return 'evaluated-claim'
}

export function pqcEvidenceLabel(cert: CertificationXref): string {
  switch (pqcEvidenceKind(cert)) {
    case 'algorithm-validation':
      return 'Algorithm implementation validated'
    case 'module-validation':
      return 'PQC listed by the validated module'
    case 'evaluated-claim':
      return 'PQC named in evaluated product documentation — not algorithm validation'
    default:
      return 'No PQC mechanisms recorded'
  }
}

/** True only for algorithm- or module-validation evidence, never a CC/PSA claim. */
export function isPqcCertificate(cert: CertificationXref): boolean {
  const kind = pqcEvidenceKind(cert)
  return kind === 'algorithm-validation' || kind === 'module-validation'
}

/**
 * Three-state coverage.
 *
 * `mixed` is the interesting one and the reason this is not a boolean: a
 * product whose HSM is PQC-validated under ACVP but whose FIPS certificate
 * predates PQC is neither "validated" nor "not validated".
 */
export function coverageOf(pqcCount: number, classicalCount: number): Coverage {
  if (pqcCount === 0 && classicalCount === 0) return 'none'
  if (pqcCount > 0 && classicalCount > 0) return 'mixed'
  return pqcCount > 0 ? 'pqc' : 'classical'
}

/**
 * Builds one row per product from its certificates.
 *
 * De-duplicates by `certId` first: one certificate covering a product twice is
 * one piece of evidence, not two.
 */
export function summarizeProduct(
  productId: string,
  softwareName: string,
  certs: CertificationXref[]
): ProductCertification {
  const seen = new Set<string>()
  const unique: CertificationXref[] = []
  for (const cert of certs) {
    if (seen.has(cert.certId)) continue
    seen.add(cert.certId)
    unique.push(cert)
  }

  const pqcCount = unique.filter(isPqcCertificate).length
  const evaluatedClaimCount = unique.filter(
    (cert) => pqcEvidenceKind(cert) === 'evaluated-claim'
  ).length
  const classicalCount = unique.length - pqcCount - evaluatedClaimCount

  const bySchemeCount = new Map<string, number>()
  for (const cert of unique) {
    bySchemeCount.set(cert.certType, (bySchemeCount.get(cert.certType) ?? 0) + 1)
  }

  return {
    productId,
    softwareName,
    // PQC evidence first — it is what the reader came for.
    certificates: [...unique].sort((a, b) => {
      const ap = isPqcCertificate(a) ? 0 : 1
      const bp = isPqcCertificate(b) ? 0 : 1
      return ap !== bp ? ap - bp : a.certType.localeCompare(b.certType)
    }),
    schemes: [...bySchemeCount.entries()]
      .map(([scheme, count]) => ({ scheme, count }))
      .sort((a, b) => a.scheme.localeCompare(b.scheme)),
    pqcCount,
    evaluatedClaimCount,
    classicalCount,
    coverage: coverageOf(pqcCount, classicalCount),
  }
}

/**
 * Groups certificates into product rows.
 *
 * `certsByProduct` deliberately stores every certificate under TWO keys — the
 * productId and the softwareName — so a legacy row lacking a productId is
 * still findable (see certificationXrefData.ts). Iterating the map therefore
 * visits each product twice, and a first version of this function duly listed
 * "Alibaba Cloud Crypto" and "Android 16" twice each on screen. De-duplicate
 * on a stable product identity, not on the map key.
 */
export function buildProductRows(
  certsByProduct: Map<string, CertificationXref[]>,
  ownedKeys?: ReadonlySet<string>
): ProductCertification[] {
  const byIdentity = new Map<
    string,
    { productId: string; name: string; certs: CertificationXref[] }
  >()

  for (const [key, certs] of certsByProduct) {
    if (certs.length === 0) continue
    if (ownedKeys && !ownedKeys.has(key) && !ownedKeys.has(certs[0].softwareName)) continue
    const productId = certs[0].productId || key
    const name = certs[0].softwareName || key
    // productId when present, name otherwise — the same choice the lookup makes.
    const identity = productId || name
    const entry = byIdentity.get(identity)
    if (entry) entry.certs.push(...certs)
    else byIdentity.set(identity, { productId, name, certs: [...certs] })
  }

  return [...byIdentity.values()]
    .map((e) => summarizeProduct(e.productId, e.name, e.certs))
    .sort((a, b) => a.softwareName.localeCompare(b.softwareName))
}

/** Headline counts. Products, certificates — never a percentage. */
export function summarizeCoverage(rows: ProductCertification[]): {
  products: number
  certificates: number
  evaluatedClaims: number
  byCoverage: Record<Coverage, number>
} {
  const byCoverage: Record<Coverage, number> = { pqc: 0, mixed: 0, classical: 0, none: 0 }
  let certificates = 0
  let evaluatedClaims = 0
  for (const row of rows) {
    byCoverage[row.coverage] += 1
    certificates += row.certificates.length
    evaluatedClaims += row.evaluatedClaimCount
  }
  return { products: rows.length, certificates, evaluatedClaims, byCoverage }
}

/**
 * A row's `?prod=` value — the same identity buildProductRows de-duplicates
 * on, so it is unique per row: the catalogue product id, or the name for a
 * certificate with no catalogue product.
 */
export function productKey(row: Pick<ProductCertification, 'productId' | 'softwareName'>): string {
  return row.productId || row.softwareName
}

// ── Grammar mappings (UX grammar v2.1: Products table and viewer) ──────────────────────────

export const COVERAGE_LABEL: Record<Coverage, string> = {
  pqc: 'PQC validation evidence',
  mixed: 'Mixed coverage',
  classical: 'Classical only',
  none: 'No PQC validation',
}

/** The lifecycle words (chip family 2) a certificate's own status can mean. */
export type CertLifecycleWord = 'Active' | 'Superseded' | 'Expired'

/**
 * A certificate status as a lifecycle word: Active stays Active; Historical (moved to the
 * register's historical list) is Expired; a record the source no longer lists (deprecated) is
 * Superseded. Any other word is not mapped, never guessed.
 */
export function certLifecycleWord(status: string): CertLifecycleWord | null {
  switch (status.trim().toLowerCase()) {
    case 'active':
      return 'Active'
    case 'historical':
      return 'Expired'
    case 'deprecated':
      return 'Superseded'
    default:
      return null
  }
}

/** A product's lifecycle word: Active when any of its certificates is, else the first mapped word. */
export function productLifecycle(
  row: Pick<ProductCertification, 'certificates'>
): CertLifecycleWord | null {
  const words = row.certificates
    .map((c) => certLifecycleWord(c.status))
    .filter((w): w is CertLifecycleWord => w !== null)
  return words.includes('Active') ? 'Active' : (words[0] ?? null)
}

/**
 * Legal entity suffixes stripped only when building a deduplication key so
 * near-identical vendor strings ("Google LLC", "Google, LLC.", "Google, Inc.",
 * "Amazon Web Services, Inc.", "Amazon Web Services, Inc") collapse to one label
 * without merging genuinely distinct subsidiaries (e.g. "Thales" vs "Thales Alenia Space").
 */
const VENDOR_LEGAL_SUFFIX_RE =
  /\b(?:inc(?:orporated)?|llc|ltd|limited|corp(?:oration)?|co|gmbh|plc|ag|bv|nv|pte|pty|sa|srl)\b/gi

/** Canonical deduplication key for a certificate vendor display string. */
export function canonicalVendorKey(vendor: string): string {
  const cleaned = vendor
    .trim()
    .toLowerCase()
    .replace(/\bs\.?\s*a\.?\b/gi, ' ')
    .replace(VENDOR_LEGAL_SUFFIX_RE, ' ')
    .replace(/[.,()'"-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return cleaned || vendor.trim().toLowerCase()
}

const isAllUpperLabel = (s: string): boolean => /[A-Z]/.test(s) && s === s.toUpperCase()

/**
 * Deduplicates near-identical vendor display strings in first-seen order.
 * Prefers mixed-case over ALL-CAPS when two strings share a canonical key.
 */
export function dedupeVendorLabels(vendors: readonly string[]): string[] {
  const byKey = new Map<string, string>()
  const order: string[] = []
  for (const raw of vendors) {
    const label = raw.trim()
    if (!label) continue
    const key = canonicalVendorKey(label)
    const existing = byKey.get(key)
    if (!existing) {
      byKey.set(key, label)
      order.push(key)
    } else if (isAllUpperLabel(existing) && !isAllUpperLabel(label)) {
      byKey.set(key, label)
    }
  }
  return order.map((k) => byKey.get(k)!)
}

/** The distinct certificate holders of a product, deduplicated across punctuation/legal-suffix variants. */
export function productVendors(row: Pick<ProductCertification, 'certificates'>): string[] {
  return dedupeVendorLabels(row.certificates.map((c) => c.certVendor))
}

/**
 * Reconciled FIPS status label for a certified product row.
 * When a product holds NIST CAVP / ACVP algorithm validation without CMVP
 * module validation (`FIPS 140-3`) and the catalogue records "None" (or empty),
 * display "Algorithm only (CAVP)" rather than contradicting the NIST CAVP badge.
 */
export function effectiveFipsStatus(
  row: Pick<ProductCertification, 'schemes'>,
  catalogueFipsStatus?: string | null
): string | null {
  const hasCavp = row.schemes.some((s) => s.scheme === 'ACVP')
  const hasCmvp = row.schemes.some((s) => s.scheme === 'FIPS 140-3')
  const raw = catalogueFipsStatus?.trim() || ''
  if (hasCavp && !hasCmvp && (!raw || /^none$/i.test(raw))) {
    return 'Algorithm only (CAVP)'
  }
  return raw || null
}

/**
 * Formats the At-a-glance aside for the Products view, noting multi-scheme
 * overlap whenever products hold certificates under more than one scheme or
 * coverage class sum exceeds the unique product count.
 */
export function formatProductsAside(
  totals: { products: number; certificates: number },
  hasMultiSchemeOverlap: boolean
): string {
  const base = `${totals.products.toLocaleString('en-GB')} products · ${totals.certificates.toLocaleString('en-GB')} certificates`
  return hasMultiSchemeOverlap ? `${base} (some products hold multiple schemes)` : base
}

/** The newest certificate date of a product (YYYY-MM-DD strings sort as text), or null. */
export function latestCertDate(row: Pick<ProductCertification, 'certificates'>): string | null {
  const dates = row.certificates.map((c) => c.certDate.trim()).filter(Boolean)
  return dates.length > 0 ? dates.reduce((a, b) => (a > b ? a : b)) : null
}

/**
 * Scheme and authority aliases indexed for product search so queries like
 * "FIPS 140-3", "CMVP", "ACVP", "CAVP", "Common Criteria", "BSI", "ANSSI",
 * or "EUCC" match products holding certificates under those schemes.
 */
const SCHEME_SEARCH_ALIASES: Record<string, string> = {
  'FIPS 140-3': 'FIPS 140-3 CMVP NIST',
  ACVP: 'ACVP CAVP NIST CAVP',
  'Common Criteria': 'Common Criteria CC',
  EUCC: 'EUCC ENISA Common Criteria',
  CSPN: 'CSPN ANSSI',
  ESV: 'ESV Entropy SP 800-90B NIST',
}

/**
 * Builds the lowercased searchable text for a product row: product name,
 * certificate holders, certificate IDs/products, certification schemes + aliases,
 * and recorded PQC algorithm names (excluding "No PQC mechanisms detected").
 */
export function productSearchText(row: ProductCertification): string {
  const parts: string[] = [row.softwareName, ...productVendors(row)]
  for (const cert of row.certificates) {
    parts.push(cert.certType)
    const aliases = SCHEME_SEARCH_ALIASES[cert.certType]
    if (aliases) parts.push(aliases)
    if (cert.certId) parts.push(cert.certId)
    if (cert.certProduct) parts.push(cert.certProduct)
    if (cert.certificationLevel) parts.push(cert.certificationLevel)
    if (pqcEvidenceKind(cert) !== 'none' && cert.pqcAlgorithms) {
      parts.push(cert.pqcAlgorithms)
    }
  }
  return parts.join(' ').toLowerCase()
}

/** Case-insensitive substring match against product name, vendors, schemes, and PQC algorithms. */
export function matchesProductSearch(row: ProductCertification, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return productSearchText(row).includes(needle)
}
