// SPDX-License-Identifier: AGPL-3.0-only
/**
 * cyclonedxCryptoRegistry — bundled copy of the CycloneDX v1.7 Cryptography
 * Registry (cyclonedx.org/registry/cryptography/), vendored at
 * `cyclonedxCryptoRegistry.json` so the Learn workshop tools can resolve
 * identifiers without a network fetch or a dependency on the gitignored
 * `public/library/` proof copy. Library entry: `CycloneDX-Cryptography-Registry`.
 */
import raw from './cyclonedxCryptoRegistry.json'

export interface AlgorithmStandardRef {
  name: string
  url: string
}

export interface AlgorithmVariant {
  pattern: string
  primitive: string
}

export interface AlgorithmFamily {
  family: string
  standard: AlgorithmStandardRef[]
  variant: AlgorithmVariant[]
}

export interface EllipticCurve {
  name: string
  description: string | null
  oid: string | null
  form: string | null
  aliases?: { category: string; name: string }[]
}

export interface CurveCategory {
  name: string
  description: string
  curves: EllipticCurve[]
}

interface RegistryFile {
  lastUpdated: string
  algorithms: AlgorithmFamily[]
  ellipticCurves: CurveCategory[]
}

const REGISTRY = raw as RegistryFile

export const REGISTRY_LAST_UPDATED = REGISTRY.lastUpdated
export const ALGORITHM_FAMILIES: AlgorithmFamily[] = REGISTRY.algorithms
export const CURVE_CATEGORIES: CurveCategory[] = REGISTRY.ellipticCurves

/** Total individual curves across every category (a category groups related curves). */
export const totalCurveCount = CURVE_CATEGORIES.reduce((sum, c) => sum + c.curves.length, 0)

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export interface AlgorithmMatch {
  family: AlgorithmFamily
  matchedOn: 'family-name' | 'variant-pattern' | 'alias'
}

// Cross-notation identifiers the registry itself doesn't spell out (JOSE/JWT
// `alg` values are a separate IANA registry) but that this hub's own CBOM
// content already promises resolve to a registry family — e.g. "ES256 to a
// JWT" is presented as one more name for ECDSA-P256-SHA256 (see
// modules/Cbom/components/CbomIntroduction.tsx, "Codifying & normalizing").
const ALGORITHM_ALIASES: Record<string, string> = {
  es256: 'ECDSA',
  es384: 'ECDSA',
  es512: 'ECDSA',
  rs256: 'RSASSA-PKCS1',
  rs384: 'RSASSA-PKCS1',
  rs512: 'RSASSA-PKCS1',
  ps256: 'RSASSA-PSS',
  ps384: 'RSASSA-PSS',
  ps512: 'RSASSA-PSS',
}

// Spellings of a family that are not its registry name: sized names, curve-
// specific names and PKCS#11 spellings. Matched as whole words only.
const FAMILY_SPELLINGS: Record<string, string[]> = {
  'SHA-1': ['sha1'],
  'SHA-2': ['sha2', 'sha224', 'sha256', 'sha384', 'sha512'],
  'SHA-3': [
    'sha3224',
    'sha3256',
    'sha3384',
    'sha3512',
    'shake128',
    'shake256',
    'shake',
    'cshake128',
    'cshake256',
    'kmac',
    'kmac128',
    'kmac256',
  ],
  AES: ['aes128', 'aes192', 'aes256'],
  '3DES': ['des3', 'tdes', 'tdea', 'tripledes'],
  'ML-KEM': ['mlkem512', 'mlkem768', 'mlkem1024'],
  'ML-DSA': ['mldsa44', 'mldsa65', 'mldsa87', 'hashmldsa'],
  'SLH-DSA': ['hashslhdsa'],
  XMSS: ['xmssmt', 'wotsp'],
  LMS: ['lmots'],
  EdDSA: ['ed25519', 'ed448'],
  ECDH: ['ecdhe', 'x25519', 'x448'],
  FFDH: ['ffdhe', 'ffdhe2048', 'ffdhe3072', 'ffdhe4096', 'ffdhe6144', 'ffdhe8192'],
  MQV: ['ecmqv', 'ffmqv'],
  ChaCha20: ['chacha20poly1305', 'xchacha20poly1305'],
  Salsa20: ['salsa20poly1305'],
  BLAKE2: ['blake2b', 'blake2s'],
  Argon2: ['argon2id', 'argon2i', 'argon2d'],
  'TLS-PRF': ['tls1prf', 'tls12prf', 'tls13prf'],
}

