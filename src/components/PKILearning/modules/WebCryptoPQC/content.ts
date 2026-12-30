// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the WebCryptoPQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'web-crypto-pqc',
  version: '0.1.0',
  // lastReviewed is left unset: it is written together with the module's review record.
  lastEdited: '2026-12-29',

  standards: [
    getStandard('Modern-Algorithms-in-the-Web-Cryptography-API-WICG-draft'),
    getStandard('Web-Cryptography-API-W3C-Recommendation-2017'),
    getStandard('Web-Cryptography-Level-2-W3C-Working-Draft'),
    getStandard('Chrome-155-beta'),
    getStandard('Mozilla-standards-position-modern-algorithms-in-Web-Cryptogr'),
    getStandard('WebKit-standards-position-modern-algorithms-in-Web-Cryptogra'),
    getStandard('Apple-Support-122756-quantum-secure-encryption-in-TLS'),
    getStandard('Node-js-24-7-0-release-notes'),
    getStandard('Deno-2-9-release'),
    getStandard('Bun-1-4-release'),
    getStandard('RFC-6265-HTTP-State-Management-Mechanism'),
    getStandard('draft-ietf-httpbis-rfc6265bis-Cookies-HTTP-State-Management'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('RFC-10024'),
    getStandard('Firefox-132-Release-Notes'),
    getStandard('Google-Security-Blog-A-new-path-for-Kyber-on-the-web'),
    getStandard('draft-connolly-cfrg-xwing-kem-11'),
    getStandard('draft-irtf-cfrg-concrete-hybrid-kems-04'),
    getStandard('draft-ietf-hpke-pq'),
    getStandard('RFC-9964'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('Content-Security-Policy-script-src-directive'),
    getStandard('Crypto-getRandomValues-method-Web-APIs-MDN'),
    getStandard('RFC 10042'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
  ],

  algorithms: [
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('SLH-DSA-SHAKE-128f'),
    getAlgorithm('X25519'),
  ],

  deadlines: [],

  narratives: {
    overview:
      "Web applications meet post-quantum cryptography at three layers: the TLS connection (hybrid X25519MLKEM768, defined in RFC 10024), the platform Web Cryptography API, and the application's own code. The post-quantum algorithms for the Web Cryptography API are specified in the WICG Modern Algorithms draft, which is not a W3C Standard, and browsers and server runtimes support different subsets of it today.",
    keyConcepts:
      'The Modern Algorithms draft adds ML-KEM, hybrid KEMs, ML-DSA and SLH-DSA, the encapsulate and decapsulate methods, getPublicKey and a static supports() check; the raw format for private ML-KEM and ML-DSA keys is the seed (raw-seed). Native support differs: the Chrome 155 beta lists ML-KEM-768/1024 and ML-DSA-44/65/87 (Chrome 155 is now Stable), Firefox has ML-KEM in Web Crypto switched on only in Nightly builds, Mozilla is neutral, WebKit is looking at it, Node.js 24.7.0, Deno 2.9 and Bun 1.4 each support a different set. One pattern is native first with a JavaScript fallback; the fallback must match published NIST ACVP and Wycheproof vectors byte for byte and pass supply-chain checks. Sizes matter on the web: an ML-DSA-65 signature is 3,309 B, 4,412 characters of base64url, more than the 4,096 B a cookie name and value may use under rfc6265bis.',
    workshopSummary:
      'Check Your Runtime: ask your own browser which Modern Algorithms names it offers. Native or Fallback, Same Result: run the bundled ML-KEM-768 and ML-DSA-65 vectors through the native API and a pinned JavaScript fallback, and SLH-DSA-SHAKE-128f through the fallback, byte for byte. Size Check: set post-quantum key, ciphertext and signature sizes against the cookie limit.',
    relatedStandards:
      'W3C Web Cryptography API (2017 Recommendation) and Level 2 (2025 First Public Working Draft); WICG Modern Algorithms in the Web Cryptography API (Draft Community Group Report, 21 Dec 2026); FIPS 203, FIPS 204 and FIPS 205; RFC 10024 (hybrid key agreement for TLS 1.3); RFC 6265 and the rfc6265bis draft (cookies); X-Wing, HPKE post-quantum draft and RFC 9964 (ML-DSA for JOSE and COSE).',
  },
}
