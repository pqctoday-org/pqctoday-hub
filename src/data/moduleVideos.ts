// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Mapping between Learn module slugs (`manifest.id`) and companion explainer
 * videos published on the PQC Today YouTube channel.
 *
 * Not every Learn module has a video yet; modules omitted from `MODULE_VIDEOS`
 * simply render their standard Visual posters without a Video option. As new
 * episodes are published, add an entry keyed by the module's `id` (`youtubeId`
 * and `title` are required; `durationSeconds`, `summary`, and `chapters` are
 * optional progressive enhancements).
 *
 * Keep this file pure data (no component or manifest registry imports) so
 * importing it from `ModuleVisualTab` adds negligible bundle weight.
 * `moduleVideos.test.ts` validates every entry against `MODULE_CATALOG`.
 */

export const PQCTODAY_YOUTUBE_CHANNEL_ID = 'UCw30ncUMFzwEYYbPJNGk4sw'
export const PQCTODAY_YOUTUBE_CHANNEL_URL = `https://www.youtube.com/channel/${PQCTODAY_YOUTUBE_CHANNEL_ID}`

export interface ModuleVideoChapter {
  /** Start offset in whole seconds (`0` for the opening chapter). */
  startSeconds: number
  /** Concise chapter heading matching the video's chapter markers. */
  title: string
}

export interface ModuleVideoEntry {
  /** 11-character YouTube video ID (e.g. `'UUzxr4EoMpc'` from `https://youtu.be/UUzxr4EoMpc`). */
  youtubeId: string
  /** Episode title used for the accessible iframe title and facade heading. */
  title: string
  /** Optional one-line summary shown on the click-to-play facade before loading YouTube. */
  summary?: string
  /** Optional total runtime in whole seconds (e.g. `1010` -> `'16:50'`). */
  durationSeconds?: number
  /** Optional chapter markers enabling direct chapter jump controls alongside the player. */
  chapters?: readonly ModuleVideoChapter[]
}

/**
 * Canonical module-to-video registry. Add new entries here as video coverage expands.
 */
