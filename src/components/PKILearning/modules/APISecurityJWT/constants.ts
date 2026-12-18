// SPDX-License-Identifier: AGPL-3.0-only
// ── JOSE Algorithm Data ─────────────────────────────────────────────────────
//
// PQC `alg` codes follow RFC 9964 (ML-DSA for JOSE and COSE, May 2026).
// SLH-DSA codes follow draft-ietf-cose-sphincs-plus-10 and the composite family
// draft-ietf-jose-pq-composite-sigs-06. PQC sizes match FIPS 203/204/205; composite
// sizes use uncompressed ECDSA keys and the maximum DER ECDSA signature.

export interface JOSEAlgorithm {
  name: string
  jose: string
  type: 'classical' | 'pqc' | 'composite'
  category: 'signing' | 'keyAgreement'
  keyBytes: number
  sigBytes?: number
  ctBytes?: number
  broken: boolean
  nistLevel?: number
  spec?: string
}

export const JOSE_SIGNING_ALGORITHMS: JOSEAlgorithm[] = [
  {
    name: 'RS256',
    jose: 'RS256',
    type: 'classical',
    category: 'signing',
    keyBytes: 256,
    sigBytes: 256,
    broken: true,
  },
  {
    name: 'ES256',
    jose: 'ES256',
    type: 'classical',
    category: 'signing',
    keyBytes: 64,
    sigBytes: 64,
    broken: true,
  },
  {
    name: 'EdDSA (Ed25519)',
    jose: 'EdDSA',
    type: 'classical',
    category: 'signing',
    keyBytes: 32,
    sigBytes: 64,
    broken: true,
  },
  {
    name: 'ML-DSA-44',
    jose: 'ML-DSA-44',
    type: 'pqc',
    category: 'signing',
    keyBytes: 1312,
    sigBytes: 2420,
    broken: false,
    nistLevel: 2,
    spec: 'RFC 9964',
  },
  {
    name: 'ML-DSA-65',
    jose: 'ML-DSA-65',
    type: 'pqc',
    category: 'signing',
    keyBytes: 1952,
    sigBytes: 3309,
    broken: false,
    nistLevel: 3,
    spec: 'RFC 9964',
  },
  {
    name: 'ML-DSA-87',
    jose: 'ML-DSA-87',
    type: 'pqc',
    category: 'signing',
    keyBytes: 2592,
    sigBytes: 4627,
    broken: false,
    nistLevel: 5,
    spec: 'RFC 9964',
  },
  {
    name: 'SLH-DSA-SHA2-128s',
    jose: 'SLH-DSA-SHA2-128s',
    type: 'pqc',
    category: 'signing',
    keyBytes: 32,
    sigBytes: 7856,
    broken: false,
    nistLevel: 1,
    spec: 'draft-ietf-cose-sphincs-plus-10 (AKP key type)',
  },
  {
    name: 'SLH-DSA-SHAKE-128s',
    jose: 'SLH-DSA-SHAKE-128s',
    type: 'pqc',
    category: 'signing',
    keyBytes: 32,
    sigBytes: 7856,
    broken: false,
    nistLevel: 1,
    spec: 'draft-ietf-cose-sphincs-plus-10 (AKP key type)',
  },
  {
    name: 'ML-DSA-44 + ECDSA P-256 (composite)',
    jose: 'ML-DSA-44-ES256',
    type: 'composite',
    category: 'signing',
    keyBytes: 1377, // 1312 + 65 (uncompressed X9.62 P-256)
    sigBytes: 2492, // 2420 + up to 72 (DER Ecdsa-Sig-Value)
    broken: false,
    nistLevel: 2,
    spec: 'draft-ietf-jose-pq-composite-sigs-06 (Table 4)',
  },
  {
    name: 'ML-DSA-65 + ECDSA P-256 (composite)',
    jose: 'ML-DSA-65-ES256',
    type: 'composite',
    category: 'signing',
    keyBytes: 2017, // 1952 + 65
    sigBytes: 3381, // 3309 + up to 72
    broken: false,
    nistLevel: 3,
    spec: 'draft-ietf-jose-pq-composite-sigs-06 (Table 4)',
  },
  {
    name: 'ML-DSA-65 + ECDSA P-384 (composite)',
    jose: 'ML-DSA-65-ES384',
    type: 'composite',
    category: 'signing',
    keyBytes: 2049, // 1952 + 97 (uncompressed X9.62 P-384)
    sigBytes: 3413, // 3309 + up to 104 (DER Ecdsa-Sig-Value)
    broken: false,
    nistLevel: 3,
    spec: 'draft-ietf-jose-pq-composite-sigs-06 (Table 4)',
  },
  {
    name: 'ML-DSA-87 + ECDSA P-384 (composite)',
    jose: 'ML-DSA-87-ES384',
    type: 'composite',
    category: 'signing',
    keyBytes: 2689, // 2592 + 97 (uncompressed X9.62 P-384)
    sigBytes: 4731, // 4627 + up to 104
    broken: false,
    nistLevel: 5,
    spec: 'draft-ietf-jose-pq-composite-sigs-06 (Table 4)',
  },
  {
    name: 'ML-DSA-44 + Ed25519 (composite)',
    jose: 'ML-DSA-44-Ed25519',
    type: 'composite',
    category: 'signing',
    keyBytes: 1344, // 1312 + 32
    sigBytes: 2484, // 2420 + 64
    broken: false,
    nistLevel: 2,
    spec: 'draft-ietf-jose-pq-composite-sigs-06 (Table 4)',
  },
  {
    name: 'ML-DSA-65 + Ed25519 (composite)',
    jose: 'ML-DSA-65-Ed25519',
    type: 'composite',
    category: 'signing',
    keyBytes: 1984, // 1952 + 32
    sigBytes: 3373, // 3309 + 64
    broken: false,
    nistLevel: 3,
    spec: 'draft-ietf-jose-pq-composite-sigs-06 (Table 4)',
  },
  {
    name: 'ML-DSA-87 + Ed448 (composite)',
    jose: 'ML-DSA-87-Ed448',
    type: 'composite',
    category: 'signing',
    keyBytes: 2649, // 2592 + 57
    sigBytes: 4741, // 4627 + 114
    broken: false,
    nistLevel: 5,
    spec: 'draft-ietf-jose-pq-composite-sigs-06 (Table 4)',
  },
]

