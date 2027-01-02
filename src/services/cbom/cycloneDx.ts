// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared CycloneDX 1.7 CBOM (Cryptographic Bill of Materials) emitter.
 *
 * Extracted from `components/Migrate/cbomExport.ts` so every CBOM-producing tool
 * (Migrate, the Library CBOM Builder, the Supply-Chain Risk Matrix) emits the
 * *same* schema-valid CycloneDX 1.7 document instead of bespoke, drift-prone JSON.
 *
 * Each source maps its rows to a neutral `CbomComponentInput`; `buildCbomDocument`
 * turns those into a CycloneDX envelope with `cryptographic-asset` child
 * components carrying `cryptoProperties`. No external dependency at runtime, no
 * network — pure + synchronous so it is unit-testable without the DOM.
 *
 * 07092026: bumped 1.6 → 1.7 and adopted the official Cryptography Registry
 * (vendored at `./registry/cryptography-defs.json`, schema at
 * `./schema/cryptography-defs.schema.json`) for algorithm-family names and
 * standard citations, instead of hardcoding them. Also added classical
 * (RSA/ECDSA/ECDH/EdDSA) crypto-asset detection — previously only PQC
 * algorithms were lifted into crypto-assets, classical crypto was invisible
 * to any CBOM consumer. See cbom-cyclonedx17-registry-report-section-plan-07092026.md.
 */
import cryptoDefs from './registry/cryptography-defs.json'
import { EDUCATION_NOTICE } from '@/data/educationNotice'

// ── Cryptography Registry lookup (family name → standard citations) ─────────
// The registry is a live, periodically-updated external document (vendored
// snapshot dated 07092026 — re-vendor deliberately, don't let it silently
// drift). A family absent from the registry (e.g. Falcon — FIPS 206 isn't
// published yet) simply returns no citations; this is intentional, not a bug.
interface RegistryStandard {
  name: string
  url: string
}
interface RegistryFamily {
  family: string
  standard?: RegistryStandard[]
}
const REGISTRY_BY_FAMILY = new Map(
  (cryptoDefs as { algorithms: RegistryFamily[] }).algorithms.map((f) => [f.family, f])
)

/** Standard citations for an algorithm family, or `[]` if the registry has none
 *  (e.g. not yet standardized). Never fabricates a citation. */
export function standardsFor(family: string): RegistryStandard[] {
  return REGISTRY_BY_FAMILY.get(family)?.standard ?? []
}

// ── Algorithm model ──────────────────────────────────────────────────────────

/** A PQC or classical algorithm lifted into a `cryptographic-asset` component. */
export interface CbomAlgorithm {
  /** The algorithm-family name — the STANDARD name where one is published
   *  (e.g. 'ML-KEM' even when the source text said 'Kyber'); otherwise the
   *  best-known pre-standardization name (e.g. 'Falcon'). This is what's
   *  emitted as the crypto-asset's display name; `algorithmFamily` is omitted
   *  when this name is not in the registry (for example, generic RSA). */
  canonical: string
  /** CycloneDX 1.7 `algorithmProperties.primitive` enum value. */
  primitive: string
  /** Specific parameter set when named in the source, e.g. "ML-KEM-768" — lets
   *  a CBOM consumer tell ML-KEM-768 from ML-KEM-1024. */
  parameterSet?: string
  /** NIST PQC security category (1-5) implied by the parameter set, if known. */
  securityCategory?: number
  /** Elliptic curve (CycloneDX 1.7 `ellipticCurve`, NOT the deprecated `curve`
   *  field) for curve-based classical families (ECDSA/ECDH/EdDSA). */
  ellipticCurve?: string
  /** RSA (or other) key length in bits, when named in the source. */
  keyLength?: number
  /** True for classical algorithms — quantum-vulnerable by construction, as
   *  opposed to PQC algorithms which aren't (this is a detection-time fact,
   *  not a judgment about a specific deployment's hybrid/pure posture). */
  classical?: boolean
  /** Set on both halves of a detected hybrid/composite pairing (e.g.
   *  "X25519+ML-KEM-768") so a consumer can render them as one deployment
   *  instead of two unrelated crypto-assets. No CycloneDX spec mechanism for
   *  this exists yet (verified against the registry) — this is a house
   *  convention using the same `pqctoday:*` custom-property pattern already
   *  used elsewhere in this emitter. */
  hybridGroup?: string
  hybridRole?: 'classical' | 'post-quantum'
}