export const MODULE_VIDEOS: Readonly<Record<string, ModuleVideoEntry>> = {
  'pki-workshop': {
    youtubeId: 'UUzxr4EoMpc',
    title: 'Digital Certificates: Why Should We Trust Them?',
    summary:
      'X.509v3 certificate anatomy, trust chains, revocation, post-quantum chain growth, and hybrid formats.',
    durationSeconds: 1010,
    chapters: [
      { startSeconds: 0, title: 'What is a digital certificate?' },
      { startSeconds: 58, title: 'Why a public key needs an issuer' },
      { startSeconds: 112, title: 'Request, approve and issue in a PKI' },
      { startSeconds: 180, title: 'Open PEM, DER and X.509v3 fields' },
      { startSeconds: 263, title: 'What the signature protects' },
      { startSeconds: 350, title: 'Trust anchors and intermediate chains' },
      { startSeconds: 418, title: 'Purpose, key possession and access' },
      { startSeconds: 486, title: 'Expiration, renewal and key rotation' },
      { startSeconds: 530, title: 'Revocation · CRLs and OCSP' },
      { startSeconds: 598, title: 'Post-quantum certificate and chain growth' },
      { startSeconds: 660, title: 'Long-lived roots and 2030–2035 deadlines' },
      { startSeconds: 732, title: 'ML-DSA, SLH-DSA and cross-algorithm chains' },
      { startSeconds: 810, title: 'Hybrid and PQC certificate formats' },
      { startSeconds: 881, title: 'Try Steps 1 to 8 in the PKI Workshop' },
    ],
  },
  'merkle-tree-certs': {
    youtubeId: 'NGETAbMRHiw',
    title: 'Merkle Tree Certificates: Can We Send Less in TLS?',
    summary:
      'Batching certificate signatures into SHA-256 Merkle inclusion proofs, landmark sync savings, and public vs private PKI trade-offs.',
    durationSeconds: 870,
    chapters: [
      { startSeconds: 0, title: 'Can we send less?' },
      { startSeconds: 58, title: 'One root for many sites' },
      { startSeconds: 114, title: 'Hash one entry with SHA-256' },
      { startSeconds: 177, title: 'Build the four-leaf tree' },
      { startSeconds: 237, title: 'Verify an inclusion proof' },
      { startSeconds: 298, title: 'Tamper with the key or the proof' },
      { startSeconds: 347, title: 'Uneven trees, checkpoints and Step 5 · Issuance Log' },
      { startSeconds: 449, title: 'Traditional versus standalone byte budget' },
      { startSeconds: 547, title: 'Pre-synced landmarks cut handshake bytes 56%' },
      { startSeconds: 593, title: 'Operations, ecosystems and three visitors' },
      { startSeconds: 694, title: 'When classical signatures are already small' },
      { startSeconds: 739, title: 'Public Web PKI versus enterprise private PKI' },
      { startSeconds: 801, title: 'Try all five steps in the workshop' },
    ],
  },
  cbom: {
    youtubeId: '5ymCizIrWBY',
    title: 'Cryptography Bill of Materials: Finding Every Key and Algorithm',
    summary:
      'Layered crypto discovery across twelve assets, CycloneDX 1.7 vs SPDX 3.0.1, policy-as-code verification, and SPKI key correlation.',
    durationSeconds: 1090,
    chapters: [
      { startSeconds: 0, title: "Why can't our SBOM answer this?" },
      { startSeconds: 80, title: 'Deadlines and the four-field shortcut' },
      { startSeconds: 199, title: 'Untracked cryptography and five layers' },
      { startSeconds: 281, title: 'Step 1 · Map coverage across twelve assets' },
      { startSeconds: 412, title: 'Reconcile a signing dependency' },
      { startSeconds: 465, title: 'Step 2 · CycloneDX 1.7 versus SPDX 3.0.1' },
      { startSeconds: 574, title: 'Normalize six naming layers before policy' },
      { startSeconds: 687, title: 'Step 3 · Policy-as-Code Verify and denominators' },
      { startSeconds: 772, title: 'Step 4 · Correlate public keys by SPKI' },
      { startSeconds: 887, title: 'Digests, symmetric KCVs, attestation and governance' },
    ],
  },
  'quantum-threats': {
    youtubeId: 'dD2Hl3_11TQ',
    title: "Quantum Threats Explained: Shor's Algorithm, Grover's Limit & HNDL Timelines",
    summary:
      "Shor's and Grover's algorithms, logical qubit estimates, Harvest Now Decrypt Later vs Forge Later timelines, and risk prioritization.",
    durationSeconds: 1110,
    chapters: [
      { startSeconds: 0, title: 'Qubits, interference, and the AI boundary' },
      { startSeconds: 116, title: "Shor's period-finding versus Grover's serial search" },
      { startSeconds: 270, title: 'CRQC forecasts versus regulatory deadlines' },
      { startSeconds: 416, title: 'Harvest Now, Decrypt Later versus Forge Later' },
      { startSeconds: 506, title: 'Step 1 · Security degradation and curve-specific qubits' },
      {
        startSeconds: 660,
        title: 'Steps 2 & 3 · Vulnerability Matrix, KATs, and Key Size Analyzer',
      },
      { startSeconds: 777, title: 'Steps 4 & 5 · HNDL Mosca deadlines and HNFL rotation' },
      { startSeconds: 879, title: 'Step 6 · CRQC progress evidence across modalities' },
      { startSeconds: 958, title: 'Step 7 · RSA-2048 qubits versus runtime and action plan' },
    ],
  },
  'pqc-101': {
    youtubeId: 'XZ7b_K7zZis',
    title: 'Post-Quantum Cryptography 101: Why Public-Key Encryption Is Changing',
    summary:
      'How quantum computers threaten RSA and ECC, how NIST FIPS 203-205 replace them, 2026 migration deadlines, and the first six actions.',
    durationSeconds: 1490,
    chapters: [
      { startSeconds: 0, title: "Why PQC? Shor's algorithm, HNDL and signature forgery" },
      { startSeconds: 208, title: 'The building blocks: symmetric, hashes, signatures and KEMs' },
      {
        startSeconds: 388,
        title: "What's changing: NIST FIPS 203, 204, 205 and the three families",
      },
      { startSeconds: 625, title: 'Why the pace changed in 2026: mandates and the AI boundary' },
      { startSeconds: 768, title: 'The global timeline, sector urgency and interim hardening' },
      { startSeconds: 919, title: 'Workshop Step 1 · Is my data exposed?' },
      { startSeconds: 1005, title: 'Workshop Step 2 · Which locks break?' },
      { startSeconds: 1095, title: 'Workshop Step 3 · See the replacement work' },
      { startSeconds: 1205, title: 'Workshop Step 4 · Which deadline applies to me?' },
      {
        startSeconds: 1335,
        title: 'Workshop Step 5 · The first six actions and real-world scenarios',
      },
    ],
  },
  'hybrid-crypto': {
    youtubeId: 'JJSIkjT7sVI',
    title: 'Hybrid & Composite Cryptography: Combining Classical and Post-Quantum Security',
    summary:
      'Hybrid KEMs (RFC 10024), HPKE and PKCS#11 APIs, composite X.509 signatures (RFC 10073), FIPS 140-3 rules, and DER certificate inspection.',
    durationSeconds: 1410,
    chapters: [
      { startSeconds: 0, title: 'Why hybrid, its risks, and who mandates it' },
      {
        startSeconds: 161,
        title: 'Step 1 · Key sizes, bandwidth, and FIPS 203 implicit rejection',
      },
      { startSeconds: 342, title: 'Step 2 · Combiners, RFC 10024 order, and FIPS 140-3 IG D.S' },
      { startSeconds: 547, title: 'Step 3 · HPKE, draft-06, and PKCS#11 v3.2 vs v3.3 HSM custody' },
      { startSeconds: 747, title: 'Step 4 · Hybrid signature spectrums and non-separability' },
      {
        startSeconds: 888,
        title: 'Steps 5 & 6 · Hybrid CAs, RFC 10073 composite, and legacy-compatible certs',
      },
      {
        startSeconds: 1019,
        title: 'Step 6 · KEM certificates, TLS independence, and historical Chameleon',
      },
      { startSeconds: 1144, title: 'Learn · HSM composite signing and protocol design principles' },
      {
        startSeconds: 1266,
        title: 'Step 7 · Inspect & Compare, IETF DER vectors, and OpenSSL limits',
      },
    ],
  },
  'tls-basics': {
    youtubeId: 'UrwRtb_ODn4',
    title: 'TLS 1.3 & Post-Quantum Networking: Hybrid Handshakes, Sizes & Downgrade Defense',
    summary:
      'TLS 1.3 handshake anatomy (RFC 9846), X25519MLKEM768 key exchange, post-quantum certificate chain budgets, and downgrade protections.',
    durationSeconds: 1270,
    chapters: [
      { startSeconds: 0, title: 'Why TLS 1.3 Is Your First Post-Quantum Upgrade' },
      { startSeconds: 130, title: 'Inside the 1-RTT Handshake and Key-Share Buffers' },
      { startSeconds: 257, title: 'Three Axes — Key Exchange, Authentication, and AEAD Suites' },
      { startSeconds: 389, title: 'The HKDF Key Schedule and HelloRetryRequest' },
      { startSeconds: 506, title: 'TCP initcwnd, Merkle Tree Certificates, and ECH Limits' },
      { startSeconds: 685, title: 'Steps 1 & 2 · Simulate and Configure TLS Parameters' },
      { startSeconds: 830, title: 'Step 3 · Cipher Suite Comparison Across Runs' },
      { startSeconds: 910, title: 'Step 4 · Captured CertificateVerify Check in SoftHSM3' },
      { startSeconds: 1029, title: 'Step 5 · Quantum Downgrade Attacks, PQ Lock, and Continuity' },
      { startSeconds: 1169, title: 'Server Configs, Probing Live Endpoints, and Next Steps' },
    ],
  },
  'arch-quantum-impact': {
    youtubeId: 'mjJsdUGXbTA',
    title: 'Architecture & Quantum Impact: Blast Radius, Strangler Fig & Trust Hardware',
    summary:
      'Enterprise PQC blast radius across KMS, HSMs, TLS, PKI, tokens, and storage, Strangler Fig migration patterns, and root-of-trust selection.',
    durationSeconds: 1370,
    chapters: [
      { startSeconds: 0, title: 'Why twenty-year architecture outlives algorithms' },
      { startSeconds: 160, title: 'HSM maturity tiers and KMS envelope re-encryption' },
      { startSeconds: 365, title: 'Measured TLS, VPN and UDP bytes — zero fake latencies' },
      { startSeconds: 504, title: 'PKI hierarchies, published RFCs, code signing and tokens' },
      { startSeconds: 656, title: 'Workshop Steps 1 to 3 · Impact cards, skills and action plan' },
      { startSeconds: 751, title: 'Workshop Step 4 · Nine-item exposure checklist vs real ADRs' },
      { startSeconds: 820, title: 'Flagship Step 5 · Strangler Fig gateway, mesh and PKCS#11' },
      {
        startSeconds: 978,
        title: 'Flagship Step 6 (Part A) · Roots of trust: TPM, Caliptra and Tessera',
      },
      {
        startSeconds: 1132,
        title: 'Flagship Step 6 (Part B) · HSMs, TEEs, DPUs and how they combine',
      },
      { startSeconds: 1289, title: 'Exercises and decisions to verify with your own tools' },
    ],
  },
  'homomorphic-encryption': {
    youtubeId: 'HkyRBh3lwDQ',
    title: 'Homomorphic Encryption & HSM Key Custody: BFV, CKKS, TFHE & Oracle Defenses',
    summary:
      'Computing on encrypted data with BFV, BGV, CKKS, and TFHE, HSM seed custody and streamed evaluation keys, and CKKS noise-flooding controls.',
    durationSeconds: 1310,
    chapters: [
      { startSeconds: 0, title: 'Encrypting data in use: mathematics vs enclaves' },
      { startSeconds: 185, title: 'Leveled vs bootstrapped FHE: BFV, BGV, CKKS and TFHE' },
      { startSeconds: 344, title: 'Step 1 · Noise budget, scaling and data-oblivious circuits' },
      { startSeconds: 513, title: 'Standards, compliance claims, libraries and transciphering' },
      { startSeconds: 688, title: 'Advanced custody · 32-byte HSM seed and streamed keys' },
      { startSeconds: 854, title: 'The Li–Micciancio CKKS oracle attack and noise flooding' },
      { startSeconds: 999, title: '31.5 MB key-switching rotation and threshold custody limits' },
      { startSeconds: 1148, title: '32,768-slot credit-scoring benchmark and Hub action plan' },
    ],
  },
  'pqc-hw-acceleration': {
    youtubeId: '_s83LyArv8Q',
    title: 'PQC Hardware Acceleration: CPU SIMD, FPGA, GPU Batching & Silicon Roots of Trust',
    summary:
      'NTT and Keccak bottlenecks, measured CPU, FPGA, and GPU post-quantum benchmarks, side-channel masking costs, and offload bottlenecks.',
    durationSeconds: 1690,
    chapters: [
      { startSeconds: 0, title: 'Where post-quantum signature time actually goes' },
      { startSeconds: 136, title: 'Step 1 · Seven acceleration models and CPU ISA asymmetry' },
      { startSeconds: 279, title: 'Step 2 · Five primitives hardware actually speeds up' },
      { startSeconds: 439, title: 'Arm core generations, AMD64 dispatch and software fixes' },
      {
        startSeconds: 573,
        title: 'Step 3A · Seven-platform CPU and PKCS#11 v3.3 hybrid benchmark',
      },
      {
        startSeconds: 718,
        title: 'Step 3B · KV260 28.4x SLH-DSA FPGA vs AWS-LC NEON overtaking ML-DSA',
      },
      { startSeconds: 862, title: 'Step 4 · FPGA Limits Lab and multi-algorithm crypto agility' },
      {
        startSeconds: 1078,
        title: 'Step 5 · Bus break-even, shared-engine p99 and GPU batch crossover',
      },
      { startSeconds: 1266, title: 'ASICs, Caliptra Adams Bridge and side-channel masking costs' },
      { startSeconds: 1516, title: 'i.MX95 NPU desk study, 23-bit limb math and buyer checklist' },
    ],
  },
  'crypto-product-certification': {
    youtubeId: 'sXFmqra79pA',
    title: 'Product Certification Fundamentals — FIPS 140-3, EUCC, PCI & Cloud HSM PQC',
    summary:
      'Learn what FIPS 140-3, Common Criteria, EUCC, and PCI PTS HSM certificates actually prove — including multi-tenant cloud HSM boundaries, December 2026 CMVP records, hybrid rules, and two-lane PQC release trains.',
    durationSeconds: 970,
    chapters: [
      { startSeconds: 0, title: 'Four schemes, four different questions' },
      { startSeconds: 102, title: 'Step 1 · Which scheme answers the question?' },
      { startSeconds: 224, title: 'Scope before level and reading real records' },
      { startSeconds: 323, title: 'Step 2 · Boundaries, cloud HSM models and tenant partitions' },
      { startSeconds: 449, title: 'Vectors, parameter coverage, entropy and side channels' },
      { startSeconds: 538, title: 'Hybrid versus standalone across FIPS, EUCC and NIAP' },
      { startSeconds: 644, title: 'Optional Step 4 · PQC change analyzer and platform moves' },
      { startSeconds: 741, title: 'Deadlines, scheme clocks and the two-lane release train' },
      {
        startSeconds: 836,
        title: 'Optional Step 5 · Evidence exchange and who stands behind a claim',
      },
      { startSeconds: 898, title: 'Step 3 · One product, four markets and ongoing watch' },
    ],
  },
}