/** Stand-in for a bare "RSA" word: the registry has no family of that name. */
const BARE_RSA = 'RSA'

interface Spelling {
  family: string
  matchedOn: AlgorithmMatch['matchedOn']
}

const SPELLINGS: Map<string, Spelling> = (() => {
  const map = new Map<string, Spelling>()
  for (const { family } of ALGORITHM_FAMILIES) {
    map.set(normalize(family), { family, matchedOn: 'family-name' })
  }
  // Fixed stems of the naming patterns ("RSA-PSS[-{hashAlgorithm}]…"). A stem
  // that two families share (RSA-PKCS1-1.5) is left out: it names neither.
  const stems = new Map<string, Set<string>>()
  for (const { family, variant } of ALGORITHM_FAMILIES) {
    for (const { pattern } of variant) {
      const stem = pattern.replace(/\[.*?\]|\{.*?\}/g, '')
      if (/[()|[\]{}]/.test(stem)) continue
      const key = normalize(stem)
      if (key.length < 3 || /^\d/.test(key)) continue
      stems.set(key, (stems.get(key) ?? new Set()).add(family))
    }
  }
  for (const [key, families] of stems) {
    if (families.size === 1 && !map.has(key)) {
      map.set(key, { family: [...families][0], matchedOn: 'variant-pattern' })
    }
  }
  for (const [family, spellings] of Object.entries(FAMILY_SPELLINGS)) {
    for (const key of spellings) map.set(key, { family, matchedOn: 'variant-pattern' })
  }
  map.set('rsa', { family: BARE_RSA, matchedOn: 'family-name' })
  return map
})()

const CURVE_NAMES = new Set(CURVE_CATEGORIES.flatMap((c) => c.curves.map((x) => normalize(x.name))))

// Words that may stand next to a family name without changing which family it
// is: API prefixes, modes, paddings, sizes and parameter-set labels.
const QUALIFIER =
  /^(ckm|id|alg|with|and|hash|pure|prehash|ph|ctx|key|gen|pair|derive|wrap|kw|kwp|pad|sign|signature|encryption|gcm|ccm|cbc|ecb|ctr|cfb|ofb|xts|cts|ocb|siv|gmac|cmac|mgf1|pkcs|pkcs1|pkcs7|v1|v15|pss|oaep|x931|\d+|\d+[sf]|[mhnw]\d+)$/

/** Split a name into whole words; "sha256WithRSAEncryption" has three or more. */
function words(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/with/g, ' with ')
    .replace(/rsaencryption/g, 'rsa encryption')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/**
 * The families and qualifiers a name is made of, reading whole words and
 * trying the longest run first ("sha 3 256" before "sha"). Null as soon as
 * one word is not understood: an unknown word may be the part that matters.
 */
function readName(tokens: string[]): { found: Spelling[]; qualifiers: string[] } | null {
  const found: Spelling[] = []
  const qualifiers: string[] = []
  let i = 0
  while (i < tokens.length) {
    let used = 0
    for (let n = Math.min(4, tokens.length - i); n > 0 && !used; n--) {
      const run = tokens.slice(i, i + n).join('')
      const spelling = SPELLINGS.get(run)
      if (spelling) {
        found.push(spelling)
        used = n
      } else if (CURVE_NAMES.has(run) || (n === 2 && run === 'x931')) {
        qualifiers.push(run)
        used = n
      }
    }
    if (!used) {
      if (!QUALIFIER.test(tokens[i])) return null
      qualifiers.push(tokens[i])
      used = 1
    }
    i += used
  }
  return { found, qualifiers }
}

const HASH_FAMILIES = new Set(
  ALGORITHM_FAMILIES.filter((f) =>
    f.variant.every((v) => v.primitive === 'hash' || v.primitive === 'xof')
  ).map((f) => f.family)
)
// KMAC makes SHA-3 a mixed family in the registry; it is still a hash here.
HASH_FAMILIES.add('SHA-3')

/** Families whose full name may include the hash they are built on. */
const TAKES_A_HASH = new Set([
  ...ALGORITHM_FAMILIES.filter((f) => f.variant.some((v) => v.primitive === 'signature')).map(
    (f) => f.family
  ),
  'RSAES-OAEP',
  'HMAC',
  'HKDF',
  'PBKDF1',
  'PBKDF2',
  'Hash_DRBG',
  'HMAC_DRBG',
  'ANSI-KDF',
  'SSH-KDF',
  'TLS-PRF',
])