/** A catalogue-associated certificate reference, not identity or capability evidence. */
export interface CbomCertification {
  certType: string
  certId: string
  certLink?: string
  /** The certified module, platform and release, when the source records it. */
  covers?: string
  /** How the certificate relates to the catalogue release, when the source records it. */
  relationship?: string
}

/** A CycloneDX external reference carried onto a component as given. */
export interface CbomExternalReference {
  type: string
  url: string
  comment?: string
}

/** CycloneDX 1.7 component types this emitter uses. */
export type CbomComponentType = 'library' | 'application' | 'device' | 'file' | 'platform'

export interface CbomProperty {
  name: string
  value: string
}

/** Neutral, per-source description of one CBOM component. */
export interface CbomComponentInput {
  type: CbomComponentType
  name: string
  bomRef: string
  version?: string
  description?: string
  publisher?: string
  cpe?: string
  purl?: string
  properties?: CbomProperty[]
  certifications?: CbomCertification[]
  /** Extra external references (for example a related project page). Never a package identifier. */
  externalReferences?: CbomExternalReference[]
  /** PQC and/or classical algorithms this component provides → emitted as
   *  child crypto-asset components. */
  algorithms?: CbomAlgorithm[]
}

export interface CbomMetadata {
  /** Surfaced as `metadata.tools[0].name`. */
  toolName?: string
  /** Surfaced as `metadata.properties`. */
  properties?: CbomProperty[]
}

export interface CbomBuildResult {
  /** The CycloneDX JSON document (pretty-printed). */
  json: string
  /** Number of top-level (non-derived) components emitted. */
  componentCount: number
  /** Number of derived `cryptographic-asset` components emitted (PQC + classical). */
  cryptoAssetCount: number
}

/**
 * Known PQC algorithm tokens we can confidently lift into crypto-asset
 * components. Matched case-insensitively as plain substrings (no regex), so
 * detection stays linear and free of backtracking risk.
 *
 * `canonical` is the STANDARD name wherever the Cryptography Registry has one
 * for it — Kyber/Dilithium/SPHINCS+ are pre-standardization NIST round-3 code
 * names, remapped to their published FIPS successors (ML-KEM/ML-DSA/SLH-DSA)
 * at detection time, so the rest of the pipeline never sees the old name.
 * Falcon, BIKE, HQC and FrodoKEM keep their own name unchanged: none has a
 * published standard yet (verified against the registry 07092026 — Falcon/
 * FN-DSA is FIPS 206, not yet published; BIKE wasn't selected; HQC was
 * selected but has no FIPS number yet). `standardsFor()` naturally returns no
 * citation for these — nothing here needs to special-case "unpublished."
 */
const PQC_ALGO_TOKENS: { tokens: string[]; canonical: string; primitive: string }[] = [
  { tokens: ['ML-KEM', 'MLKEM', 'KYBER'], canonical: 'ML-KEM', primitive: 'kem' },
  { tokens: ['ML-DSA', 'MLDSA', 'DILITHIUM'], canonical: 'ML-DSA', primitive: 'signature' },
  { tokens: ['SLH-DSA', 'SLHDSA', 'SPHINCS'], canonical: 'SLH-DSA', primitive: 'signature' },
  { tokens: ['FALCON'], canonical: 'Falcon', primitive: 'signature' },
  { tokens: ['FRODOKEM'], canonical: 'FrodoKEM', primitive: 'kem' },
  { tokens: ['XMSS'], canonical: 'XMSS', primitive: 'signature' },
  { tokens: ['BIKE'], canonical: 'BIKE', primitive: 'kem' },
  { tokens: ['HQC'], canonical: 'HQC', primitive: 'kem' },
]