/** Look up a module's companion video entry, or `undefined` when the module has no video yet. */
export function getModuleVideo(moduleId: string): ModuleVideoEntry | undefined {
  return Object.prototype.hasOwnProperty.call(MODULE_VIDEOS, moduleId)
    ? MODULE_VIDEOS[moduleId] // eslint-disable-line security/detect-object-injection
    : undefined
}

/** Whether a Learn module has an associated explainer video in `MODULE_VIDEOS`. */
export function hasModuleVideo(moduleId: string): boolean {
  return getModuleVideo(moduleId) !== undefined
}

/** Format whole seconds as `MM:SS` (or `H:MM:SS` for videos >= 1 hour). */
export function formatVideoTimestamp(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(clamped / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  const seconds = clamped % 60
  const pad2 = (n: number) => String(n).padStart(2, '0')
  return hours > 0
    ? `${hours}:${pad2(minutes)}:${pad2(seconds)}`
    : `${pad2(minutes)}:${pad2(seconds)}`
}

/** Build the privacy-enhanced `youtube-nocookie.com` embed URL for an 11-char video ID. */
export function youtubeEmbedUrl(
  youtubeId: string,
  options: { autoplay?: boolean; startSeconds?: number } = {}
): string {
  const params = new URLSearchParams({ rel: '0' })
  if (options.autoplay) params.set('autoplay', '1')
  if (options.startSeconds && options.startSeconds > 0) {
    params.set('start', String(Math.floor(options.startSeconds)))
  }
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`
}

/** Build the external `youtu.be` watch link (optionally anchored at `startSeconds`). */
export function youtubeWatchUrl(youtubeId: string, startSeconds = 0): string {
  const start = Math.floor(startSeconds)
  const base = `https://youtu.be/${encodeURIComponent(youtubeId)}`
  return start > 0 ? `${base}?t=${start}` : base
}
