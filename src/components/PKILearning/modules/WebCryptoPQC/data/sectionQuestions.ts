// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'hybrid-kems-hpke-and-tokens',
    id: 'ml-dsa-signatures-jwts-cookies-exceed-http',
    question: 'Will ML-DSA signatures in JWTs or cookies exceed HTTP header size limits?',
    answer: [
      'Yes, placing multi-kilobyte ML-DSA signatures inside JSON Web Tokens (JWTs) or browser cookies can exceed cookie and default HTTP header limits.',
      'RFC 9964 lists ML-DSA signatures from 2,420 to 4,627 bytes before base64url encoding, while RFC 6265 asks browsers to support at least 4,096 bytes per cookie.',
      'NGINX documentation states that a request header field larger than one buffer, 8 kilobytes by default, returns a 400 Bad Request error.',
      'To avoid oversized browser headers, RFC 10017 describes a Backend for Frontend pattern that keeps tokens on the server behind a cookie-based session.',
    ],
  },
  {
    section: 'hybrid-kems-hpke-and-tokens',
    id: 'x-wing-new-web-crypto-proposals-discussed',
    question:
      'What is X-Wing in the new Web Crypto proposals, and why is it discussed alongside ML-KEM?',
    answer: [
      'X-Wing is a hybrid key encapsulation mechanism combining classical X25519 with post-quantum ML-KEM-768, which the Web Crypto Modern Algorithms draft registers as MLKEM768-X25519.',
      'The IETF X-Wing draft aims to offer one concrete, simple hybrid choice suitable for most applications instead of many incompatible combinations.',
      'The WICG Modern Algorithms draft includes hybrid KEMs that combine ML-KEM with the classical curves P-256, X25519 or P-384.',
      'IETF hybrid KEM guidance explains that combining both algorithms protects against quantum attackers if ML-KEM holds and against classical attackers even if the newer post-quantum algorithm breaks.',
    ],
  },
  {
    section: 'native-first-javascript-fallback',
    id: 'you-configure-content-security-policy-headers-so',
    question:
      'How do you configure Content Security Policy headers so WebAssembly PQC runs without unsafe-eval?',
    answer: [
      "Add the 'wasm-unsafe-eval' source expression to the script-src directive of your Content-Security-Policy header and omit 'unsafe-eval'.",
      "MDN explains that if a page sets a Content Security Policy header without 'wasm-unsafe-eval' in script-src, browsers block WebAssembly from loading and executing.",
      "Unlike 'unsafe-eval', which permits both WebAssembly compilation and JavaScript eval, 'wasm-unsafe-eval' allows only WebAssembly compilation and instantiation.",
      "MDN also notes that including 'unsafe-eval' overrides any 'wasm-unsafe-eval' entry in the same policy.",
    ],
  },
  {
    section: 'native-first-javascript-fallback',
    id: 'old-kyber768-npm-packages-stop-matching-test',
    question:
      'Why did old Kyber768 npm packages stop matching test vectors after NIST published FIPS 203?',
    answer: [
      'Old Kyber768 packages fail FIPS 203 test vectors because NIST changed key generation, shared secret derivation, and input validation when finalizing Round 3 CRYSTALS-Kyber into ML-KEM.',
      'NIST FIPS 203 fixes the shared secret length to 256 bits, drops ciphertext hashing from shared secret derivation, and removes the initial hash of encapsulation randomness.',
      'FIPS 203 also adds explicit input checks, such as verifying that an encapsulation key decodes to valid integers without modular reductions.',
      'In addition, NIST added domain separation during key generation so a saved key seed for one security level cannot be misused for another.',
    ],
  },
  {
    section: 'native-first-javascript-fallback',
    id: 'you-feature-detect-native-ml-kem-web',
    question:
      'How do you feature-detect native ML-KEM in Web Crypto and dynamically load a JS or WebAssembly fallback?',
    answer: [
      "Guard the call with optional chaining like SubtleCrypto.supports?.('generateKey', 'ML-KEM-768'), and call dynamic import() to load a fallback module only when native support is missing.",
      'The WICG Modern Algorithms draft defines SubtleCrypto.supports(operation, algorithm, length) to return a boolean showing whether a browser supports that operation and algorithm.',
      'Its usage example uses SubtleCrypto.supports?.() so older browsers that lack the supports method evaluate safely without throwing an error.',
      'MDN explains that dynamic import() loads an ECMAScript module asynchronously and conditionally on demand so fallback code does not slow initial loading.',
    ],
  },
  {
    section: 'native-first-javascript-fallback',
    id: 'ml-dsa-signing-key-generation-run-web',
    question:
      'Should ML-DSA signing and key generation run in a Web Worker to avoid freezing the page?',
    answer: [
      'Running JavaScript or WebAssembly ML-DSA signing in a Web Worker prevents heavy computation from blocking the page interface, whereas native SubtleCrypto already runs asynchronously.',
      'MDN explains that Web Workers run scripts in a background thread so laborious processing does not block or slow down the main user interface thread.',
      'In contrast, the W3C Web Cryptography API specifies that native SubtleCrypto methods return a Promise and perform their cryptographic steps in parallel.',
      'MDN also notes that SubtleCrypto is available inside Web Workers when an application wants all cryptographic work isolated on a background thread.',
    ],
  },
  {
    section: 'planning-a-web-pqc-change',
    id: 'browser-application-choose-ml-dsa-over-slh',
    question:
      'When should a browser application choose ML-DSA over SLH-DSA for client-side digital signatures?',
    answer: [
      'Browser applications use lattice-based ML-DSA as the default choice for general client-side digital signatures, while hash-based SLH-DSA serves as a slower, larger backup.',
      'NIST designates ML-DSA (FIPS 204) as its primary digital signature standard and SLH-DSA (FIPS 205) as a backup built on different mathematics.',
      'The UK NCSC explains that SLH-DSA is unsuitable for general-purpose use because its signatures are large and much slower, fitting firmware or software signing instead.',
      'Google Chrome 155 and Microsoft Edge 155 ship native Web Cryptography API support for ML-DSA parameter sets 44, 65, and 87, without listing SLH-DSA.',
    ],
  },
  {
    section: 'three-layers-of-pqc-on-the-web',
    id: 'x25519mlkem768-real-post-quantum-security-just-placeholder',
    question: 'Is X25519MLKEM768 real post-quantum security or just a placeholder?',
    answer: [
      'X25519MLKEM768 provides real post-quantum confidentiality for TLS 1.3 key exchange rather than acting as a test placeholder.',
      'IETF RFC 10024 standardizes X25519MLKEM768 by combining classical X25519 elliptic-curve key exchange with ML-KEM-768, the post-quantum key encapsulation mechanism standardized in NIST FIPS 203.',
      'IETF RFC 9954 explains that hybrid key exchange combines multiple algorithms so the shared secret stays secure as long as at least one component remains unbroken.',
    ],
  },
  {
    section: 'three-layers-of-pqc-on-the-web',
    id: 'browser-post-quantum-tls-protect-webmail-end',
    question:
      'Does browser post-quantum TLS protect webmail and end-to-end encrypted file sharing from future decryption?',
    answer: [
      "No, browser post-quantum TLS only protects data in transit over the browser's network connection, not stored webmail or end-to-end encrypted files.",
      'Microsoft explains that browser post-quantum TLS protects only the connection to compatible services and organizations still need separate protections for data at rest and other protocols.',
      'Cloudflare notes that post-quantum protection to backend origin servers requires separate TLS support between an edge network and the origin server.',
      'For confidential webmail or cloud document storage, the W3C Web Cryptography use cases show that applications encrypt messages and files at the application layer before storing them.',
    ],
  },
  {
    section: 'web-cryptography-api-and-modern-algorithms',
    id: 'key-encapsulation-mechanism-like-ml-kem-web',
    question:
      'What is a Key Encapsulation Mechanism like ML-KEM, and why does Web Crypto need encapsulateKey instead of deriveBits?',
    answer: [
      "A Key Encapsulation Mechanism (KEM) like ML-KEM uses a recipient's public key to generate both a random shared secret and a ciphertext for the recipient to decapsulate.",
      'IETF RFC 9954 defines encapsulation as taking a public key to output a ciphertext and shared secret, while decapsulation uses the secret key and ciphertext to recover it.',
      'By contrast, MDN explains that SubtleCrypto.deriveBits() derives an array of bits from a base key and returns only an ArrayBuffer, with no ciphertext output.',
      'Therefore, the WICG Modern Algorithms draft adds encapsulateKey, which returns an EncapsulatedKey object containing both the sharedKey and the ciphertext.',
    ],
  },
  {
    section: 'web-cryptography-api-and-modern-algorithms',
    id: 'web-crypto-api-keep-ml-kem-private',
    question:
      'How does the Web Crypto API keep ML-KEM private keys non-extractable compared to raw keys in JavaScript memory?',
    answer: [
      'Web Crypto keeps a private key non-extractable by storing the key material inside browser-managed CryptoKey objects whose extractable flag blocks scripts from reading raw bytes.',
      'MDN documents that CryptoKey.extractable is a read-only boolean controlling whether scripts may extract the key through SubtleCrypto.exportKey() or SubtleCrypto.wrapKey().',
      'The W3C Web Cryptography API states that applications can perform cryptographic operations without accessing raw keying material, unlike JavaScript libraries holding key bytes in script memory.',
      'The W3C specification also clarifies that implementations choose how to store key material internally, with the rule strictly preventing direct exposure to JavaScript.',
    ],
  },
  {
    section: 'what-each-runtime-supports-today',
    id: 'versions-chrome-firefox-safari-edge-support-ml',
    question:
      'Which versions of Chrome, Firefox, Safari, and Edge support ML-KEM and ML-DSA natively in the Web Crypto API?',
    answer: [
      'Google Chrome 155 and Microsoft Edge 155 ship native Web Crypto support for ML-KEM and ML-DSA, while Firefox and Safari have no stable release support yet.',
      "Google's Chrome 155 beta announcement and Microsoft's Edge 155 release notes both list native Web Cryptography API support for ML-KEM (768, 1024) and ML-DSA (44, 65, 87).",
      'Mozilla tracks ML-KEM in Firefox 157 behind the dom.webcrypto.encapsulation.enabled preference and resolved its ML-DSA WebCrypto implementation bug for the Firefox 164 Nightly branch.',
      'Apple has not shipped native Safari support yet, with WebKit recording a neutral position on the draft while noting it is looking at implementing ML-KEM and ML-DSA.',
    ],
  },
  {
    section: 'what-each-runtime-supports-today',
    id: 'cloudflare-workers-deno-use-native-web-crypto',
    question:
      'Can Cloudflare Workers and Deno use native Web Crypto ML-KEM with browser clients today?',
    answer: [
      'Yes, both Cloudflare Workers and Deno support native Web Crypto (the standard JavaScript cryptography interface) for ML-KEM, a post-quantum key encapsulation mechanism for sharing secret keys.',
      'Cloudflare says Workers supports ML-KEM-768 and ML-KEM-1024 behind the webcrypto_modern_algorithms compatibility flag (an opt-in setting), and omits ML-KEM-512 because its cryptography library does not expose it.',
      'Deno says Deno 2.9 implements ML-KEM-512, ML-KEM-768, and ML-KEM-1024 in Web Crypto, while Google says Chrome 155 adds ML-KEM-768 and ML-KEM-1024.',
      'Cloudflare says libraries running across Workers, Deno, and browsers should check whether the interface is supported instead of assuming every runtime implements it.',
    ],
  },
]