/** Extract the distinct PQC algorithms named anywhere in `text`. Legacy
 *  pre-standardization names (Kyber, Dilithium, SPHINCS+) are reported under
 *  their standard name — see PQC_ALGO_TOKENS. When multiple distinct parameter
 *  sets of a standardized family appear (e.g. "ML-KEM-768 and ML-KEM-1024"),
 *  each parameter set emits its own CbomAlgorithm record. */
export function extractPqcAlgorithmsFromText(text: string): CbomAlgorithm[] {
  const haystack = (text || '').toUpperCase()
  const out: CbomAlgorithm[] = []
  for (const { tokens, canonical, primitive } of PQC_ALGO_TOKENS) {
    if (tokens.some((t) => haystack.includes(t))) {
      for (const param of detectPqcParameterSets(canonical, haystack)) {
        out.push({ canonical, primitive, ...param })
      }
    }
  }
  return out
}

/** Infer all distinct parameter sets + NIST security categories for the lattice/hash
 *  standards when the source text names one or more (e.g. "ML-KEM-768, ML-KEM-1024").
 *  Returns `[{}]` when the family is present without an explicit standardized suffix. */
function detectPqcParameterSets(
  canonical: string,
  haystack: string
): Array<{ parameterSet?: string; securityCategory?: number }> {
  if (canonical === 'ML-KEM') {
    const seen = new Set<string>()
    const hits: Array<{ parameterSet: string; securityCategory: number }> = []
    for (const m of haystack.matchAll(/ML-?KEM-?(512|768|1024)(?!\d)/g)) {
      const n = m[1]
      if (seen.has(n)) continue
      seen.add(n)
      hits.push({
        parameterSet: `ML-KEM-${n}`,
        securityCategory: n === '512' ? 1 : n === '768' ? 3 : 5,
      })
    }
    return hits.length > 0 ? hits : [{}]
  }
  if (canonical === 'ML-DSA') {
    const seen = new Set<string>()
    const hits: Array<{ parameterSet: string; securityCategory: number }> = []
    for (const m of haystack.matchAll(/ML-?DSA-?(44|65|87)(?!\d)/g)) {
      const n = m[1]
      if (seen.has(n)) continue
      seen.add(n)
      hits.push({
        parameterSet: `ML-DSA-${n}`,
        securityCategory: n === '44' ? 2 : n === '65' ? 3 : 5,
      })
    }
    return hits.length > 0 ? hits : [{}]
  }
  if (canonical === 'SLH-DSA') {
    const seen = new Set<string>()
    const hits: Array<{ parameterSet: string; securityCategory: number }> = []
    for (const m of haystack.matchAll(/SLH-?DSA-(SHA2|SHAKE)-(128|192|256)([SF])\b/g)) {
      const hash = m[1]
      const n = m[2]
      const variant = m[3].toLowerCase()
      const parameterSet = `SLH-DSA-${hash}-${n}${variant}`
      if (seen.has(parameterSet)) continue
      seen.add(parameterSet)
      hits.push({
        parameterSet,
        securityCategory: n === '128' ? 1 : n === '192' ? 3 : 5,
      })
    }
    if (hits.length > 0) return hits
    for (const m of haystack.matchAll(/SLH-?DSA-(128|192|256)([SF])?\b/g)) {
      const n = m[1]
      const variant = m[2] ? m[2].toLowerCase() : ''
      const parameterSet = `SLH-DSA-${n}${variant}`
      if (seen.has(parameterSet)) continue
      seen.add(parameterSet)
      hits.push({
        parameterSet,
        securityCategory: n === '128' ? 1 : n === '192' ? 3 : 5,
      })
    }
    return hits.length > 0 ? hits : [{}]
  }
  return [{}]
}

// ── Classical algorithms (07092026) ──────────────────────────────────────────