export const JOSE_KEY_AGREEMENT_ALGORITHMS: JOSEAlgorithm[] = [
  {
    name: 'ECDH-ES (P-256)',
    jose: 'ECDH-ES',
    type: 'classical',
    category: 'keyAgreement',
    keyBytes: 65,
    ctBytes: 0,
    broken: true,
  },
  // PQ JWE runs through HPKE Integrated Encryption (draft-ietf-jose-hpke-encrypt-22);
  // the `alg` codes are draft-ietf-jose-hpke-pq-pqt-02 §3. ctBytes = the HPKE
  // encapsulated secret carried as the JWE Encrypted Key.
  {
    name: 'ML-KEM-768 (HPKE)',
    jose: 'HPKE-12',
    type: 'pqc',
    category: 'keyAgreement',
    keyBytes: 1184,
    ctBytes: 1088,
    broken: false,
    nistLevel: 3,
    spec: 'draft-ietf-jose-hpke-pq-pqt-02 (Table 2)',
  },
  {
    name: 'ML-KEM-1024 (HPKE)',
    jose: 'HPKE-13',
    type: 'pqc',
    category: 'keyAgreement',
    keyBytes: 1568,
    ctBytes: 1568,
    broken: false,
    nistLevel: 5,
    spec: 'draft-ietf-jose-hpke-pq-pqt-02 (Table 2)',
  },
  {
    name: 'ML-KEM-768 + X25519 (HPKE, X-Wing)',
    jose: 'HPKE-9',
    type: 'composite',
    category: 'keyAgreement',
    keyBytes: 1216,
    ctBytes: 1120,
    broken: false,
    nistLevel: 3,
    spec: 'draft-ietf-jose-hpke-pq-pqt-02 (Table 1)',
  },
]

