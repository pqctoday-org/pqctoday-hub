# Web Crypto & PQC

## Overview

The Web Crypto & PQC module covers post-quantum algorithms in browsers and JavaScript runtimes: the Web Cryptography API, what each runtime supports today, native first with a tested JavaScript fallback, and planning a web PQC change. Web applications meet post-quantum cryptography at three layers: the TLS connection, the platform's Web Cryptography API, and the application's own code. The lesson is about the second and third.

## Key Concepts

- **The connection layer.** RFC 10024 defines X25519MLKEM768, which combines X25519 with ML-KEM-768, as a hybrid key agreement for TLS 1.3. Firefox 132 added it as mlkem768x25519, and Google announced that Chrome 131 would move Chrome's hybrid key exchange from Kyber to ML-KEM. Apple says that in iOS 26, iPadOS 26, macOS Tahoe 26 and visionOS 26, TLS connections advertise hybrid, quantum-secure key exchange in TLS 1.3.
- **The Web Cryptography API.** A W3C Recommendation since 26 January 2017, for basic operations such as hashing, signing, verifying, encrypting and decrypting. Web Cryptography Level 2 was published as a First Public Working Draft on 22 April 2025; its `SubtleCrypto` interface holds the low-level methods.
- **Modern Algorithms.** "Modern Algorithms in the Web Cryptography API" is a Draft Community Group Report of the W3C WICG, dated 21 December 2026. It states that it is not a W3C Standard and is not on the W3C Standards Track. It adds ML-KEM, hybrid KEMs, ML-DSA, SLH-DSA and modern symmetric algorithms, the methods `encapsulateKey`, `encapsulateBits`, `decapsulateKey`, `decapsulateBits` and `getPublicKey`, and a static `supports()` check. The raw format for a private ML-KEM or ML-DSA key is its seed (`raw-seed`); `pkcs8` and `jwk` also work.
- **Runtime support.** The Chrome 155 beta announcement lists ML-KEM-768, ML-KEM-1024, ML-DSA-44, ML-DSA-65, ML-DSA-87, ChaCha20-Poly1305 and X-Wing, and Chrome 155 reached the Stable channel on 6 October 2026. Firefox 157 added ML-KEM to Web Crypto behind a preference that is on by default only in Nightly builds. Mozilla's standards position is neutral; WebKit says it is looking at ML-KEM, ML-DSA and SHA-3. Neither position is evidence of shipping. Node.js 24.7.0 added ML-KEM (`crypto.encapsulate()`, `crypto.decapsulate()`) and ML-DSA to `node:crypto`, and ML-KEM, ML-DSA, `getPublicKey()` and `SubtleCrypto.supports()` to its Web Cryptography API. The Node.js documentation marks the Modern Algorithms part of that API as under active development (experimental), and shows that `node:crypto` gained SLH-DSA in 24.8.0. Deno 2.9 (25 June 2026) implements ML-KEM-512/768/1024, ML-DSA-44/65/87 and all twelve SLH-DSA parameter sets in `crypto.subtle`. Bun 1.4 (20 August 2026) supports ML-DSA and ML-KEM, but not yet ML-KEM-512, SLH-DSA or the `node:crypto` encapsulate and decapsulate methods.
- **Native first, JavaScript fallback.** An application can check for the native algorithm first and load a JavaScript implementation only where it is missing. The webpqc project says its packages for FIPS 203, 204 and 205 use the native implementation when available and fall back to TypeScript otherwise. A fallback must match published test vectors (NIST ACVP, Wycheproof) byte for byte, because a round trip through the same code proves nothing; a cryptographic npm package also needs exact pins with lockfile integrity, `npm audit signatures` and `npm audit`.
- **Formats and sizes.** X-Wing is a general-purpose hybrid KEM of ML-KEM-768 and X25519 in an Internet-Draft for the CFRG, named `MLKEM768-X25519` in the Modern Algorithms draft; `draft-ietf-hpke-pq` adds post-quantum and hybrid algorithms to HPKE; RFC 9964 registers ML-DSA for JOSE and COSE. ML-KEM-768: encapsulation key 1,184 B, ciphertext 1,088 B (1,451 base64url characters). ML-DSA-65: public key 1,952 B, signature 3,309 B (4,412 base64url characters). RFC 6265 asks user agents to support at least 4,096 B per cookie; under rfc6265bis a cookie whose name and value exceed 4,096 B is ignored, so an ML-DSA-65 signature does not fit in a cookie.

## Workshop Activities

1. **Check Your Runtime** — ask your own browser, with `SubtleCrypto.supports()` or a throwaway key, which Modern Algorithms names it offers natively
2. **Native or Fallback, Same Result** — run the bundled ML-KEM-768 and ML-DSA-65 vectors (NIST ACVP and Wycheproof) through the native API and through a pinned JavaScript fallback, and SLH-DSA-SHAKE-128f through the fallback, byte for byte
3. **Size Check** — set ML-KEM-768, ML-DSA-65 and SLH-DSA-SHAKE-128f sizes, raw and as base64url, against the 4,096 B cookie limit

## Related Standards

- W3C Web Cryptography API (Recommendation, 2017) and Web Cryptography Level 2 (First Public Working Draft, 2025)
- WICG, Modern Algorithms in the Web Cryptography API (Draft Community Group Report, 21 December 2026)
- FIPS 203 (ML-KEM), FIPS 204 (ML-DSA)
- RFC 10024 (hybrid key agreement for TLS 1.3)
- RFC 6265 and draft-ietf-httpbis-rfc6265bis (cookies)
- X-Wing (draft-connolly-cfrg-xwing-kem), draft-irtf-cfrg-concrete-hybrid-kems (MLKEM768-X25519), draft-ietf-hpke-pq, RFC 9964 (ML-DSA for JOSE and COSE)
