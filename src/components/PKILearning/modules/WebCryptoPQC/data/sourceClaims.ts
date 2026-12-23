// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Where each factual statement in the reading sections comes from. Every source is a Library row
 * the lesson cites (content.ts), except the webpqc README, which the text attributes to the
 * project itself and never uses for a platform fact.
 */

export interface SourceClaim {
  id: string
  /** The reading section (manifest learnSections id) the statement is in. */
  section: string
  /** What the statement says, in short. */
  claim: string
  /** Library reference ids that state it. */
  sources: string[]
  /** For a statement attributed to a project, or the lesson's own guidance, rather than a Library source. */
  attributedTo?: string
}

export const SOURCE_CLAIMS: readonly SourceClaim[] = [
  {
    id: 'C1',
    section: 'three-layers-of-pqc-on-the-web',
    claim:
      'RFC 10024 defines X25519MLKEM768 for TLS 1.3; Firefox 132 added it (mlkem768x25519); Chrome 131 moved from Kyber to ML-KEM.',
    sources: [
      'RFC-10024',
      'Firefox-132-Release-Notes',
      'Google-Security-Blog-A-new-path-for-Kyber-on-the-web',
    ],
  },
  {
    id: 'C2',
    section: 'three-layers-of-pqc-on-the-web',
    claim:
      'Apple OS 26 releases advertise hybrid quantum-secure key exchange in TLS 1.3 and servers can select X25519MLKEM768.',
    sources: ['Apple-Support-122756-quantum-secure-encryption-in-TLS'],
  },
  {
    id: 'C3',
    section: 'web-cryptography-api-and-modern-algorithms',
    claim:
      'Web Cryptography API: W3C Recommendation 26 Jan 2017, basic operations; Level 2 First Public Working Draft 22 Apr 2025, SubtleCrypto.',
    sources: [
      'Web-Cryptography-API-W3C-Recommendation-2017',
      'Web-Cryptography-Level-2-W3C-Working-Draft',
    ],
  },
  {
    id: 'C4',
    section: 'web-cryptography-api-and-modern-algorithms',
    claim:
      'Modern Algorithms: WICG Draft CG Report 23 Oct 2026, not a W3C Standard nor on the Standards Track; algorithms, new methods, supports(), raw-seed.',
    sources: ['Modern-Algorithms-in-the-Web-Cryptography-API-WICG-draft'],
  },
  {
    id: 'C5',
    section: 'what-each-runtime-supports-today',
    claim:
      'The Chrome 155 beta post lists the post-quantum and other additions to Web Crypto; Chrome 155 reached Stable on 6 Oct 2026.',
    sources: ['Chrome-155-beta'],
  },
  {
    id: 'C6',
    section: 'what-each-runtime-supports-today',
    claim: "Mozilla's position is neutral; WebKit is looking at ML-KEM, ML-DSA and SHA-3.",
    sources: [
      'Mozilla-standards-position-modern-algorithms-in-Web-Cryptogr',
      'WebKit-standards-position-modern-algorithms-in-Web-Cryptogra',
    ],
  },
  {
    id: 'C7',
    section: 'what-each-runtime-supports-today',
    claim:
      'Node.js 24.7.0: ML-KEM via crypto.encapsulate/decapsulate, ML-DSA via sign/verify; ML-KEM, ML-DSA, getPublicKey and supports() in Web Crypto.',
    sources: ['Node-js-24-7-0-release-notes'],
  },
  {
    id: 'C8',
    section: 'what-each-runtime-supports-today',
    claim: 'Deno 2.9 (25 Jun 2026): ML-KEM, ML-DSA and all twelve SLH-DSA sets in crypto.subtle.',
    sources: ['Deno-2-9-release'],
  },
  {
    id: 'C9',
    section: 'what-each-runtime-supports-today',
    claim:
      'Bun 1.4 (20 Aug 2026): ML-DSA and ML-KEM; not ML-KEM-512, SLH-DSA or node:crypto encapsulate/decapsulate.',
    sources: ['Bun-1-4-release'],
  },
  {
    id: 'C11',
    section: 'native-first-javascript-fallback',
    claim:
      'webpqc provides FIPS 203/204/205 packages, uses native code when available and falls back to TypeScript, and publishes a weekly support page.',
    sources: [],
    attributedTo: 'webpqc README (the project describing itself)',
  },
  {
    id: 'C12',
    section: 'native-first-javascript-fallback',
    claim:
      'A fallback must match published NIST ACVP and Wycheproof vectors byte for byte; a round trip is not proof.',
    sources: [],
    attributedTo: "the lesson's own guidance, demonstrated by workshop step 2",
  },
  {
    id: 'C13',
    section: 'native-first-javascript-fallback',
    claim:
      'Supply-chain checks for a cryptographic npm package: exact pins with lockfile integrity, npm audit signatures, npm audit.',
    sources: [],
    attributedTo: "the lesson's own guidance, as applied to the pinned webpqc packages",
  },
  {
    id: 'C14',
    section: 'hybrid-kems-hpke-and-tokens',
    claim: 'ML-KEM-768 and ML-DSA-65 sizes and their base64url lengths (computed from FIPS sizes).',
    sources: ['FIPS 203', 'FIPS 204'],
  },
  {
    id: 'C15',
    section: 'hybrid-kems-hpke-and-tokens',
    claim:
      'RFC 6265: at least 4,096 B per cookie; rfc6265bis: name plus value over 4,096 B is ignored.',
    sources: [
      'RFC-6265-HTTP-State-Management-Mechanism',
      'draft-ietf-httpbis-rfc6265bis-Cookies-HTTP-State-Management',
    ],
  },
  {
    id: 'C16',
    section: 'hybrid-kems-hpke-and-tokens',
    claim: 'X-Wing (CFRG draft), HPKE post-quantum draft, RFC 9964 ML-DSA for JOSE and COSE.',
    sources: [
      'draft-connolly-cfrg-xwing-kem-11',
      'draft-irtf-cfrg-concrete-hybrid-kems-04',
      'draft-ietf-hpke-pq',
      'RFC-9964',
    ],
  },
]