// ── Sample JWT Payload ──────────────────────────────────────────────────────

export const SAMPLE_JWT_PAYLOAD: Record<string, unknown> = {
  sub: '1234567890',
  name: 'Alice Engineer',
  iat: 1735689600,
  exp: 1735776000,
  iss: 'https://auth.example.com',
  aud: 'https://api.example.com',
  roles: ['developer', 'admin'],
}

// ── Sample JWTs ─────────────────────────────────────────────────────────────
//
// The three ML-DSA samples are the byte-exact JWS compact serializations
// from RFC 9964 Appendix A.1 ("JOSE" examples). They are generated from
// the all-zeros AKP seed and verify against the public key derived via
// FIPS 204 KeyGen(seed) — see acvp/cose-dilithium-11-jose-kat.json for
// the verifying public key bytes. The ES256 sample remains a synthetic
// example (no IETF PQC JWS classical baseline is published).

import joseKat from '@/data/acvp/cose-dilithium-11-jose-kat.json'

const kat = (joseKat as { vectors: { alg: string; jws: string }[] }).vectors
const findJws = (alg: string): string => kat.find((v) => v.alg === alg)?.jws ?? ''

export const SAMPLE_ES256_PUBLIC_JWK: JsonWebKey = {
  kty: 'EC',
  crv: 'P-256',
  x: '_hiu44acjC9fAsCWRIgmPV2Bx5Y-P_SH6GOPwXXiItk',
  y: 'xW79_-gM04zYFRbexo0qO1cbJeY1WtrLsBrdBq7B-9I',
}

export const SAMPLE_JWTS: Record<string, string> = {
  ES256:
    'eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFsaWNlIEVuZ2luZWVyIiwiaWF0IjoxNzM1Njg5NjAwLCJleHAiOjE3MzU3NzYwMDAsImlzcyI6Imh0dHBzOi8vYXV0aC5leGFtcGxlLmNvbSIsImF1ZCI6Imh0dHBzOi8vYXBpLmV4YW1wbGUuY29tIiwicm9sZXMiOlsiZGV2ZWxvcGVyIiwiYWRtaW4iXX0.cIIJErQBjyV327e5UYy-mFPzaLzL_nUwtbg4zBB5zSIzRe-nKwuziJc85KKDr6RxvY6cUO1jb8iUyccD1Uwf6Q',
  'ML-DSA-44': findJws('ML-DSA-44'),
  'ML-DSA-65': findJws('ML-DSA-65'),
  'ML-DSA-87': findJws('ML-DSA-87'),
}

// ── JOSE Header comparison data ─────────────────────────────────────────────

export interface JOSEHeaderComparison {
  field: string
  classical: string
  pqc: string
  notes: string
}

export const JOSE_HEADER_COMPARISONS: JOSEHeaderComparison[] = [
  {
    field: 'alg',
    classical: 'ES256',
    pqc: 'ML-DSA-65',
    notes: 'Algorithm identifier changes to PQC equivalent',
  },
  {
    field: 'typ',
    classical: 'JWT',
    pqc: 'JWT',
    notes: 'Token type remains unchanged',
  },
  {
    field: 'kid',
    classical: 'ec-key-2024',
    pqc: 'ml-dsa-key-2025',
    notes: 'Key ID references the PQC key',
  },
]

// ── Quantum vulnerability data ──────────────────────────────────────────────

export interface VulnerabilityEntry {
  algorithm: string
  jose: string
  type: string
  attack: string
  broken: boolean
  notes: string
}