/** Curve-name aliases → the exact namespaced identifier the Cryptography
 *  Registry's `ellipticCurvesEnum` requires (verified against the vendored
 *  schema 07092026 — NOT bare "P-256"/"x25519": the enum is namespaced, e.g.
 *  "nist/P-256", "other/Curve25519", "other/Ed25519"). */
const CURVE_ALIASES: { tokens: string[]; curve: string }[] = [
  { tokens: ['P-256', 'P256', 'SECP256R1', 'PRIME256V1'], curve: 'nist/P-256' },
  { tokens: ['P-384', 'P384', 'SECP384R1'], curve: 'nist/P-384' },
  { tokens: ['P-521', 'P521', 'SECP521R1'], curve: 'nist/P-521' },
]

function detectCurve(haystack: string): string | undefined {
  for (const { tokens, curve } of CURVE_ALIASES) {
    if (tokens.some((t) => haystack.includes(t))) return curve
  }
  return undefined
}

/**
 * Classical algorithm declarations from free text. RSA padding and purpose
 * are retained only when explicit and unambiguous; generic RSA is not evidence
 * of a particular signing/encryption scheme. Mixed declarations stay generic,
 * with source descriptions retained by the caller. This is not discovery or
 * implementation validation. X25519/X448 use the registry's ECDH family.
 */
export function extractClassicalAlgorithmsFromText(text: string): CbomAlgorithm[] {
  const haystack = (text || '').toUpperCase()
  const out: CbomAlgorithm[] = []

  if (/\bRSA(?:SSA|ES)?(?=\b|\d)/.test(haystack)) {
    const keyLengths = new Set(
      Array.from(haystack.matchAll(/\bRSA[-\s]?(1024|2048|3072|4096)\b/g), (m) => Number(m[1]))
    )
    const sizeList =
      /\bRSA[-\s]?(?:1024|2048|3072|4096)\s*[/,]\s*(?=\d)/.test(haystack) ||
      /\bRSA[-\s]?(?:1024|2048|3072|4096)\s+(?:AND\/OR|AND|OR)\s+(?:1024|2048|3072|4096)\b/.test(
        haystack
      )
    const keyLength = keyLengths.size === 1 && !sizeList ? [...keyLengths][0] : undefined
    const signing = /\b(?:SIGN|SIGNATURE|SIGNATURES|SIGNING|VERIFY|RSASSA|PSS)\b/.test(haystack)
    const encryption =
      /\bENCRYPT(?:ION|ING)?\b|\bKEY[-\s]?(?:EXCHANGE|TRANSPORT)\b|\bKEX\b|\bRSAES\b|\bOAEP\b/.test(
        haystack
      )
    const schemes = new Set<string>()
    if (/\bPSS\b/.test(haystack)) schemes.add('RSASSA-PSS')
    if (/\bOAEP\b/.test(haystack)) schemes.add('RSAES-OAEP')
    if (/\bRSASSA-PKCS1\b/.test(haystack)) schemes.add('RSASSA-PKCS1')
    if (/\bRSAES-PKCS1\b/.test(haystack)) schemes.add('RSAES-PKCS1')
    // Scheme named outright (PSS, OAEP, RSASSA-/RSAES-PKCS1), before any v1.5 inference.
    const namedScheme = schemes.size > 0
    const explicitV15 = /\bPKCS\s*#?\s*1\b.*\bV?1[.]5\b/.test(haystack)
    if (explicitV15 && signing && !encryption) schemes.add('RSASSA-PKCS1')
    if (explicitV15 && encryption && !signing) schemes.add('RSAES-PKCS1')
    // A global operation word may refer to another algorithm in catalogue text
    // (a PQC, hash-based signature, symmetric or hash algorithm named alongside
    // RSA). Unless the RSA scheme is named outright, keep that mixed description
    // unassessed; an inferred PKCS#1 v1.5 scheme does not count as named.
    const otherAlgorithm =
      /\b(?:ECDSA|ECDH|EDDSA|ED25519|ED448|X25519|X448|ML-KEM|ML-DSA|SLH-DSA|DIFFIE)\b|\b(?:KYBER|DILITHIUM|FALCON|SPHINCS|FRODOKEM|XMSS|BIKE|HQC)|\b(?:LMS|HSS|AES|SHA|DH)(?=\b|\d)/.test(
        haystack
      )
    const ambiguous =
      sizeList ||
      keyLengths.size > 1 ||
      schemes.size > 1 ||
      (signing && encryption) ||
      (!namedScheme && otherAlgorithm)
    out.push({
      canonical: !ambiguous && schemes.size === 1 ? [...schemes][0] : 'RSA',
      primitive: ambiguous ? 'unknown' : signing ? 'signature' : encryption ? 'pke' : 'unknown',
      classical: true,
      ...(keyLength ? { keyLength } : {}),
    })
  }
  if (haystack.includes('ECDSA')) {
    const curve = detectCurve(haystack)
    out.push({
      canonical: 'ECDSA',
      primitive: 'signature',
      classical: true,
      ...(curve ? { ellipticCurve: curve } : {}),
    })
  }
  const hasX25519 = /\bX25519(?:\b|ML-?KEM)/.test(haystack)
  const hasX448 = /\bX448(?:\b|ML-?KEM)/.test(haystack)
  const hasConcatNistHybridKem =
    /\b(?:SECP256R1|P-?256|PRIME256V1|SECP384R1|P-?384|SECP521R1|P-?521)ML-?KEM/.test(haystack)

  if (haystack.includes('ECDH') || hasX25519 || hasX448 || hasConcatNistHybridKem) {
    const curve = hasX25519
      ? 'other/Curve25519'
      : hasX448
        ? 'other/Curve448'
        : detectCurve(haystack)
    out.push({
      canonical: 'ECDH',
      primitive: 'key-agree',
      classical: true,
      ...(curve ? { ellipticCurve: curve } : {}),
    })
  }
  if (haystack.includes('EDDSA') || /\bED25519\b/.test(haystack) || /\bED448\b/.test(haystack)) {
    out.push({
      canonical: 'EdDSA',
      primitive: 'signature',
      classical: true,
      ellipticCurve: /\bED448\b/.test(haystack) ? 'other/Ed448' : 'other/Ed25519',
    })
  }
  return out
}

