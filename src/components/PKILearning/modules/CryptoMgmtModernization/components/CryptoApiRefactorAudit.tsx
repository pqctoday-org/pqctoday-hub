// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Crypto API Refactor Audit (M7 / CSWP.39 Section 4.1)
 *
 * Security-architect + senior-developer-facing tool that audits an application's
 * crypto call sites and emits a refactor checklist. Maps to NIST CSWP 39
 * Section 4.1 (Using an API in a Crypto Library Application) and Fig.2 (the
 * canonical Application -> Protocol -> Crypto-API -> Provider stack).
 *
 * Crypto agility lives at the API boundary between the protocol implementation
 * and the provider. A runtime-selected algorithm helps when the dispatch
 * also enforces the profile and provider policy. This audit grades the
 * current agility state, recommends a refactor
 * phase, and emits language-specific call-site guidance.
 */
import {
  markSampleReport,
  CRYPTO_API_SAMPLE,
} from '@/components/PKILearning/common/executive/toolSamples'
import React, { useCallback, useMemo } from 'react'
import { Code2, ShieldCheck, ArrowRight } from 'lucide-react'
import { ArtifactBuilder } from '@/components/PKILearning/common/executive'
import type { ArtifactSection } from '@/components/PKILearning/common/executive'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'

// ─────────────────────────────────────────────────────────────────────────────
// Recommendation engine (pure function — testable in isolation)
// ─────────────────────────────────────────────────────────────────────────────

export interface CryptoApiInputs {
  /** server-side service / client SDK / embedded firmware / browser app / kernel module */
  applicationType: string
  /** Go / Java / .NET / Node.js / Python / Rust / C / C++ / JavaScript (browser) / Swift / Kotlin */
  language: string
  /** Multi-select of current crypto API surfaces in use. */
  currentCryptoApi: string[]
  /** Multi-select of providers in scope. */
  provider: string[]
  /** Multi-select of target PQC algorithm families. */
  targetAlgorithms: string[]
  /** small (<10) / medium (10-50) / large (50-200) / legacy-mass (>200). */
  callSiteCount: string
  /** agility-friendly / config-driven / partially-hardcoded / fully-hardcoded. */
  cryptoAgilityNow: string
  /** must-support / must-fail-closed / no-preference. */
  runtimeFallback: string
  /** Selected evidence in the fictional provider dispatch example. */
  fallbackEvidence?: string
  /** Editable narrative carried into the export. */
  refactorPlan: string
}

export interface CryptoApiRecommendation {
  refactorPhase: string
  rationale: string
  callSiteChecklist: string[]
  recommendedFacadePattern: string
  providerCompatNotes: string[]
  fallbackTest: string
  watchOuts: string[]
}

// ─────────────────────────────────────────────────────────────────────────────
// Refactor-phase classification
// ─────────────────────────────────────────────────────────────────────────────

function isLargeCallSiteCount(v: string): boolean {
  return v === 'large' || v === 'legacy-mass'
}