function familyMatch(name: string, matchedOn: AlgorithmMatch['matchedOn']): AlgorithmMatch | null {
  const family = ALGORITHM_FAMILIES.find((f) => f.family === name)
  return family ? { family, matchedOn } : null
}

/**
 * Resolve a real-world identifier (e.g. "aes_256_gcm", "CKM_ECDSA_SHA256",
 * "sha256WithRSAEncryption") to its registry family. Matching ignores case and
 * separators but only ever reads whole words.
 *
 * A wrong family is worse than none, so it returns null when a word is not
 * understood (a scheme the registry does not list, such as FN-DSA or HQC), when
 * the name fits several families (bare "RSA" or "DH") and when it combines
 * separate algorithms (a hybrid, a TLS cipher suite). In a name that joins a
 * signature, MAC or KDF to its hash, the hash is the lesser part.
 */
export function normalizeAlgorithmName(query: string): AlgorithmMatch | null {
  const alias = ALGORITHM_ALIASES[normalize(query)]
  if (alias) return familyMatch(alias, 'alias')

  const read = readName(words(query))
  if (!read || read.found.length === 0) return null

  const hashes = read.found.filter((s) => HASH_FAMILIES.has(s.family))
  const others = read.found.filter((s) => !HASH_FAMILIES.has(s.family))
  let names = [...new Set(others.map((s) => s.family))]

  if (names.includes(BARE_RSA)) {
    if (names.length > 1) return null
    if (read.qualifiers.includes('pss')) return familyMatch('RSASSA-PSS', 'variant-pattern')
    if (read.qualifiers.includes('oaep')) return familyMatch('RSAES-OAEP', 'variant-pattern')
    if (read.qualifiers.includes('x931')) return familyMatch('RSA-X931', 'variant-pattern')
    // PKCS #1 v1.5 signs a hash; without one the name could also mean encryption.
    return hashes.length ? familyMatch('RSASSA-PKCS1', 'variant-pattern') : null
  }

  // "PBKDF2-HMAC-SHA256" and "HMAC-DRBG" are built on HMAC, not two algorithms.
  if (names.some((n) => n === 'PBKDF2' || n === 'PBKDF1')) names = names.filter((n) => n !== 'HMAC')

  if (names.length === 0) {
    const unique = [...new Set(hashes.map((s) => s.family))]
    return unique.length === 1 ? familyMatch(unique[0], hashes[0].matchedOn) : null
  }
  if (names.length > 1) return null
  if (hashes.length && !TAKES_A_HASH.has(names[0])) return null
  return familyMatch(names[0], others.find((s) => s.family === names[0])!.matchedOn)
}

export interface CurveMatch {
  category: CurveCategory
  curve: EllipticCurve
}

/**
 * Resolve a curve name, alias, or OID (e.g. "P-256", "secp256r1",
 * "1.2.840.10045.3.1.7") to its canonical registry entry. Name matching is
 * separator/case-insensitive; OID matching is exact.
 */
export function lookupCurve(query: string): CurveMatch | null {
  const q = query.trim()
  const qNorm = normalize(q)
  if (!qNorm) return null

  const isOidQuery = /^[0-9.]+$/.test(q)

  for (const category of CURVE_CATEGORIES) {
    for (const curve of category.curves) {
      if (isOidQuery) {
        if (curve.oid === q) return { category, curve }
        continue
      }
      if (normalize(curve.name) === qNorm) return { category, curve }
    }
  }

  // Fallback: common cross-references not literally present as a registry
  // `name` (unlike "secp256r1"/"prime256v1"/"secp256k1", which the registry
  // already lists verbatim in its SECG/X9.62 categories and so resolve above
  // via direct match). "X25519" is the IETF/TLS name for the Montgomery form
  // of Curve25519 used for key agreement — the registry only lists the curve
  // itself.
  const ALIASES: Record<string, string> = {
    x25519: 'Curve25519',
  }
  const aliasTarget = ALIASES[qNorm]
  if (aliasTarget) {
    const aliasNorm = normalize(aliasTarget)
    for (const category of CURVE_CATEGORIES) {
      for (const curve of category.curves) {
        if (normalize(curve.name) === aliasNorm) return { category, curve }
      }
    }
  }

  return null
}
