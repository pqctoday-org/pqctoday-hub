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
  /**
   * The video opens on YouTube instead of playing in the page. For lessons whose
   * workshop needs cross-origin isolation, which blocks an embedded player.
   */
  opensOnYouTube?: true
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
  'ssh-pqc': {
    youtubeId: 'OvwVHAJl6h8',
    title: 'SSH & Post-Quantum Cryptography: Hybrid Key Exchange, Host Keys & Fleet Rollout',
    summary:
      'Learn how post-quantum SSH separates hybrid ML-KEM key exchange (RFC 10042) from OpenSSH 10.6p2 hybrid host and CA signatures, and walk through the interactive SSH PQC Workshop.',
    durationSeconds: 970,
    chapters: [
      { startSeconds: 0, title: 'Why SSH migrates in two halves' },
      { startSeconds: 91, title: 'Inside a hybrid SSH key exchange' },
      { startSeconds: 204, title: 'RFC 9941, RFC 10042 and standalone ML-KEM' },
      { startSeconds: 303, title: 'Authentication · host, user and CA keys' },
      { startSeconds: 442, title: 'Why OpenSSH defaults miss the CNSA 2.0 draft' },
      { startSeconds: 561, title: 'Who ships post-quantum SSH across the stack' },
      { startSeconds: 703, title: 'Rolling out a fleet and finding classical stragglers' },
      { startSeconds: 822, title: 'Try all three steps in the SSH PQC workshop' },
    ],
  },
  'vpn-pqc': {
    youtubeId: 'lJIxKTXe1Ig',
    title: 'Post-Quantum VPNs: IKEv2, RFC 9370, WireGuard & OpenVPN 2.7',
    summary:
      'Learn how IKEv2 post-quantum hybrids (RFC 9370) handle UDP fragmentation and MTU limits, compare RFC 8784 PPKs and WireGuard Rosenpass, and walk through the VPN/IPsec PQC Workshop.',
    durationSeconds: 810,
    opensOnYouTube: true,
    chapters: [
      { startSeconds: 0, title: 'Control plane versus data plane in VPNs' },
      { startSeconds: 81, title: 'How RFC 9370 adds ML-KEM to IKEv2' },
      { startSeconds: 179, title: 'Why pure ML-KEM hits the UDP MTU wall' },
      { startSeconds: 285, title: 'Post-quantum pre-shared keys, rekeying and downgrades' },
      { startSeconds: 411, title: 'Authentication, CNSA 2.0 and vendor interop traps' },
      { startSeconds: 572, title: 'WireGuard, Rosenpass and OpenVPN 2.7' },
      { startSeconds: 670, title: 'Run the strongSwan workshop and test your gateways' },
    ],
  },
  'crypto-agility': {
    youtubeId: 'uCs9u7AFeGs',
    title: 'Crypto Agility & Architecture Patterns: CSWP 39-upd1, CBOM & Readiness',
    summary:
      'Learn NIST CSWP 39-upd1 algorithm, protocol, and implementation agility patterns, separate U.S. NSS CNSA 2.0 from federal civilian EO 14412 deadlines, and walk through the Crypto Agility Workshop.',
    durationSeconds: 950,
    chapters: [
      { startSeconds: 0, title: 'Why crypto agility matters now' },
      { startSeconds: 128, title: 'Architecture patterns and engineering controls' },
      { startSeconds: 223, title: 'Step 1 · Abstraction layer and rollout checks' },
      { startSeconds: 377, title: 'Step 2 · CBOM scanner across the stack' },
      { startSeconds: 510, title: 'Step 3 · Seven migration phases and two clocks' },
      { startSeconds: 648, title: 'Real-world rollouts and measured cost' },
      { startSeconds: 729, title: 'Step 4 · Scoring readiness across four dimensions' },
      { startSeconds: 848, title: 'From Hub practice to production governance' },
    ],
  },
  'standards-bodies': {
    youtubeId: 'K45CoakoDvg',
    title: 'Standards, Certification & Compliance Bodies: NIST, IETF, CMVP & EUCC',
    summary:
      'Separate who writes post-quantum standards (NIST, IETF, ISO/IEC, ETSI), who validates modules (CAVP, CMVP, EUCC), and who mandates compliance (CNSA 2.0, EO 14412, NIS2, DORA) across all five Workshop steps.',
    durationSeconds: 990,
    chapters: [
      { startSeconds: 0, title: 'Three jobs, six body types, and why PQC buyers get burned' },
      { startSeconds: 97, title: 'When a document binds — four questions, not who wrote it' },
      { startSeconds: 209, title: 'Global consensus bodies and how NIST feeds the IETF' },
      {
        startSeconds: 371,
        title: 'Workshop Steps 1 and 2 — Body Classifier and Organization Explorer',
      },
      { startSeconds: 490, title: 'Workshop Step 3 — Tracing four Standards-to-Compliance Chains' },
      {
        startSeconds: 624,
        title: 'Workshop Step 4 — Regional Coverage Grid and regional timelines',
      },
      { startSeconds: 754, title: 'Workshop Step 5 — Scenario Challenge and buyer verification' },
      { startSeconds: 882, title: 'Reading Compliance, Migrate, and the three module Exercises' },
    ],
  },
  'ai-crypto-attacks': {
    youtubeId: 'nLaCEn2JygA',
    title: 'AI as an Attacker of Cryptography: Five Attack Layers & Layered Defences',
    summary:
      'Separate future Shor quantum breaks from near-term AI secret harvesting, library bug discovery, and deep-learning side-channel evaluation through December 2026, and walk through all five Workshop labs.',
    durationSeconds: 970,
    chapters: [
      { startSeconds: 0, title: 'Two threats that now interact and the capability rubric' },
      { startSeconds: 125, title: 'Keys in software and Workshop Step 1: Secret Hunt' },
      { startSeconds: 273, title: 'Finding implementation and protocol flaws in crypto code' },
      {
        startSeconds: 374,
        title: 'AI-enhanced side channels and December 2026 certification rules',
      },
      { startSeconds: 474, title: 'KMS and HSM key policies, plus Workshop Steps 2 and 3' },
      { startSeconds: 604, title: 'Mathematical cryptanalysis and late-2026 disclosures' },
      { startSeconds: 740, title: 'Workshop Step 4: Claim Sorter and verification boundaries' },
      {
        startSeconds: 834,
        title: 'Executive verdict and Workshop Step 5: Layered Defence Planner',
      },
    ],
  },
  'compliance-strategy': {
    youtubeId: 'KvbrKJMXtoU',
    title: 'Compliance & Regulatory Strategy: CNSA 2.0, EO 14412 & EU Hybrid Rules',
    summary:
      'Compare binding post-quantum legal mandates against advisory roadmaps across 24 jurisdictions, resolve U.S. pure-PQC versus European hybrid conflicts, and walk through all four Compliance Strategy Workshop tools.',
    durationSeconds: 930,
    chapters: [
      { startSeconds: 0, title: 'Binding mandates versus advisory roadmaps' },
      { startSeconds: 101, title: 'Two U.S. clocks · CNSA 2.0 versus EO 14412' },
      { startSeconds: 239, title: 'European hybrid rules and Compliance-First vs Risk-First' },
      { startSeconds: 367, title: 'Global deadlines and cross-cutting dependencies' },
      { startSeconds: 499, title: 'Workshop Step 1 · Jurisdiction Mapper' },
      { startSeconds: 615, title: 'Workshop Step 2 · Audit Planning Topics and Scope Check' },
      { startSeconds: 738, title: 'Workshop Step 3 · Compliance Timeline Builder' },
      { startSeconds: 824, title: 'Workshop Step 4 · Regulatory Gap Case and next steps' },
    ],
  },
  'migration-program': {
    youtubeId: 'P2wn_yC4Nvk',
    title: 'Migration Program Management: Two-Track Sequencing, KPIs & Canary Rollback',
    summary:
      'Sequence Track A confidentiality (ML-KEM) and Track B authenticity (ML-DSA/SLH-DSA) in parallel, govern KPI coverage gates and canary rollbacks, and verify legacy path retirement in the Migration Program Workshop.',
    durationSeconds: 890,
    chapters: [
      { startSeconds: 0, title: 'Why PQC Migration Is a Multi-Year Program' },
      { startSeconds: 97, title: 'Sequencing Two Parallel Tracks: KEM vs Signatures' },
      { startSeconds: 201, title: 'Cross-Team Governance, Vendors, and Success Factors' },
      { startSeconds: 284, title: 'Step 1 · Two-Track Roadmap Builder and Gateways' },
      { startSeconds: 414, title: 'Step 2 · Stakeholder Comms and Escalation Triggers' },
      { startSeconds: 500, title: 'Step 3 · KPI Tracker, Coverage Gate, and Finance Rules' },
      { startSeconds: 620, title: 'Step 4 · Canary Rollback Gates and Playbook Checks' },
      { startSeconds: 728, title: 'Retiring Legacy Paths, Records vs Services, and Next Steps' },
    ],
  },
  'hsm-pqc': {
    youtubeId: 'QYe0tJ9WRq8',
    title: 'HSM & PQC Operations: PKCS#11 v3.2, CMVP Scope, Side Channels & Capacity',
    summary:
      'Explore OASIS PKCS#11 v3.2 PQC mechanisms in SoftHSM3, separate HSM firmware from FIPS 140-3 CMVP certificate scope, evaluate side-channel and stateful-hash rules, and size PQC fleet capacity in the HSM PQC Workshop.',
    durationSeconds: 1090,
    chapters: [
      { startSeconds: 0, title: 'Physical Roots of Trust and FIPS 140-3 Levels' },
      { startSeconds: 90, title: 'PKCS#11 v3.2 Mechanisms and Output Sizing' },
      { startSeconds: 221, title: 'Step 1 · PKCS#11 PQC Simulator and Live SoftHSM3' },
      { startSeconds: 354, title: 'On-Premises, Cloud HSMs and Step 2 · Vendor Comparison' },
      { startSeconds: 554, title: 'Side Channels, Hedged Signing and Stateful Hash State' },
      { startSeconds: 688, title: 'What the Lab Tests and Step 4 · FIPS Validation Tracker' },
      { startSeconds: 832, title: 'Step 3 · Migration Planner and Hardware Lifecycle Policies' },
      { startSeconds: 976, title: 'Step 5 · Capacity Calculator, Guided Exercises and Next Steps' },
    ],
  },
  'kms-pqc': {
    youtubeId: 'XPsIXAJnSxY',
    title: 'KMS & PQC Key Management: ML-KEM Envelopes, Hybrid Wrapping & Cloud BYOK',
    summary:
      'Learn how post-quantum cryptography changes KMS key hierarchies, ML-KEM envelope wrapping, hybrid combiners, cloud provider readiness, KMIP v3.0, AWS IAM guardrails, BYOK limits, and key escrow.',
    durationSeconds: 770,
    chapters: [
      { startSeconds: 0, title: 'Why KMS PQC changes the key hierarchy' },
      { startSeconds: 100, title: 'Step 2 · Envelope encryption gets a new step' },
      { startSeconds: 185, title: 'Step 3 · Hybrid key wrapping and combiners' },
      { startSeconds: 267, title: 'KMS provider PQC landscape across clouds and vaults' },
      { startSeconds: 369, title: 'Steps 4 & 5 · Rotation planning, deadlines and KMIP' },
      { startSeconds: 473, title: 'Step 6 · AWS policy controls and attested key release' },
      { startSeconds: 571, title: 'Step 7 · Cloud KMS key exchange and BYOK limits' },
      { startSeconds: 665, title: 'Enterprise key escrow, recovery and next steps' },
    ],
  },
  'pqc-candidates': {
    youtubeId: 'nJlUfI1kKfU',
    title: 'PQC Candidates & Lifecycle: NIST Round 3 Signatures, Cryptanalysis & Global Tracks',
    summary:
      "Track NIST's rolling post-quantum signature on-ramp beyond FIPS 203-205: the eight active Round 3 candidates, cryptanalysis lessons, HAWK's withdrawal vs BSI's Classic McEliece advisory, and parallel global standards.",
    durationSeconds: 590,
    chapters: [
      { startSeconds: 0, title: 'Standardisation is a rolling process' },
      { startSeconds: 83, title: 'Step 2 · Four math families on the table' },
      { startSeconds: 164, title: 'Step 3 · Comparing Round 3 sizes and trade-offs' },
      { startSeconds: 247, title: 'Step 4 · Cryptanalysis: SIKE and the 2025 wedge attack' },
      { startSeconds: 325, title: 'Two real outcomes: HAWK withdrawal vs BSI advisory' },
      { startSeconds: 406, title: 'Step 6 · Worldwide parallel standardisation tracks' },
      { startSeconds: 502, title: 'Step 5 · Future rounds, agility and next steps' },
    ],
  },
  'pqc-risk-management': {
    youtubeId: 'e3Vo00ikgxI',
    title: 'PQC Risk Management: CRQC Scenarios, Risk Registers, Heatmaps & Scope',
    summary:
      'Learn how to structure post-quantum risk assessments using CRQC planning scenarios, editable risk registers, 5x5 likelihood-by-impact heatmaps, and scope-labeled compliance deadlines.',
    durationSeconds: 490,
    chapters: [
      { startSeconds: 0, title: 'Weight by quantum vulnerability, not classical strength' },
      { startSeconds: 87, title: 'Step 1 · CRQC Scenario Planner and HNDL limits' },
      { startSeconds: 168, title: 'Step 2 · Building an editable PQC risk register' },
      { startSeconds: 236, title: 'Step 3 · Risk Heatmap and treatment priority' },
      { startSeconds: 313, title: 'Step 4 · Compliance Gap Analysis and scope boundaries' },
      { startSeconds: 400, title: 'Threat environment assessment and next steps' },
    ],
  },
  'pqc-governance': {
    youtubeId: 'vbE86u4UGkk',
    title: 'PQC Governance & Policy: RACI Ownership, Policy Hierarchy, KPIs & Escalation',
    summary:
      'Establish enterprise post-quantum governance with Centralized, Federated, or Hybrid models, 10x6 RACI accountability, four-level cryptographic policies, role-adaptive KPIs, and four-tier exception escalation.',
    durationSeconds: 510,
    chapters: [
      { startSeconds: 0, title: 'Why PQC governance matters and three models' },
      { startSeconds: 102, title: 'Step 1 · RACI Matrix and single-owner accountability' },
      { startSeconds: 174, title: 'Step 2 · Policy Hierarchy and algorithm allowlists' },
      { startSeconds: 266, title: 'Step 3 · KPI Dashboard and catalog-backed metrics' },
      { startSeconds: 335, title: 'Step 4 · Escalation tiers and policy exceptions' },
      { startSeconds: 409, title: 'Governance timelines, frameworks and next steps' },
    ],
  },
  'vendor-risk': {
    youtubeId: 'A-MSYi1uwQo',
    title: 'Vendor & Supply Chain PQC Risk: Scorecards, FIPS Tiers, CBOMs & Clauses',
    summary:
      'Assess third-party post-quantum readiness using weighted vendor scorecards, the four FIPS validation tiers, CycloneDX CBOMs, draft procurement contract clauses, and a migration-domain supply chain risk matrix.',
    durationSeconds: 470,
    chapters: [
      { startSeconds: 0, title: 'Your weakest critical vendor sets your timeline' },
      { startSeconds: 75, title: 'Step 2 · Scoring vendors on six weighted dimensions' },
      { startSeconds: 150, title: 'Decoding the four FIPS validation tiers' },
      { startSeconds: 228, title: 'CBOM delivery and Step 3 contract clauses' },
      { startSeconds: 308, title: 'Step 4 · Supply Chain Risk Matrix by migration domain' },
      { startSeconds: 375, title: 'Procurement deadlines, standards and next steps' },
    ],
  },
  'exec-quantum-impact': {
    youtubeId: 'GmDUUb0TMoU',
    title: 'Executive Quantum Impact: Board Governance, HNDL, CNSA 2.0 & EO 14412',
    summary:
      "Equip executives and board members for post-quantum migration: Harvest Now Decrypt Later, Mosca's Theorem, CNSA 2.0 vs EO 14412 vs EU PQC roadmaps, SEC disclosure scope, phased action plans, and evidence-first governance.",
    durationSeconds: 510,
    chapters: [
      { startSeconds: 0, title: 'Why quantum risk is a boardroom decision today' },
      { startSeconds: 87, title: 'Step 1 · Six executive impact areas and real scopes' },
      { startSeconds: 175, title: 'Two US clocks and the EU roadmap' },
      { startSeconds: 275, title: 'Step 2 · Closing eight executive skill gaps' },
      { startSeconds: 343, title: 'Step 3 · Phased action plan from this week to six months' },
      { startSeconds: 419, title: 'Step 4 · Organisational evidence scope and next steps' },
    ],
  },
  'dev-quantum-impact': {
    youtubeId: 'GQ9DdgdsEdo',
    title: 'Developer Quantum Impact: Native PQC Runtimes, TLS, JWTs & ACVP Tests',
    summary:
      'Prepare your codebase for post-quantum cryptography: ML-KEM and ML-DSA size growth, 8 KiB JWT header budgets, measured TLS 1.3 handshakes, late-2026 Go/OpenSSL/Node.js/Java native diffs, hybrid combiners, and ACVP edge cases.',
    durationSeconds: 550,
    chapters: [
      { startSeconds: 0, title: 'Start with the operation your code performs' },
      { startSeconds: 83, title: 'Step 1 · Key, signature and JWT token size growth' },
      { startSeconds: 179, title: 'TLS 1.3 handshake growth and proxy limits' },
      { startSeconds: 273, title: 'Step 3 · Late-2026 native runtime code diffs' },
      { startSeconds: 377, title: 'Code signing, hybrid combiners and ACVP testing' },
      { startSeconds: 459, title: 'Steps 2 & 4 · Skill gaps, exposure checklist and next steps' },
    ],
  },
  'ops-quantum-impact': {
    youtubeId: 'Rg7tFx3BNGU',
    title: 'Operations Quantum Impact: Cert Rotation, VPN/SSH Fleets & HSM Runbooks',
    summary:
      'Manage post-quantum migration at fleet scale: shrinking 47-day TLS certificate lifetimes, strongSwan IKEv2 and OpenSSH hybrid upgrades, TLS group monitoring, Vault rewrap ledgers, and strict HSM custody incident runbooks.',
    durationSeconds: 590,
    chapters: [
      { startSeconds: 0, title: 'Why PQC migration starts with your ops toolchain' },
      { startSeconds: 101, title: 'VPN, SSH and config management fleet upgrades' },
      { startSeconds: 214, title: 'Monitoring baselines and TLS policy checks' },
      { startSeconds: 308, title: 'CI/CD signing and envelope re-encryption accounting' },
      { startSeconds: 400, title: 'PQC incident response and HSM custody rules' },
      { startSeconds: 494, title: 'Steps 1–4 · Ops skill gaps, playbooks and exposure checklist' },
    ],
  },
  'research-quantum-impact': {
    youtubeId: 'JxftGVDuUjQ',
    title: 'Researcher Quantum Impact: Long-Lived Data, HPC, Cryptanalysis & QRNGs',
    summary:
      'Protect decades-long genomic and clinical research archives from HNDL, build long-term RFC 3161/4998 publication verifiability, upgrade HPC clusters, track late-2026 PQC cryptanalysis, and validate QRNGs under NIST SP 800-90B.',
    durationSeconds: 590,
    chapters: [
      { startSeconds: 0, title: 'Why research data faces the longest HNDL window' },
      { startSeconds: 114, title: 'Publication integrity and long-lived scientific records' },
      { startSeconds: 200, title: 'HPC clusters, cloud burst and multi-institution sharing' },
      { startSeconds: 284, title: 'Active PQC research fronts and cryptanalysis lessons' },
      { startSeconds: 382, title: 'Cross-disciplinary PQC, QRNG validation and grant plans' },
      {
        startSeconds: 490,
        title: 'Steps 1–4 · Research skill gaps, action plan and readiness score',
      },
    ],
  },
  'pqc-business-case': {
    youtubeId: 'zDlfc-66YtA',
    title: 'Building a PQC Business Case: ROI, NPV, Breach Risk & Board Pitch',
    durationSeconds: 470,
    chapters: [
      { startSeconds: 0, title: 'Why a single PQC budget number fails board scrutiny' },
      { startSeconds: 80, title: 'Step 2 · ROI Calculator, NPV and payback period' },
      { startSeconds: 158, title: 'Step 3 · Breach Scenario Simulator and safe start year' },
      { startSeconds: 232, title: 'Step 4 · Cost of Inaction over a ten-year horizon' },
      { startSeconds: 311, title: 'Step 5 · Board Pitch Builder and funding safeguards' },
      { startSeconds: 384, title: 'Exercises and taking your business case into production' },
    ],
  },
  'data-asset-sensitivity': {
    youtubeId: 'h3k3zMO-bPk',
    title: 'Data & Asset Sensitivity for PQC: Tiers, Frameworks & Priority Mapping',
    durationSeconds: 510,
    chapters: [
      { startSeconds: 0, title: 'Why data lifetime drives PQC migration priority' },
      { startSeconds: 94, title: 'Step 2 · Classification Challenge across four tiers' },
      { startSeconds: 170, title: 'Step 3 · Resolving multi-framework sensitivity conflicts' },
      { startSeconds: 267, title: 'Four risk methodologies and Step 4 Sensitivity Scoring' },
      { startSeconds: 355, title: 'Step 5 · PQC Migration Priority Map and algorithm selection' },
      { startSeconds: 426, title: 'Exercises and applying data sensitivity at work' },
    ],
  },
  'pqc-grc': {
    youtubeId: 'ZiCQeyROHKo',
    title: 'PQC Governance, Risk & Compliance: KRIs, Exceptions & Audit Readiness',
    durationSeconds: 510,
    chapters: [
      { startSeconds: 0, title: 'Why quantum risk breaks the standard ERM playbook' },
      { startSeconds: 81, title: 'Step 1 · The three-level KRI cascade' },
      { startSeconds: 166, title: 'Regulatory horizon tracking and keeping scopes distinct' },
      { startSeconds: 258, title: 'Vendor tiering, M&A debt and the GRC-SOC handoff' },
      { startSeconds: 338, title: 'Step 2 · Exception Register Triage, audit and crisis comms' },
      { startSeconds: 424, title: 'Exercises and running PQC GRC in your organization' },
    ],
  },
  'verification-closure': {
    youtubeId: '9H5e3wAeRYM',
    title: 'PQC Verification & Closure: Decommissioning, Certificates & Sign-Off',
    durationSeconds: 470,
    chapters: [
      { startSeconds: 0, title: 'Why migration finishes only when classical crypto is gone' },
      { startSeconds: 85, title: 'Step 1 · Decommission Checklist and observed behaviour' },
      { startSeconds: 163, title: 'Step 2 · Verification coverage at estate scale' },
      { startSeconds: 229, title: 'Reading real certificates: ACVP vs CMVP vs Common Criteria' },
      { startSeconds: 322, title: 'Step 3 · Closure, residual risk and capability handover' },
      { startSeconds: 393, title: 'Exercises and closing out your migration cleanly' },
    ],
  },
  'talking-about-pqc': {
    youtubeId: 'qptZLHGDWD4',
    title: 'Talking About PQC: Explaining Dates, Certificates & Vendor Claims',
    durationSeconds: 490,
    chapters: [
      { startSeconds: 0, title: 'The one-minute accurate explanation of PQC' },
      { startSeconds: 83, title: 'Every real date has an owner and a scope' },
      { startSeconds: 174, title: 'What a certificate proves: CAVP, MIP and FIPS 140-3' },
      { startSeconds: 255, title: 'Words to check and when hybrid is a good word' },
      { startSeconds: 341, title: 'Workshop Steps 1 & 2 · Claim Checker and Customer Questions' },
      { startSeconds: 410, title: 'Exercises and checking real claims at work' },
    ],
  },
  'code-signing': {
    youtubeId: '9HbkAaYE-c8',
    title: 'Code Signing & Supply Chain PQC: ML-DSA Chains, RPM, Sigstore & Secure Boot',
    durationSeconds: 550,
    chapters: [
      { startSeconds: 0, title: 'Why quantum computers amplify software supply chain risk' },
      { startSeconds: 98, title: 'Steps 1 & 2 · Binary signing and PQC certificate chains' },
      { startSeconds: 203, title: 'Step 3 · Package Signing, plus npm and PyPI status' },
      { startSeconds: 288, title: 'Step 4 · Sigstore Flow and full-chain migration' },
      { startSeconds: 368, title: 'Step 5 · Secure boot, firmware signing and CNSA 2.0' },
      { startSeconds: 470, title: 'Exercises and hardening your release pipeline' },
    ],
  },
  'crypto-dev-apis': {
    youtubeId: 'hJIh2D1xsd8',
    title: 'Cryptographic APIs & Developer Languages: JCA, OpenSSL, PKCS#11 & Agility',
    durationSeconds: 510,
    chapters: [
      { startSeconds: 0, title: 'One crypto API, many backends and exact capabilities' },
      { startSeconds: 92, title: 'Steps 1 & 2 · APIs and seven language ecosystems' },
      { startSeconds: 195, title: 'Steps 3 & 4 · Provider patterns and build vs buy vs OSS' },
      {
        startSeconds: 273,
        title: 'Steps 5 & 6 · PQC libraries, FIPS boundaries and support matrix',
      },
      {
        startSeconds: 356,
        title: 'Steps 7 & 8 · Crypto agility patterns and Migration Decision Lab',
      },
      { startSeconds: 427, title: 'Exercises and verifying your own crypto stack' },
    ],
  },
  'crypto-mgmt-modernization': {
    youtubeId: '_tW2FiZD-mg',
    title: 'Cryptographic Management Modernization: Posture, 47-Day Certs & No-Regret ROI',
    durationSeconds: 510,
    chapters: [
      {
        startSeconds: 0,
        title: 'Why cryptographic posture management matters regardless of Q-day',
      },
      { startSeconds: 98, title: 'Five CPM pillars, dual loops and Steps 1–3' },
      { startSeconds: 180, title: 'Step 4 · No-Regret ROI Builder and honest assumptions' },
      { startSeconds: 263, title: 'Steps 5–7 · Posture KPIs, tooling coverage and risk queue' },
      {
        startSeconds: 336,
        title: 'Steps 8–9 · Mitigate vs migrate, CLM vendors and companion MTI tool',
      },
      { startSeconds: 428, title: 'Exercises and building your modernization roadmap' },
    ],
  },
  'os-pqc': {
    youtubeId: 'IEY_wUd3J5Y',
    title: 'OS & Platform Crypto PQC: System TLS Policies, SSH, Packages & FIPS Mode',
    durationSeconds: 530,
    chapters: [
      { startSeconds: 0, title: 'Why OS-level crypto policy reaches some apps and misses others' },
      { startSeconds: 87, title: 'Step 2 · System-wide TLS policies on RHEL, Ubuntu and Windows' },
      { startSeconds: 170, title: 'Step 3 · SSH key exchange vs SSH host key authentication' },
      { startSeconds: 264, title: 'Step 4 · OS package signing on RPM and Debian repositories' },
      { startSeconds: 351, title: 'Step 5 · FIPS 140-3 compatibility and running both worlds' },
      { startSeconds: 438, title: 'Exercises and auditing your real host fleet' },
    ],
  },
  'entropy-randomness': {
    youtubeId: 'b7nwHN20kDg',
    title: 'Entropy & Randomness for PQC: NIST SP 800-90A/B/C, QRNGs & Evidence Lab',
    durationSeconds: 510,
    chapters: [
      { startSeconds: 0, title: 'Why predictable randomness breaks even post-quantum math' },
      { startSeconds: 94, title: 'PQC random inputs and why 32 bytes is not 256 bits of entropy' },
      { startSeconds: 184, title: 'Entropy Testing, TRNG vs QRNG and ESV validation' },
      { startSeconds: 268, title: 'DRBG State Machine and Combining Sources safely' },
      { startSeconds: 342, title: 'Entropy Evidence Lab (SP 800-90B) on real device recordings' },
      { startSeconds: 415, title: 'Exercises and auditing your production randomness' },
    ],
  },
  'slh-dsa': {
    youtubeId: 'zEsHU7mwpV4',
    title: 'SLH-DSA (FIPS 205): Stateless Hash Signatures, Modes, ACVP & CNSA 2.0',
    durationSeconds: 590,
    chapters: [
      { startSeconds: 0, title: 'Why stateless hash-based signatures exist (FIPS 205)' },
      { startSeconds: 96, title: 'How WOTS+, FORS and the hypertree work (Step 1)' },
      { startSeconds: 190, title: 'Steps 2 & 3 · Pure vs HashSLH-DSA, contexts and modes' },
      { startSeconds: 274, title: 'What the validation lab tests: ACVP, CASTs and CAVP' },
      { startSeconds: 375, title: 'Step 4 · LMS vs XMSS vs SLH-DSA and CNSA 2.0 exclusion' },
      { startSeconds: 487, title: 'Exercises and deploying SLH-DSA in the right niche' },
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