function classifyPhase(inputs: CryptoApiInputs): { phase: string; rationale: string } {
  const { cryptoAgilityNow, callSiteCount } = inputs

  if (cryptoAgilityNow === 'fully-hardcoded' && isLargeCallSiteCount(callSiteCount)) {
    return {
      phase: 'Phase 1 - Wrap, do not refactor',
      rationale:
        'A large fully-hardcoded surface cannot be refactored in one pass. Introduce a thin facade module that intercepts current calls and exposes algorithm-parameterized methods; migrate call sites incrementally behind that facade.',
    }
  }
  if (cryptoAgilityNow === 'fully-hardcoded') {
    return {
      phase: 'Phase 1 - Wrap, do not refactor',
      rationale:
        'Even a small fully-hardcoded surface benefits from a facade-first pattern; the call sites are few enough to migrate quickly, but introducing the abstraction first keeps the diff reviewable.',
    }
  }
  if (cryptoAgilityNow === 'partially-hardcoded') {
    return {
      phase: 'Phase 2 - Complete the facade',
      rationale:
        'A facade exists in places but is bypassed elsewhere. Find the remaining direct calls (grep + AST scan), route them through the facade, and add a CI guard that fails the build when direct provider APIs are imported outside the facade module.',
    }
  }
  if (cryptoAgilityNow === 'config-driven') {
    return {
      phase: 'Phase 3 - Add PQC algorithm IDs to config',
      rationale:
        'The facade is in place but the algorithm catalogue does not include PQC entries. Extend the config schema (algorithm name, parameter set, provider hint) and teach the facade to dispatch to the new providers.',
    }
  }
  return {
    phase: 'Phase 4 - Provider-compatibility test',
    rationale:
      'The app is agility-friendly today. Verify each provider for the exact operation and parameter set. Test the dispatch behavior when a required operation is unavailable.',
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Language-specific call-site checklists
// ─────────────────────────────────────────────────────────────────────────────

const UNIVERSAL_PATTERNS: string[] = [
  'Replace hardcoded algorithm names with run-time-selected algorithm parameters',
  'Push provider selection above the call sites (config or dependency injection) - the call site should not know whether the provider is software, HSM, TPM, or KMS',
  'Enforce the application policy at the facade before dispatch. Test loss of the primary provider and record the reason for the result.',
  'Centralize algorithm IDs (OIDs, IANA codepoints, JWA names) in one constant table - the facade reads from this table, never inlines literals',
  'Wrap the facade with a feature flag so a problematic algorithm can be hot-disabled without redeploy',
]

const LANGUAGE_CHECKLISTS: Record<string, string[]> = {
  Go: [
    'Grep for `crypto/rsa`, `crypto/ecdsa`, `crypto/ed25519` direct imports outside the facade package',
    'Replace `rsa.SignPKCS1v15` / `ecdsa.Sign` call sites with a `crypto.Signer` interface dispatched via the facade',
    'For PQC: use Go 1.24+ stdlib `crypto/mlkem` (`mlkem.DecapsulationKey768` / `DecapsulationKey1024`; `crypto/tls` enables `X25519MLKEM768` by default) for KEM, and wire an ML-DSA provider such as Cloudflare `circl/sign/mldsa` behind `crypto.Signer` (`liboqs-go` is prototyping-only, not production)',
    'Add a `golangci-lint` forbidigo rule banning direct `crypto/rsa` and `crypto/ecdsa` imports outside `internal/cryptofacade/`',
  ],
  Java: [
    'Grep for `Signature.getInstance("SHA256withRSA")`, `Cipher.getInstance("RSA/...")`, `KeyPairGenerator.getInstance("RSA")` literals',
    'Replace literal algorithm strings with config-driven dispatch: `Signature.getInstance(algorithmFromConfig)` and JEP 452 `javax.crypto.KEM.getInstance(kemFromConfig)` (do not force KEMs through legacy `Cipher.wrap`)',
    'Use built-in JDK 24+ / JDK 25 LTS `ML-KEM` (JEP 496) and `ML-DSA` (JEP 497), or register BouncyCastle (`BouncyCastleProvider` `"BC"` 1.79+ / `"BCFIPS"`, which consolidated FIPS 203/204/205 into the primary provider)',
    'Register `Security.addProvider(new BouncyCastleProvider())` (or `BouncyCastleFipsProvider` for FIPS 140-3 boundaries) once at startup so call sites stay provider-agnostic',
  ],
  '.NET': [
    'Grep for `RSA.Create`, `ECDsa.Create`, `RSACryptoServiceProvider`, `RSACng`, `ECDsaCng`, `ECDsaOpenSsl` direct call sites',
    'Wrap signing and KEM operations behind an `ICryptoFacade` factory — note that `.NET 10` `MLKem` and `MLDsa` are standalone `abstract IDisposable` classes (they do NOT inherit from `AsymmetricAlgorithm`)',
    'Target `.NET 10` native `MLKem` and `MLDsa` (plus `[Experimental]` `SlhDsa` and `CompositeMLDsa`), gating dispatch on `MLKem.IsSupported` / `MLDsa.IsSupported` (requires OpenSSL 3.5+ on Linux or PQC-capable Windows CNG); use `BouncyCastle.Cryptography` on `.NET 8/9`',
    'Pin algorithm identifiers (`MLKemAlgorithm.MLKem768`, `MLDsaAlgorithm.MLDsa65`) in a single constant table to prevent stringly-typed regressions',
  ],
  'Node.js': [
    'Grep for `crypto.sign("RSA-SHA256", ...)`, `crypto.createSign("RSA-SHA256")`, `crypto.publicEncrypt({...padding...})`',
    'Replace literal algorithm strings with a parameter; route through a facade module that re-exports `sign` / `verify` / `encapsulate` / `decapsulate`',
    'Node.js node:crypto added ML-DSA key generation and signing in v24.6.0, and ML-KEM key generation with encapsulate / decapsulate in v24.7.0; these need OpenSSL 3.5 or later. Check the deployed runtime and API stability before choosing the native provider; older targets need a separately evaluated compatible provider. Reference: [Node.js v24.7 crypto API](https://nodejs.org/download/release/v24.7.0/docs/api/crypto.html)',
    'Keep the facade async-only so future WASM-backed providers (browser parity) drop in without API changes',
  ],
  Python: [
    'Grep for `cryptography.hazmat.primitives.asymmetric.rsa`, `...asymmetric.ec`, `...asymmetric.ed25519` direct imports',
    'Replace `rsa.generate_private_key(...)` with `cryptofacade.generate_key(algorithm=cfg.algorithm)`',
    'For production PQC, verify `pyca/cryptography` wheels linked against OpenSSL 3.5+ or AWS-LC; treat `liboqs-python` and unmaintained `pqcrypto` wheels as prototyping-only, not production dependencies',
    'Add a `flake8-tidy-imports` or `ruff` banned-api rule forbidding direct `cryptography.hazmat.primitives.asymmetric.*` imports outside the facade package',
  ],
  Rust: [
    'Grep for direct `rsa`, `ed25519-dalek`, `p256`, `k256` crate references outside the facade module',
    'Define a `Signer` / `Verifier` / `Encapsulator` trait set and dispatch via `Box<dyn Signer>` or enum-backed trait adapters',
    'For production PQC, evaluate `aws-lc-rs` (FIPS-validated AWS-LC backing for `ML-KEM` and `rustls` hybrid TLS) or RustCrypto `ml-kem` / `ml-dsa` / `slh-dsa` crates (pin pre-1.0 versions carefully); keep `oqs` / `liboqs-rust` strictly for prototyping',
    'Add a `clippy::disallowed_types` / `cargo-deny` rule banning direct underlying crypto crate imports outside the facade crate',
  ],
  C: [
    'Replace deprecated `RSA_sign` / `EC_KEY_*` direct calls with `EVP_DigestSign` and `EVP_PKEY_encapsulate` / `EVP_PKEY_decapsulate`',
    'Use `EVP_PKEY_is_a(pkey, "ML-DSA-65")` rather than legacy `EVP_PKEY_id()` (which returns `EVP_PKEY_KEYMGMT` / `-1` for provider-managed PQC keys)',
    'OpenSSL 3.5 (April 2025) natively supports ML-KEM, ML-DSA and SLH-DSA (FIPS 203 / 204 / 205); pass `md = NULL` in `EVP_DigestSignInit_ex` for pure ML-DSA / SLH-DSA, check FIPS validation status separately, and use `oqs-provider` only on legacy pre-3.5 builds',
    'Audit every `EVP_sha256()` literal - pure ML-DSA hashes internally via SHAKE256 and rejects external digest pre-hashing unless HashML-DSA is explicitly selected',
  ],
  'C++': [
    'Replace deprecated `RSA_sign` / `EC_KEY_*` direct calls with `EVP_DigestSign` and `EVP_PKEY_encapsulate` / `EVP_PKEY_decapsulate`',
    'Wrap `EVP_PKEY*` handles in an RAII `CryptoFacade` class and dispatch with `EVP_PKEY_is_a()` rather than `EVP_PKEY_id()` (which returns `-1` for provider-managed PQC keys)',
    'OpenSSL 3.5 (April 2025) natively supports ML-KEM, ML-DSA and SLH-DSA (FIPS 203 / 204 / 205); pass `md = NULL` in `EVP_DigestSignInit_ex` for pure ML-DSA / SLH-DSA, check FIPS validation status separately, and use `oqs-provider` only on legacy pre-3.5 builds',
    'Audit every `EVP_sha256()` literal - pure ML-DSA hashes internally via SHAKE256 and rejects external digest pre-hashing unless HashML-DSA is explicitly selected',
  ],
  'JavaScript (browser)': [
    'Grep for `window.crypto.subtle.sign({ name: "RSASSA-PKCS1-v1_5" }, ...)` and other literal-algorithm subtle calls',
    'Replace literal algorithm specifiers with a parameter; encapsulate the `subtle` calls in a single `webCryptoFacade` module',
    'Web Crypto has NO native ML-KEM / ML-DSA support yet - bridge to a WASM-bundled liboqs build for PQC operations',
    'Plan for a future drop-in switch when browser vendors ship native PQC: the facade should keep the same shape',
  ],
  Swift: [
    'Grep for `SecKeyCreate*`, `SecKeyRawSign`, `CryptoKit` `P256.Signing.PrivateKey` direct uses',
    'Wrap with a `CryptoFacade` protocol; the rest of the app speaks the protocol, not the underlying framework',
    'CryptoKit provides MLDSA65 and MLKEM768 on iOS 26 and macOS 26 or later. Gate their use on the deployment target and runtime availability; older supported systems need a separately evaluated compatible provider. References: [MLDSA65](https://developer.apple.com/documentation/cryptokit/mldsa65) and [MLKEM768](https://developer.apple.com/documentation/cryptokit/mlkem768)',
    'Use `SecKey` attribute parameterization rather than hardcoding `kSecAttrKeyType` values',
  ],
  Kotlin: [
    'Grep for direct JCA calls (`Signature.getInstance`, `KeyPairGenerator.getInstance`) outside the facade module',
    'Define a `CryptoFacade` interface and inject the provider via Dagger / Hilt',
    'For PQC on Android use BouncyCastle PQC; the facade picks `BC` or `BCPQC` at register time',
    'Pin algorithm names to a `sealed class` enumeration to keep the type system honest',
  ],
}

function getLanguageChecklist(language: string): string[] {
  // eslint-disable-next-line security/detect-object-injection
  return LANGUAGE_CHECKLISTS[language] ?? []
}

// ─────────────────────────────────────────────────────────────────────────────
// Facade pattern selection
// ─────────────────────────────────────────────────────────────────────────────

function pickFacadePattern(language: string): string {
  switch (language) {
    case 'Go':
      return 'Define a `package crypto` facade with `Sign(algo, key, msg)` / `Verify(algo, key, msg, sig)` / `Encapsulate(algo, pub)` exported functions; the rest of the codebase imports only this package.'
    case 'Java':
      return 'Define a `CryptoFacade` class with static methods; back it with a registered JCA provider chain (BouncyCastle PQC + JDK).'
    case '.NET':
      return 'Define an `ICryptoFacade` interface with `Sign` / `Verify` / `Encapsulate` / `Decapsulate`; ship it as a separate assembly so the call sites cannot transitively pull `System.Security.Cryptography` provider types.'
    case 'Node.js':
      return 'Export an async `cryptoFacade` module from a single file; the rest of the codebase imports only this module - no direct `require("crypto")` outside it.'
    case 'Python':
      return 'Define a `cryptofacade` package with `sign(algorithm, key, msg)` etc.; gate `cryptography.hazmat.primitives` imports behind it via lint.'
    case 'Rust':
      return 'Define a `crypto-facade` crate with `Signer` / `Verifier` / `Encapsulator` traits; the rest of the workspace depends only on this crate.'
    case 'C':
    case 'C++':
      return 'Define a `crypto_facade.h` / `crypto_facade.cpp` translation unit with `crypto_sign(ctx, algo, msg)` etc.; ban direct `<openssl/evp.h>` includes outside this TU via a clang-tidy rule.'
    case 'JavaScript (browser)':
      return 'Define a `webCryptoFacade.ts` module that wraps `window.crypto.subtle` and a WASM-liboqs adapter; routes by algorithm.'
    case 'Swift':
      return 'Define a `CryptoFacade` protocol with `sign` / `verify` / `encapsulate` requirements; select CryptoKit PQC APIs on supported OS versions and a separately evaluated compatible provider when older deployment targets require one.'
    case 'Kotlin':
      return 'Define a `CryptoFacade` interface; inject the JCA / BouncyCastle PQC implementation via DI.'
    default:
      return 'Define a `CryptoFacade` abstraction in your language idiom with `sign` / `verify` / `encapsulate` / `decapsulate` entry points; the rest of the codebase imports only this abstraction.'
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Provider compatibility notes
// ─────────────────────────────────────────────────────────────────────────────

const PROVIDER_NOTES: Record<string, string> = {
  software:
    'Software providers: OpenSSL 3.5 (April 2025) natively supports ML-KEM, ML-DSA and SLH-DSA; earlier versions needed the external Open Quantum Safe provider (oqs-provider); check FIPS validation status separately. Other examples, from the notes of this module: BouncyCastle PQC `org.bouncycastle.pqc.crypto.*`; .NET 10+ `MLDsa` / `MLKem` types.',
  // Re-stated 2026-08-12 against the proof-gated migrate catalog rather than
  // from vendor advisories. The previous text was stale in the direction that
  // costs a reader most — it steered them AWAY from the vendors that ship:
  // Thales Luna was described as "on roadmap" when the catalog records native
  // ML-KEM/ML-DSA in firmware v7.9+, and Entrust was named by a legacy product
  // ("nCipher Connect+") rather than nShield, whose catalog entry lists all 12
  // SLH-DSA parameter sets natively via PKCS#11 — directly contradicting the
  // old closing line that "SLH-DSA support is thinner". The AWS CloudHSM
  // PKCS#11 caveat DID match the catalog and is kept.
  hsm: 'HSM providers: Thales Luna ships native ML-KEM (FIPS 203) and ML-DSA (FIPS 204) in firmware v7.9+, plus LMS/HSS (SP 800-208). Entrust nShield supports ML-DSA 44/65/87 through PKCS#11 (Security World v13.9 STS Release 1, firmware v13.8 or greater), ML-KEM 512/768/1024 (STS Release 2, firmware v13.8.3 or greater) and SLH-DSA with all 12 parameter sets (STS Release 3), each with the PostQuantum feature enabled. AWS CloudHSM exposes ML-DSA-44/65/87 only through vendor-defined PKCS#11 mechanisms (CKM_CLOUDHSM_ML_DSA; its library is PKCS#11 v2.40) and offers no ML-KEM. Check each vendor for PKCS#11 v3.2 mechanism IDs, and check the /migrate catalog rather than a vendor advisory — this guidance is only as fresh as that data.',
  tpm: 'TPM providers: TCG\'s news of 22 March 2026 announces its Trusted Platform Module 2.0 v185 specification, which includes support for ML-KEM (including Endorsement Keys) and ML-DSA (including Attestation Keys). TCG says full industry migration to post quantum "will take some time".',
  kms: "KMS-backed providers: AWS KMS offers ML-DSA signing keys (GA June 2025), ML-KEM keys (ML_KEM_512, ML_KEM_768, ML_KEM_1024, from 26 October 2026) and hybrid post-quantum TLS on its endpoints (AWS lists the China Regions and the FIPS endpoints in AWS GovCloud (US) as exceptions). Google Cloud KMS release notes of 16 July 2026 list ML-DSA and SLH-DSA signing in General Availability, and its algorithm tables list the software protection level for the PQC signing and KEM algorithms. Check Azure Key Vault's own documentation. Verify region availability and pricing before pinning.",
  accelerator:
    "Hardware accelerators (Intel QAT, AWS Nitro): no vendor page held for this module states PQC acceleration, so check each vendor's documentation. Fall back to software for PQC paths.",
  browser:
    'Browser TPM / secure element providers: WebAuthn / Passkey ecosystem is RSA / ECDSA only; PQC for WebAuthn is in IETF draft. No native PQC in browsers today - WASM bridge required.',
}

function getProviderNotes(providers: string[]): string[] {
  const out: string[] = []
  for (const p of providers) {
    // eslint-disable-next-line security/detect-object-injection
    const note = PROVIDER_NOTES[p]
    if (note) out.push(note)
  }
  return out
}

// ─────────────────────────────────────────────────────────────────────────────
// Watch-outs
// ─────────────────────────────────────────────────────────────────────────────

// Per-API migration notes — the `currentCryptoApi` input (which used to be
// collected but never affect the output) now adds the relevant note per API.
const CURRENT_API_NOTES: Record<string, string> = {
  'openssl-evp':
    'OpenSSL EVP (3.x): use EVP_PKEY_is_a() instead of legacy EVP_PKEY_id() (provider-managed PQC keys return EVP_PKEY_KEYMGMT / -1), EVP_PKEY_encapsulate / EVP_PKEY_decapsulate for ML-KEM, and md=NULL in EVP_DigestSignInit_ex for pure ML-DSA / SLH-DSA.',
  'openssl-legacy':
    'OpenSSL legacy RSA_* / EC_* direct calls have no PQC path - migrate to the EVP_PKEY high-level API first, then add ML-KEM / ML-DSA.',
  boringssl:
    'BoringSSL has no stable external API contract (it tracks Chrome/Android) - pin a snapshot and re-test PQC support on every update.',
  libsodium:
    'libsodium: exposes opinionated classical primitives (X25519, Ed25519) with no general FIPS 203/204/205 API - wrap behind your facade and pair with an ML-KEM / ML-DSA provider for hybrid or PQC transitions.',
  'web-crypto':
    'Web Crypto API has no standardized PQC algorithms yet - use a vetted WASM crypto library until the WebCrypto PQC additions land.',
  'jce-provider':
    'JCA / JCE provider: adopt javax.crypto.KEM (JEP 452) for encapsulation rather than Cipher.wrap; JDK 24+ / 25 LTS adds native ML-KEM (JEP 496) and ML-DSA (JEP 497), or register BouncyCastle ("BC" 1.79+ / "BCFIPS").',
  pkcs11:
    'PKCS#11: target v3.2 for ML-KEM / ML-DSA mechanisms - older tokens will not expose PQC mechanisms.',
  bouncycastle:
    'BouncyCastle: BC 1.79+ consolidated FIPS 203/204/205 into the primary "BC" provider; use the BC-FIPS build when an Active FIPS 140-3 module boundary is required.',
  'dotnet-syscrypto':
    '.NET: MLKem and MLDsa are native standalone IDisposable types in .NET 10 (not AsymmetricAlgorithm subclasses) - check IsSupported at runtime; on .NET 8/9 use BouncyCastle.Cryptography.',
  'kms-backed':
    'KMS-backed: AWS KMS (ML-DSA GA June 2025, ML-KEM Oct 2026) and Google Cloud KMS (ML-DSA / SLH-DSA GA July 2026) already ship PQC key types — verify region availability, protection level (software vs HSM), and Azure Key Vault status rather than assuming parity across clouds.',
  'proprietary-hsm':
    'Proprietary HSM SDK: PQC needs vendor firmware inside an Active FIPS 140-3 CMVP-validated module covering those algorithms — not ACVP/CAVP-only listings or FIPS 140-2 (moved to the CMVP Historical List in September 2026).',
  'hand-rolled':
    'Hand-rolled crypto is the highest-risk surface - replace it with a vetted library exposing a swappable provider before adding PQC.',
}

function computeWatchOuts(inputs: CryptoApiInputs): string[] {
  const out: string[] = []

  // Per-API notes for the selected current crypto API(s).
  for (const api of inputs.currentCryptoApi) {
    const note = CURRENT_API_NOTES[api]
    if (note) out.push(note)
  }

  if (inputs.cryptoAgilityNow === 'fully-hardcoded' && inputs.callSiteCount === 'legacy-mass') {
    out.push(
      'Fully-hardcoded with > 200 call sites: plan for a 6-12 month refactor minimum. Stage the work behind a feature flag and ship incremental PRs.'
    )
  }
  if (inputs.applicationType === 'embedded firmware') {
    out.push(
      'Embedded firmware: flash budget matters, and code size depends on the implementation, compiler and target chip. Measure each algorithm on the target chip before committing.'
    )
  }
  if (inputs.applicationType === 'browser app') {
    out.push(
      'Browser app: Web Crypto API has NO native PQC support. A WASM bridge to liboqs (or similar) is required; budget for the 1-2 MB WASM payload and worker-thread isolation.'
    )
  }
  if (inputs.applicationType === 'kernel module / driver') {
    out.push(
      'Kernel space: provider APIs differ (Linux Kernel Crypto API, BSD opencrypto). Refactor inside the kernel facade equivalent; userspace facade patterns do not transfer.'
    )
  }
  if (inputs.targetAlgorithms.some((a) => /ML-KEM/.test(a))) {
    out.push(
      'ML-KEM (FIPS 203): audit fixed 32/64-byte ECDH buffer assumptions (ML-KEM-768 encapsulation key is 1184 B, ciphertext 1088 B) and never branch on decapsulation failure (preserve implicit rejection).'
    )
  }
  if (inputs.targetAlgorithms.some((a) => /ML-DSA/.test(a))) {
    out.push(
      'ML-DSA (FIPS 204): signatures grow to 2420-4627 B and pure ML-DSA hashes messages internally - remove external SHA-256 pre-hashing at call sites unless HashML-DSA is explicitly required.'
    )
  }
  if (inputs.targetAlgorithms.some((a) => /LMS|HSS/.test(a))) {
    out.push(
      'LMS / HSS (NIST SP 800-208): stateful hash-based signing requires hardware/HSM-enforced monotonic counter persistence; cloning VM or container state causes catastrophic one-time signature reuse.'
    )
  }
  if (inputs.targetAlgorithms.some((a) => /\bHQC\b/.test(a))) {
    out.push(
      'HQC: selected by NIST (March 2025) as the code-based backup KEM, with final FIPS publication still in progress - gate behind an experimental feature flag and budget ~4.4 KiB ciphertexts at Category 1.'
    )
  }
  if (inputs.targetAlgorithms.some((a) => /hybrid/i.test(a))) {
    out.push(
      'Hybrid pairings: use standardized combiners and domain-separated key schedules (NIST SP 800-227, RFC 10024 for TLS 1.3, RFC 10073/10082 for X.509/CMS) rather than ad-hoc dual-call concatenation.'
    )
  }
  if (
    inputs.targetAlgorithms.some((a) => /SLH-DSA/.test(a)) &&
    inputs.applicationType === 'embedded firmware'
  ) {
    out.push(
      'SLH-DSA on embedded: signature size 7-50 KiB; verify your over-the-air update budget and any signed-record-in-flash store.'
    )
  }
  if (inputs.targetAlgorithms.some((a) => /Falcon|FN-DSA/.test(a))) {
    out.push(
      'Falcon / FN-DSA: signing requires floating-point or constant-time integer arithmetic. Embedded chips without FPU need the integer variant - validate before adopting.'
    )
  }

  // Always emit the API-boundary reminder (echoes CSWP-39 §4.1).
  out.push(
    'CSWP-39 Section 4.1 reminder: crypto agility lives at the API boundary. Keep the facade narrow, well-documented, and the only path between the application and the provider.'
  )

  return out
}

// ─────────────────────────────────────────────────────────────────────────────
// Public engine entry
// ─────────────────────────────────────────────────────────────────────────────

const FALLBACK_EVIDENCE_OPTIONS = [
  { value: 'unverified', label: 'No matching approval supplied' },
  { value: 'equivalent', label: 'ML-DSA-65 signing in the approved boundary' },
  { value: 'wrong-profile', label: 'ML-DSA-44 signing in the approved boundary' },
  { value: 'wrong-boundary', label: 'ML-DSA-65 signing outside the approved boundary' },
]

function checkFallback(inputs: CryptoApiInputs): string {
  if (inputs.runtimeFallback === 'must-fail-closed') {
    return 'Reject the signing request under the selected fail-closed policy.'
  }
  if (inputs.runtimeFallback !== 'must-support') {
    return 'Hold the signing request until the owner records a fallback policy.'
  }
  switch (inputs.fallbackEvidence) {
    case 'equivalent':
      return 'Route the signing request to the approved ML-DSA-65 alternate in this sample.'
    case 'wrong-profile':
      return 'Reject the signing request. The alternate offers ML-DSA-44, while the request requires ML-DSA-65.'
    case 'wrong-boundary':
      return 'Reject the signing request. The alternate is outside the approved key handling boundary.'
    default:
      return 'Reject the signing request. The alternate lacks matching operation, profile and boundary evidence.'
  }
}

/**
 * Audit an application's crypto API surface and emit a refactor plan.
 * Pure function — no React, no state, no I/O. Unit-tested directly.
 */
export function auditCryptoApi(inputs: CryptoApiInputs): CryptoApiRecommendation {
  const { phase, rationale } = classifyPhase(inputs)
  const universal = [...UNIVERSAL_PATTERNS]
  const langSpecific = getLanguageChecklist(inputs.language)
  const checklist = universal.concat(langSpecific)
  const facade = pickFacadePattern(inputs.language)
  const provNotes = getProviderNotes(inputs.provider)
  const watchOuts = computeWatchOuts(inputs)

  return {
    refactorPhase: phase,
    rationale,
    callSiteChecklist: checklist,
    recommendedFacadePattern: facade,
    providerCompatNotes: provNotes,
    fallbackTest: checkFallback(inputs),
    watchOuts,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CSWP-39 Section 4 quote (sanitized to ASCII) — two verbatim sentences from
// the Section 4 introduction (opening and closing sentences of that intro,
// separated by several other sentences), joined with an ellipsis rather than
// presented as one contiguous quotation. Note: this text precedes the 4.1
// subsection heading, so it is cited as Section 4, not 4.1.
// ─────────────────────────────────────────────────────────────────────────────

export const CSWP39_41_QUOTE =
  'A cryptographic application programming interface (crypto API) separates the implementation of applications that use cryptographic algorithms (e.g., email and web apps) from implementation of the cryptographic algorithms themselves. [...] To achieve crypto agility, system designers must introduce mechanisms that simplify the replacement of cryptographic algorithms in software, libraries, hardware, firmware, and infrastructures.'

// ─────────────────────────────────────────────────────────────────────────────
// Wizard section definitions
// ─────────────────────────────────────────────────────────────────────────────

const SECTIONS: ArtifactSection[] = [
  {
    id: 'stackInventory',
    title: 'Step 1 - Stack inventory',
    description:
      'Tell the audit engine what the application looks like today - language, providers, and the API surface in use.',
    fields: [
      {
        id: 'applicationType',
        label: 'Application type',
        type: 'select',
        options: [
          {
            value: 'server-side service',
            label: 'Server-side service (Go / Java / Node / .NET / Python / Rust)',
          },
          { value: 'client SDK', label: 'Client SDK (mobile / desktop)' },
          { value: 'embedded firmware', label: 'Embedded firmware (C / C++ / Rust)' },
          { value: 'browser app', label: 'Browser app (Web Crypto API)' },
          { value: 'kernel module / driver', label: 'Kernel module / driver' },
        ],
        defaultValue: 'server-side service',
      },
      {
        id: 'language',
        label: 'Primary language',
        type: 'select',
        options: [
          { value: 'Go', label: 'Go' },
          { value: 'Java', label: 'Java' },
          { value: '.NET', label: '.NET' },
          { value: 'Node.js', label: 'Node.js' },
          { value: 'Python', label: 'Python' },
          { value: 'Rust', label: 'Rust' },
          { value: 'C', label: 'C' },
          { value: 'C++', label: 'C++' },
          { value: 'JavaScript (browser)', label: 'JavaScript (browser)' },
          { value: 'Swift', label: 'Swift' },
          { value: 'Kotlin', label: 'Kotlin' },
        ],
        defaultValue: 'Go',
      },
      {
        id: 'currentCryptoApi',
        label: 'Current crypto API(s) in use',
        type: 'checklist',
        options: [
          { value: 'openssl-evp', label: 'OpenSSL (libcrypto / EVP)' },
          { value: 'boringssl', label: 'BoringSSL' },
          { value: 'openssl-legacy', label: 'OpenSSL legacy RSA_* / EC_* direct' },
          { value: 'libsodium', label: 'libsodium' },
          { value: 'bouncycastle', label: 'BouncyCastle' },
          { value: 'dotnet-syscrypto', label: '.NET System.Security.Cryptography' },
          { value: 'web-crypto', label: 'Web Crypto API' },
          { value: 'jce-provider', label: 'JCE provider' },
          { value: 'pkcs11', label: 'PKCS#11' },
          { value: 'kms-backed', label: 'KMS-backed (AWS KMS / GCP KMS / Azure Key Vault)' },
          { value: 'proprietary-hsm', label: 'Proprietary HSM SDK' },
          { value: 'hand-rolled', label: 'Hand-rolled crypto' },
        ],
        defaultValue: ['openssl-evp'],
      },
      {
        id: 'provider',
        label: 'Provider(s) in scope',
        type: 'checklist',
        options: [
          { value: 'software', label: 'Software (any of the libs above)' },
          { value: 'hsm', label: 'HSM (Thales Luna / Entrust nShield / AWS CloudHSM / etc.)' },
          { value: 'tpm', label: 'TPM' },
          { value: 'kms', label: 'KMS-backed' },
          { value: 'accelerator', label: 'Hardware accelerator (Intel QAT / AWS Nitro)' },
          { value: 'browser', label: 'Browser TPM / secure element' },
        ],
        defaultValue: ['software'],
      },
    ],
  },
  {
    id: 'refactorScope',
    title: 'Step 2 - Refactor scope',
    description:
      'Pick the PQC target algorithms, estimate how many call sites are affected, and grade your current crypto-agility state.',
    fields: [
      {
        id: 'targetAlgorithms',
        label: 'Target PQC algorithms',
        type: 'checklist',
        options: [
          { value: 'ML-KEM', label: 'ML-KEM (FIPS 203 KEM)' },
          { value: 'ML-DSA', label: 'ML-DSA (FIPS 204 signature)' },
          { value: 'SLH-DSA', label: 'SLH-DSA (FIPS 205 signature)' },
          { value: 'HQC', label: 'HQC (KEM)' },
          { value: 'Falcon/FN-DSA', label: 'Falcon / FN-DSA (signature)' },
          { value: 'LMS/HSS', label: 'LMS / HSS (stateful hash-based signature)' },
          { value: 'hybrid', label: 'Hybrid pairings (traditional + PQC)' },
        ],
        defaultValue: ['ML-KEM', 'ML-DSA'],
      },
      {
        id: 'callSiteCount',
        label: 'Approximate call-site count',
        type: 'select',
        options: [
          { value: 'small', label: '< 10 call sites' },
          { value: 'medium', label: '10 - 50 call sites' },
          { value: 'large', label: '50 - 200 call sites' },
          { value: 'legacy-mass', label: '> 200 call sites (legacy mass)' },
        ],
        defaultValue: 'medium',
      },
      {
        id: 'cryptoAgilityNow',
        label: 'Crypto-agility state today',
        type: 'select',
        options: [
          {
            value: 'agility-friendly',
            label: 'Agility-friendly facade (algorithm is a runtime parameter)',
          },
          {
            value: 'config-driven',
            label: 'Config-driven (algorithm name in config, providers still hardcoded)',
          },
          {
            value: 'partially-hardcoded',
            label: 'Partially hardcoded (some sites call provider-specific APIs)',
          },
          {
            value: 'fully-hardcoded',
            label: 'Fully hardcoded (RSA / ECDSA specific calls everywhere)',
          },
        ],
        defaultValue: 'partially-hardcoded',
      },
      {
        id: 'runtimeFallback',
        label: 'Runtime fallback policy',
        type: 'select',
        options: [
          {
            value: 'must-support',
            label: 'Use an approved alternate for the same operation and profile',
          },
          { value: 'must-fail-closed', label: 'Must fail closed (no fallback acceptable)' },
          { value: 'no-preference', label: 'Policy undecided' },
        ],
        defaultValue: 'must-support',
      },
      {
        id: 'fallbackEvidence',
        label: 'Alternate provider evidence',
        type: 'select',
        options: FALLBACK_EVIDENCE_OPTIONS,
        defaultValue: 'unverified',
      },
    ],
  },
  {
    id: 'plan',
    title: 'Step 3 - Refactor plan (editable)',
    description:
      'Edit the narrative carried into the exported audit. The audit checklist, facade pattern, and watch-outs are generated automatically.',
    fields: [
      {
        id: 'refactorPlan',
        label: 'Refactor plan narrative',
        type: 'textarea',
        placeholder:
          'e.g., We will introduce an `internal/cryptofacade` package over the next two quarters, migrate the top-20 RSA/ECDSA call sites first, and gate direct `crypto/rsa` imports with a forbidigo lint rule. ML-KEM-768 via Go stdlib `crypto/mlkem` + ML-DSA-65 via Cloudflare `circl/sign/mldsa` behind the facade.',
      },
    ],
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Markdown preview
// ─────────────────────────────────────────────────────────────────────────────

const APPLICATION_TYPE_LABELS: Record<string, string> = {
  'server-side service': 'Server-side service',
  'client SDK': 'Client SDK (mobile / desktop)',
  'embedded firmware': 'Embedded firmware',
  'browser app': 'Browser app',
  'kernel module / driver': 'Kernel module / driver',
}

const CURRENT_API_LABELS: Record<string, string> = {
  'openssl-evp': 'OpenSSL (libcrypto / EVP)',
  boringssl: 'BoringSSL',
  'openssl-legacy': 'OpenSSL legacy RSA_* / EC_* direct',
  libsodium: 'libsodium',
  bouncycastle: 'BouncyCastle',
  'dotnet-syscrypto': '.NET System.Security.Cryptography',
  'web-crypto': 'Web Crypto API',
  'jce-provider': 'JCE provider',
  pkcs11: 'PKCS#11',
  'kms-backed': 'KMS-backed',
  'proprietary-hsm': 'Proprietary HSM SDK',
  'hand-rolled': 'Hand-rolled crypto',
}

const PROVIDER_LABELS: Record<string, string> = {
  software: 'Software',
  hsm: 'HSM',
  tpm: 'TPM',
  kms: 'KMS-backed',
  accelerator: 'Hardware accelerator',
  browser: 'Browser TPM / secure element',
}

const AGILITY_LABELS: Record<string, string> = {
  'agility-friendly': 'Agility-friendly facade',
  'config-driven': 'Config-driven',
  'partially-hardcoded': 'Partially hardcoded',
  'fully-hardcoded': 'Fully hardcoded',
}

const CALL_SITE_LABELS: Record<string, string> = {
  small: '< 10 call sites',
  medium: '10 - 50 call sites',
  large: '50 - 200 call sites',
  'legacy-mass': '> 200 call sites (legacy mass)',
}

const FALLBACK_LABELS: Record<string, string> = {
  'must-support': 'Use an approved alternate for the same operation and profile',
  'must-fail-closed': 'Must fail closed',
  'no-preference': 'Policy undecided',
}

function labelOr(map: Record<string, string>, key: string): string {
  // eslint-disable-next-line security/detect-object-injection
  return map[key] ?? key
}

function joinLabels(map: Record<string, string>, keys: string[]): string {
  if (keys.length === 0) return 'None specified'
  return keys.map((k) => labelOr(map, k)).join('; ')
}

function sanitiseAscii(md: string): string {
  return md
    .replace(/—/g, '-')
    .replace(/–/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/→/g, '->')
    .replace(/§/g, 'Section ')
}

export function renderCryptoApiMarkdown(
  data: Record<string, Record<string, string | string[]>>
): string {
  const si = data.stackInventory ?? {}
  const rs = data.refactorScope ?? {}
  const plan = data.plan ?? {}

  const inputs: CryptoApiInputs = {
    applicationType: (si.applicationType as string) || 'server-side service',
    language: (si.language as string) || 'Go',
    currentCryptoApi: Array.isArray(si.currentCryptoApi) ? (si.currentCryptoApi as string[]) : [],
    provider: Array.isArray(si.provider) ? (si.provider as string[]) : [],
    targetAlgorithms: Array.isArray(rs.targetAlgorithms) ? (rs.targetAlgorithms as string[]) : [],
    callSiteCount: (rs.callSiteCount as string) || 'medium',
    cryptoAgilityNow: (rs.cryptoAgilityNow as string) || 'partially-hardcoded',
    runtimeFallback:
      typeof rs.runtimeFallback === 'string'
        ? rs.runtimeFallback || 'no-preference'
        : 'must-support',
    fallbackEvidence: (rs.fallbackEvidence as string) || 'unverified',
    refactorPlan: (plan.refactorPlan as string) || '',
  }

  const rec = auditCryptoApi(inputs)

  let md = `# Crypto API Refactor Audit\n\n`
  md += `*Aligned to NIST CSWP 39 Section 4.1 (Using an API in a Crypto Library Application) and Fig.2 (Application -> Protocol -> Crypto-API -> Provider stack).*\n`
  md += `*https://doi.org/10.6028/NIST.CSWP.39-upd1*\n\n`

  md += `## 1. Stack Inventory\n\n`
  md += `- Application type: ${labelOr(APPLICATION_TYPE_LABELS, inputs.applicationType)}\n`
  md += `- Language: ${inputs.language}\n`
  md += `- Current crypto API(s): ${joinLabels(CURRENT_API_LABELS, inputs.currentCryptoApi)}\n`
  md += `- Provider(s): ${joinLabels(PROVIDER_LABELS, inputs.provider)}\n\n`

  md += `## 2. Refactor Scope\n\n`
  md += `- Target algorithms: ${inputs.targetAlgorithms.length === 0 ? 'None specified' : inputs.targetAlgorithms.join('; ')}\n`
  md += `- Call-site count: ${labelOr(CALL_SITE_LABELS, inputs.callSiteCount)}\n`
  md += `- Crypto-agility state today: ${labelOr(AGILITY_LABELS, inputs.cryptoAgilityNow)}\n`
  md += `- Runtime fallback policy: ${labelOr(FALLBACK_LABELS, inputs.runtimeFallback)}\n\n`

  md += `## 3. Recommended Refactor Phase\n\n`
  md += `**${rec.refactorPhase}**\n\n`
  md += `${rec.rationale}\n\n`

  md += `### Recommended facade pattern\n\n`
  md += `${rec.recommendedFacadePattern}\n\n`

  md += `## 4. Call-Site Checklist\n\n`
  md += `### Universal patterns\n\n`
  for (const u of UNIVERSAL_PATTERNS) md += `- ${u}\n`
  md += `\n`

  const langSpecific = getLanguageChecklist(inputs.language)
  if (langSpecific.length > 0) {
    md += `### Language-specific (${inputs.language})\n\n`
    for (const item of langSpecific) md += `- ${item}\n`
    md += `\n`
  }

  md += `## 5. Provider Compatibility\n\n`
  if (rec.providerCompatNotes.length === 0) {
    md += `(No providers selected - revisit Step 1.)\n\n`
  } else {
    for (const note of rec.providerCompatNotes) md += `- ${note}\n`
    md += `\n`
  }

  md += `### Provider outage test (fictional)\n\n`
  md += `The primary provider cannot sign with ML-DSA-65. The caller requires that exact profile and the approved key handling boundary.\n\n`
  const evidence = FALLBACK_EVIDENCE_OPTIONS.find(
    (option) => option.value === inputs.fallbackEvidence
  )
  md += `- Alternate provider evidence: ${evidence?.label ?? 'No matching approval supplied'}\n`
  md += `- Expected dispatch: ${rec.fallbackTest}\n\n`

  md += `## 6. Watch-Outs\n\n`
  for (const w of rec.watchOuts) md += `- ${w}\n`
  md += `\n`

  md += `## 7. Refactor Plan Narrative\n\n`
  if (inputs.refactorPlan.trim().length > 0) {
    md += `${inputs.refactorPlan.trim()}\n\n`
  } else {
    md += `(No narrative recorded.)\n\n`
  }

  md += `---\n\n`
  md += `> "${CSWP39_41_QUOTE}"\n`
  md += `> -- NIST CSWP 39 Section 4 (introduction, preceding the 4.1 subsection)\n\n`
  md += `*Generated by PQC Today Hub. Standards citations: NIST CSWP 39 Section 4.1, Fig.2. https://doi.org/10.6028/NIST.CSWP.39-upd1*\n`

  return sanitiseAscii(md)
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export const CryptoApiRefactorAudit: React.FC<{ hideHeader?: boolean }> = ({
  hideHeader = false,
}) => {
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)

  // Read half of WS6's autosave: ArtifactBuilder now writes a draft on every
  // edit, so without this the draft is written and never read back. The type
  // is unique to this tool, so no `scope` is needed.
  const savedFormData =
    useSavedArtifactInputs<Record<string, Record<string, string | string[]>>>('crypto-api-refactor')

  const sections = useMemo(() => SECTIONS, [])

  const handleExport = useCallback(
    (data: Record<string, Record<string, string | string[]>>) => {
      const language = (data.stackInventory?.language as string) || 'Go'
      const markdown = markSampleReport(data, renderCryptoApiMarkdown(data))
      addExecutiveDocument({
        id: `crypto-api-refactor-${Date.now()}`,
        moduleId: 'crypto-mgmt-modernization',
        type: 'crypto-api-refactor',
        title: `Crypto API Refactor Audit - ${language}`,
        data: markdown,
        // Persist the raw form so the draft is restorable on remount.
        inputs: data,
        createdAt: Date.now(),
      })
    },
    [addExecutiveDocument]
  )

  return (
    <div className="space-y-6">
      {!hideHeader && (
        <div className="glass-panel p-4 border-l-4 border-status-info flex items-start gap-3">
          <Code2 size={20} className="text-status-info mt-0.5 shrink-0" />
          <div>
            <h2 className="type-section-title">Crypto API Refactor Audit</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Architect + senior-developer decision tool from NIST CSWP 39 Section 4.1 - Using an
              API in a Crypto Library Application. Grades the application's current crypto-agility
              state and emits a phased refactor checklist with language-specific call-site guidance.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="glass-panel p-3 flex items-start gap-2">
          <Code2 size={16} className="text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Agility lives at the API boundary</p>
            <p className="text-muted-foreground">
              A direct RSA call fixes the algorithm. Runtime selection through EVP helps when the
              provider dispatch also enforces the allowed profile and key boundary.
            </p>
          </div>
        </div>
        <div className="glass-panel p-3 flex items-start gap-2">
          <ArrowRight size={16} className="text-status-info shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Wrap then refactor</p>
            <p className="text-muted-foreground">
              Large fully-hardcoded surfaces refactor faster behind a thin facade than as a single
              big-bang change.
            </p>
          </div>
        </div>
        <div className="glass-panel p-3 flex items-start gap-2">
          <ShieldCheck size={16} className="text-status-success shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Providers vary in PQC timing</p>
            <p className="text-muted-foreground">
              In the fictional outage, the primary provider cannot sign with ML-DSA-65. Compare an
              approved alternate with one that changes the profile or key boundary.
            </p>
          </div>
        </div>
      </div>

      <ArtifactBuilder
        guidedPlan
        sampleFill={CRYPTO_API_SAMPLE}
        title="Crypto API Refactor Audit"
        layout="steps"
        description="Fill in the stack inventory and refactor scope; the engine returns a phased refactor plan with language-specific call-site checklist."
        sections={sections}
        initialData={savedFormData}
        onExport={handleExport}
        exportFilename="crypto-api-refactor-audit"
        renderPreview={renderCryptoApiMarkdown}
        exportFormats={['markdown', 'pdf']}
      />
    </div>
  )
}