export const VULNERABILITY_TABLE: VulnerabilityEntry[] = [
  {
    algorithm: 'RS256 (RSA-2048)',
    jose: 'RS256',
    type: 'Signing',
    attack: "Shor's algorithm",
    broken: true,
    notes: 'A CRQC running Shor would factor the modulus in polynomial time',
  },
  {
    algorithm: 'ES256 (ECDSA P-256)',
    jose: 'ES256',
    type: 'Signing',
    attack: "Shor's algorithm",
    broken: true,
    notes: 'A CRQC running Shor would solve the elliptic-curve discrete log',
  },
  {
    algorithm: 'EdDSA (Ed25519)',
    jose: 'EdDSA',
    type: 'Signing',
    attack: "Shor's algorithm",
    broken: true,
    notes: 'Same ECDLP vulnerability as ECDSA',
  },
  {
    algorithm: 'ECDH-ES (P-256)',
    jose: 'ECDH-ES',
    type: 'Key Agreement',
    attack: "Shor's algorithm",
    broken: true,
    notes: 'Recorded ECDH-ES traffic is exposed to harvest-now-decrypt-later',
  },
  {
    algorithm: 'ML-DSA-65',
    jose: 'ML-DSA-65',
    type: 'Signing',
    attack: 'None known',
    broken: false,
    notes: 'NIST Level 3, lattice-based (FIPS 204)',
  },
  {
    algorithm: 'ML-KEM-768 (HPKE)',
    jose: 'HPKE-12',
    type: 'Key Agreement',
    attack: 'None known',
    broken: false,
    notes: 'NIST Level 3, lattice-based (FIPS 203)',
  },
]

// ── OAuth 2.0 / OIDC migration data ────────────────────────────────────────

export interface OAuthMigrationItem {
  component: string
  description: string
  impact: string
  priority: 'high' | 'medium' | 'low'
}

export const OAUTH_MIGRATION_ITEMS: OAuthMigrationItem[] = [
  {
    component: 'Access Tokens (JWS)',
    description: 'Bearer tokens signed by the authorization server',
    impact:
      'ML-DSA-65 signatures increase token size from ~800 B to ~5 KB. May exceed a configured HTTP header limit: defaults differ by server (Apache httpd 8190 B per header field, nginx 8 KB per header buffer, Tomcat 8 KiB, Node.js 16 KiB) and proxies set their own.',
    priority: 'high',
  },
  {
    component: 'ID Tokens (JWS)',
    description: 'OpenID Connect identity assertions',
    impact:
      'Same size increase as access tokens. Frontend libraries must handle larger tokens in cookies/localStorage.',
    priority: 'high',
  },
  {
    component: 'DPoP Proofs (JWS)',
    description: 'Proof of possession for sender-constrained tokens (RFC 9449)',
    impact:
      'A DPoP-protected resource request carries the access token and a separately signed proof. The public JWK is inside the proof header: its base64url public key is included in JSON, and that complete header is base64url-encoded again. Use the worked full-proof measurement above for the actual serialized proof and both HTTP field lines; the 3,309 B signature alone is not the proof size.',
    priority: 'medium',
  },
  {
    component: 'JWKS Endpoints',
    description: 'JSON Web Key Sets published by the authorization server',
    impact:
      'ML-DSA public keys are 1,312–2,592 B (about 1.7–3.5 KB as base64url in an AKP JWK) vs 32–65 B for EdDSA/EC keys. JWKS payloads grow significantly during key rotation, when old and new keys are both published.',
    priority: 'medium',
  },
  {
    component: 'Client Authentication',
    description: 'private_key_jwt client assertions',
    impact:
      'private_key_jwt assertions are signed with the client key, so they grow with PQC and the server must verify ML-DSA. client_secret_jwt uses HMAC and is not affected by Shor.',
    priority: 'low',
  },
  {
    component: 'Token Introspection',
    description: 'Server-side token validation (RFC 7662)',
    impact:
      'Larger tokens increase network overhead. Consider opaque tokens with introspection as an alternative.',
    priority: 'low',
  },
]