/**
 * Detect a hybrid/composite pairing between a classical and a PQC algorithm
 * named in the same text (e.g. "X25519+ML-KEM-768", "hybrid RSA+ML-DSA"), and
 * link the first classical + first PQC hit found via a shared `hybridGroup`.
 * No-op (returns the inputs unchanged) if there isn't exactly one clear
 * pairing signal — this is a v1 heuristic tuned to how this product's own
 * content writes hybrid combinations, not a general NLP parser.
 */
export function pairHybridAlgorithms(
  text: string,
  classicalAlgos: CbomAlgorithm[],
  pqcAlgos: CbomAlgorithm[]
): { classical: CbomAlgorithm[]; pqc: CbomAlgorithm[] } {
  if (classicalAlgos.length === 0 || pqcAlgos.length === 0)
    return { classical: classicalAlgos, pqc: pqcAlgos }
  const hasPlusJoin = /[a-z0-9]\s*\+\s*[a-z0-9]/i.test(text)
  const hasHybridWord = /\bhybrid\b/i.test(text)
  const hasConcatIetfHybrid =
    /\b(?:X25519|X448|SECP(?:256|384|521)R1|PRIME256V1|P-?(?:256|384|521))ML-?KEM-?(?:512|768|1024)\b/i.test(
      text
    )
  if (!hasPlusJoin && !hasHybridWord && !hasConcatIetfHybrid)
    return { classical: classicalAlgos, pqc: pqcAlgos }

  const groupId = `hybrid-${classicalAlgos[0].canonical}-${pqcAlgos[0].canonical}`.toLowerCase()
  const classical = classicalAlgos.map((a, i) =>
    i === 0 ? { ...a, hybridGroup: groupId, hybridRole: 'classical' as const } : a
  )
  const pqc = pqcAlgos.map((a, i) =>
    i === 0 ? { ...a, hybridGroup: groupId, hybridRole: 'post-quantum' as const } : a
  )
  return { classical, pqc }
}

/** Convenience: extract PQC + classical algorithms from the same text and
 *  link a hybrid pair if one is signaled. The combined, hybrid-aware entry
 *  point most callers should use. */
export function extractAllAlgorithmsFromText(text: string): CbomAlgorithm[] {
  const pqc = extractPqcAlgorithmsFromText(text)
  const classical = extractClassicalAlgorithmsFromText(text)
  const paired = pairHybridAlgorithms(text, classical, pqc)
  return [...paired.classical, ...paired.pqc]
}

/** A deterministic bom-ref slug. */
export function cbomBomRef(name: string, id?: string): string {
  return `pkg:${id || name.toLowerCase().replace(/\s+/g, '-')}`
}

/** RFC-4122 v4 UUID with a non-crypto fallback for non-secure contexts / tests. */
export function cryptoRandomUuid(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID()
    }
  } catch {
    // fall through
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// Values must be members of the 1.7 schema's cryptoFunctions enum (verified
// 07092026 — no 'exchange' value exists; key-agreement is keygen + keyderive).
function cryptoFunctionsFor(primitive: string): string[] {
  if (primitive === 'unknown') return ['unknown']
  if (primitive === 'kem') return ['encapsulate', 'decapsulate']
  if (primitive === 'key-agree') return ['keygen', 'keyderive']
  if (primitive === 'pke') return ['encrypt', 'decrypt']
  return ['sign', 'verify']
}

/**
 * Build a CycloneDX 1.7 CBOM document from neutral component inputs.
 * Pure + synchronous — safe to unit-test without the DOM.
 */
export function buildCbomDocument(
  inputs: CbomComponentInput[],
  meta: CbomMetadata = {}
): CbomBuildResult {
  const now = new Date().toISOString()
  const components: Record<string, unknown>[] = []
  const dependencies: Array<{ ref: string; dependsOn: string[] }> = []
  const usedBomRefs = new Set<string>()
  let cryptoAssetCount = 0

  const allocateUniqueRef = (candidate: string): string => {
    if (!usedBomRefs.has(candidate)) {
      usedBomRefs.add(candidate)
      return candidate
    }
    let suffix = 2
    while (usedBomRefs.has(`${candidate}-${suffix}`)) suffix++
    const unique = `${candidate}-${suffix}`
    usedBomRefs.add(unique)
    return unique
  }

  for (const input of inputs) {
    const parentRef = allocateUniqueRef(input.bomRef)
    const properties = [...(input.properties ?? [])]
    const component: Record<string, unknown> = {
      type: input.type,
      'bom-ref': parentRef,
      name: input.name,
      ...(input.version ? { version: input.version } : {}),
      ...(input.description ? { description: input.description } : {}),
      ...(input.publisher ? { publisher: input.publisher } : {}),
      ...(input.cpe ? { cpe: input.cpe } : {}),
      ...(input.purl ? { purl: input.purl } : {}),
      properties,
    }

    const certs = input.certifications ?? []
    if (certs.length > 0) {
      // A catalogue certificate association does not establish CPE identity or
      // attest 100% confidence. Keep even linkless IDs without inventing evidence.
      properties.push({
        name: 'pqctoday:certificateReferences',
        value: JSON.stringify(certs),
      })
      const certRefs = certs
        .filter((c) => c.certLink)
        .map((c) => ({ type: 'certification-report', url: c.certLink, comment: c.certType }))
      if (certRefs.length > 0) component.externalReferences = certRefs
    }
    const extraRefs = (input.externalReferences ?? []).filter((r) => r.url)
    if (extraRefs.length > 0) {
      component.externalReferences = [
        ...extraRefs,
        ...((component.externalReferences as unknown[] | undefined) ?? []),
      ]
    }

    components.push(component)
    const childAssetRefs: string[] = []

    // Child crypto-asset components for each algorithm (PQC or classical)
    // this component exposes.
    for (const algo of input.algorithms ?? []) {
      cryptoAssetCount++
      // Prefer the specific parameter set as the asset name/ref so consumers can
      // distinguish ML-KEM-768 from ML-KEM-1024.
      const label = algo.parameterSet ?? algo.canonical
      const assetRef = allocateUniqueRef(`${parentRef}#${label}`)
      childAssetRefs.push(assetRef)
      const standards = standardsFor(algo.canonical)
      // Mutually exclusive in practice (parameterSet is PQC-only, keyLength is
      // RSA-only) — resolved once so neither can silently shadow the other.
      const parameterSetIdentifier =
        algo.parameterSet ?? (algo.keyLength ? String(algo.keyLength) : undefined)
      // `algorithmFamily` is a CONSTRAINED enum ($ref into the Cryptography
      // Registry schema) — verified 07092026 that Falcon/BIKE/HQC/FrodoKEM
      // aren't just "uncited," they're not valid enum members at all (not
      // standardized enough to be listed yet). Omit the field rather than emit
      // a value the schema — and by extension any real consumer — would reject.
      const algorithmFamily = REGISTRY_BY_FAMILY.has(algo.canonical) ? algo.canonical : undefined
      const props: CbomProperty[] = [{ name: 'pqctoday:providedBy', value: input.name }]
      if (algo.classical) props.push({ name: 'pqctoday:quantumVulnerable', value: 'true' })
      if (algo.hybridGroup) {
        props.push({ name: 'pqctoday:hybridGroup', value: algo.hybridGroup })
        props.push({ name: 'pqctoday:hybridRole', value: algo.hybridRole ?? 'unknown' })
      }
      components.push({
        type: 'cryptographic-asset',
        'bom-ref': assetRef,
        name: label,
        cryptoProperties: {
          assetType: 'algorithm',
          algorithmProperties: {
            primitive: algo.primitive,
            ...(algorithmFamily ? { algorithmFamily } : {}),
            // The input describes algorithms, not an observed execution environment.
            executionEnvironment: 'unknown',
            ...(parameterSetIdentifier ? { parameterSetIdentifier } : {}),
            ...(algo.ellipticCurve ? { ellipticCurve: algo.ellipticCurve } : {}),
            ...(algo.securityCategory ? { nistQuantumSecurityLevel: algo.securityCategory } : {}),
            cryptoFunctions: cryptoFunctionsFor(algo.primitive),
          },
        },
        // 'citation' is the closest 1.7 externalReferences.type enum member —
        // 'standards-body' isn't a valid value (verified via schema validation).
        ...(standards.length > 0
          ? {
              externalReferences: standards.map((s) => ({
                type: 'citation',
                url: s.url,
                comment: s.name,
              })),
            }
          : {}),
        properties: props,
      })
    }

    dependencies.push({
      ref: parentRef,
      dependsOn: childAssetRefs,
    })
  }

  const doc = {
    bomFormat: 'CycloneDX',
    specVersion: '1.7',
    serialNumber: `urn:uuid:${cryptoRandomUuid()}`,
    version: 1,
    metadata: {
      timestamp: now,
      tools: [{ vendor: 'PQCToday', name: meta.toolName ?? 'PQC Today CBOM Export' }],
      // The status notice leads the property list on every CBOM this emitter
      // produces (Migrate, the Library CBOM Builder, the Supply-Chain Risk
      // Matrix): a CBOM is a machine-readable artefact that leaves the browser
      // and is read by people who never saw the UI that made it
      // (education-notice remediation 2026-09-26).
      properties: [
        { name: 'pqctoday:status', value: EDUCATION_NOTICE },
        ...(meta.properties ?? []),
      ],
    },
    components,
    ...(dependencies.length > 0 ? { dependencies } : {}),
  }

  return {
    json: JSON.stringify(doc, null, 2),
    componentCount: inputs.length,
    cryptoAssetCount,
  }
}

/** Trigger a browser download of a CBOM JSON string. */
export function downloadCbomJson(json: string, filenamePrefix: string): void {
  const date = new Date().toISOString().slice(0, 10)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filenamePrefix}-${date}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
