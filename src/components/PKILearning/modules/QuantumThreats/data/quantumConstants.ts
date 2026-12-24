// SPDX-License-Identifier: AGPL-3.0-only
export interface AlgorithmSecurityData {
  name: string
  type: 'classical' | 'pqc'
  category: 'asymmetric' | 'symmetric' | 'hash'
  classicalBits: number
  quantumBits: number
  quantumAttack: 'shor' | 'grover' | 'bht' | 'none'
  estimatedQubits: number | null
  status: 'broken' | 'weakened' | 'safe'
  notes: string
}

export const ALGORITHM_SECURITY_DATA: AlgorithmSecurityData[] = [
  // Classical asymmetric (broken by Shor's)
  {
    name: 'RSA-2048',
    type: 'classical',
    category: 'asymmetric',
    classicalBits: 112,
    quantumBits: 0,
    quantumAttack: 'shor',
    estimatedQubits: 1537,
    status: 'broken',
    notes:
      "Shor's algorithm factors N in polynomial time. The estimate used here: Gidney 2025 (Google Quantum AI, arXiv:2505.15917) — 1,409 logical qubits active at peak, 1,537 including idle patches (“fewer than 1600”); the paper’s Table 5, which the RSA-3072 and RSA-4096 rows here use, lists 1,399 for RSA-2048 because it leaves out idle patches. The estimate is for factoring RSA-2048 in under a week on fewer than 1M noisy physical qubits. Supersedes Chevignard–Fouque–Schrottenloher (ePrint 2024/222, published at CRYPTO 2025), which reached 1,730 logical qubits but at 2^36 Toffoli gates, and the older 2016-era estimate, where 2n+2 gives 4,098 (arXiv:1611.07995). A November 2026 preprint (Pappalardo et al., arXiv:2610.37839) compiles RSA-2048 with 1,433 logical qubits for cat-qubit hardware, using repeated runs (about 9.6 on average).",
  },
  {
    name: 'RSA-3072',
    type: 'classical',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 0,
    quantumAttack: 'shor',
    estimatedQubits: 2043,
    status: 'broken',
    notes:
      "Larger key does not help — Shor's scales polynomially with key size, and the revised circuits scale as n/2 + o(n). Gidney 2025 (Table 5) estimates 2,043 logical qubits for RSA-3072, not counting idle patches — down from the older 2016-era 2n+2 estimate, which gives 6,146 (arXiv:1611.07995). At comparable 128-bit classical security, 2026 256-bit elliptic-curve discrete-log estimates require even fewer logical qubits (\u22641,200 on secp256k1 per Google Quantum AI Mar 2026, with far fewer gates than the alternative, or 1,193 on P-256 at a much higher gate cost per Chevignard et al., EUROCRYPT 2026); the 2017 circuit for P-256 used 2,330 (Roetteler et al.).",
  },
  {
    name: 'RSA-4096',
    type: 'classical',
    category: 'asymmetric',
    classicalBits: 152,
    quantumBits: 0,
    quantumAttack: 'shor',
    estimatedQubits: 2692,
    status: 'broken',
    notes:
      'Even 4096-bit RSA provides zero post-quantum security. Gidney 2025 (Table 5) gives a revised estimate for this key size: 2,692 logical qubits (not counting idle patches) and 4.0e+10 Toffoli gates, far below the older 2016-era 2n+2 figure of 8,194 (Häner–Roetteler–Svore 2016, arXiv:1611.07995).',
  },
  {
    name: 'ECDSA P-256',
    type: 'classical',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 0,
    quantumAttack: 'shor',
    estimatedQubits: 1193,
    status: 'broken',
    notes:
      'Chevignard, Fouque and Schrottenloher (EUROCRYPT 2026, ePrint 2026/280) need 1,193 logical qubits for P-256. The price is far more gates: 2^38.98 Toffoli gates per run, and 22 runs on average. Roetteler et al. (2017, arXiv:1706.06752) needed 2,330 logical qubits for P-256, with about 1.26 \u00d7 10^11 Toffoli gates. Google Quantum AI\u2019s \u22641,200 figure (Mar 2026) is for secp256k1, a different curve. Still fewer qubits than the 2,043 estimated for RSA-3072, which has comparable classical strength.',
  },
  {
    name: 'ECDSA P-384',
    type: 'classical',
    category: 'asymmetric',
    classicalBits: 192,
    quantumBits: 0,
    quantumAttack: 'shor',
    estimatedQubits: 3484,
    status: 'broken',
    notes:
      'Shor’s algorithm applies to elliptic-curve cryptography at every curve size; a larger curve needs more logical qubits (Roetteler et al. 2017: 3,484 for a 384-bit curve).',
  },
  {
    name: 'X25519',
    type: 'classical',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 0,
    quantumAttack: 'shor',
    estimatedQubits: 1200,
    status: 'broken',
    notes:
      "Curve25519 ECDH falls to Shor's just like NIST curves. This module applies Google Quantum AI’s Mar 2026 secp256k1 estimate (\u22641,200 logical qubits) to Curve25519 as its own approximation; the paper gives no estimate for it.",
  },
  {
    name: 'Ed25519',
    type: 'classical',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 0,
    quantumAttack: 'shor',
    estimatedQubits: 1200,
    status: 'broken',
    notes:
      "EdDSA signatures rely on discrete log — vulnerable to Shor's. This module applies Google Quantum AI’s Mar 2026 secp256k1 estimate (\u22641,200 logical qubits) to Ed25519 as its own approximation; the paper gives no estimate for it.",
  },
  {
    name: 'ECDSA secp256k1',
    type: 'classical',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 0,
    quantumAttack: 'shor',
    estimatedQubits: 1200,
    status: 'broken',
    notes:
      'Google Quantum AI & Ethereum Foundation (Mar 2026): \u22641,200 logical qubits + \u226490M Toffoli gates breaks secp256k1 ECDLP via Shor\u2019s algorithm. Used in Bitcoin, Ethereum, and most blockchain protocols. Fewer qubits are possible at a higher gate cost: a July 2026 preprint (Luo et al., arXiv:2607.13816) reports 835 logical qubits for secp256k1 with about 2^30.88 (2 billion) Toffoli gates, more than twenty times Google\u2019s 90 million.',
  },
  // Symmetric (weakened by Grover's)
  {
    name: 'AES-128',
    type: 'classical',
    category: 'symmetric',
    classicalBits: 128,
    quantumBits: 64,
    quantumAttack: 'grover',
    estimatedQubits: 2953,
    status: 'weakened',
    notes:
      "Idealized Grover query bound: about 2^64 sequential AES evaluations instead of 2^128. That is a query count, not a gate, time or cost estimate: NIST's 2022 call for signature proposals puts AES-128 key recovery at 2^157/MAXDEPTH quantum gates under a circuit-depth limit, and NIST's PQC FAQ says applications can keep using AES-128, AES-192 or AES-256. Authority policy differs: NSA CNSA 2.0 asks national security systems to use 256-bit AES keys.",
  },
  {
    name: 'AES-192',
    type: 'classical',
    category: 'symmetric',
    classicalBits: 192,
    quantumBits: 96,
    quantumAttack: 'grover',
    estimatedQubits: 4449,
    status: 'weakened',
    notes:
      'Idealized Grover query bound of 96 bits, a query count rather than a cost estimate. NIST uses AES-192 key search as its Category 3 reference; whether 192-bit keys are acceptable depends on the authority (NSA CNSA 2.0 asks national security systems to use 256-bit AES keys).',
  },
  {
    name: 'AES-256',
    type: 'classical',
    category: 'symmetric',
    classicalBits: 256,
    quantumBits: 128,
    quantumAttack: 'grover',
    estimatedQubits: 6681,
    status: 'safe',
    notes:
      'Idealized Grover query bound of 128 bits. NIST uses AES-256 key search as its Category 5 reference, and NSA CNSA 2.0 asks national security systems to use 256-bit AES keys. The margin is smaller on paper, but AES-256 is not broken. The bound is a query count, not a proof that no better attack exists.',
  },
  // Hash functions (weakened by Grover's for preimage, BHT for collision)
  {
    name: 'SHA-256',
    type: 'classical',
    category: 'hash',
    classicalBits: 128,
    quantumBits: 85,
    quantumAttack: 'bht',
    estimatedQubits: null,
    status: 'safe',
    notes:
      'Collision resistance: 128-bit classical → ~85-bit quantum (BHT algorithm). Preimage: 256 → 128-bit. The margin is smaller on paper, but SHA-256 is not broken.',
  },
  {
    name: 'SHA-384',
    type: 'classical',
    category: 'hash',
    classicalBits: 192,
    quantumBits: 128,
    quantumAttack: 'bht',
    estimatedQubits: null,
    status: 'safe',
    notes: 'Collision resistance: 192-bit classical → ~128-bit quantum. Remains secure.',
  },
  {
    name: 'SHA-512',
    type: 'classical',
    category: 'hash',
    classicalBits: 256,
    quantumBits: 170,
    quantumAttack: 'bht',
    estimatedQubits: null,
    status: 'safe',
    notes: 'Collision resistance: 256-bit classical → ~170-bit quantum. Remains secure.',
  },
  {
    name: 'SHA3-256',
    type: 'classical',
    category: 'hash',
    classicalBits: 128,
    quantumBits: 85,
    quantumAttack: 'bht',
    estimatedQubits: null,
    status: 'safe',
    notes: 'Same quantum impact as SHA-256. Sponge construction provides no quantum advantage.',
  },
  // PQC algorithms (safe)
  {
    name: 'ML-KEM-512',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 128,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes: 'NIST Level 1. Lattice-based KEM resistant to all known quantum attacks.',
  },
  {
    name: 'ML-KEM-768',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 192,
    quantumBits: 192,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes:
      'NIST security category 3: FIPS 203 claims at least the difficulty of AES-192 key search, a category label rather than a measured classical or quantum attack cost. The same bit figure is shown for classical and quantum because no efficient quantum attack on the underlying problem is known, which is not a proof of identical work. NIST recommends it as the default parameter set.',
  },
  {
    name: 'ML-KEM-1024',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 256,
    quantumBits: 256,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes: 'NIST Level 5. Highest security parameter set.',
  },
  {
    name: 'ML-DSA-44',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 128,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes: 'NIST Level 2. Lattice-based digital signature.',
  },
  {
    name: 'ML-DSA-65',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 192,
    quantumBits: 192,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes:
      'NIST security category 3: FIPS 204 claims at least the difficulty of AES-192 key search, a category label rather than a measured classical or quantum attack cost. The same bit figure is shown for classical and quantum because no efficient quantum attack on the underlying problem is known, which is not a proof of identical work.',
  },
  {
    name: 'ML-DSA-87',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 256,
    quantumBits: 256,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes: 'NIST Level 5. Highest security signature parameter set.',
  },
  {
    name: 'SLH-DSA-128s',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 128,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes: 'NIST Level 1. Hash-based, conservative security assumptions. Small signature variant.',
  },
  {
    name: 'SLH-DSA-192s',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 192,
    quantumBits: 192,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes: 'NIST Level 3. Hash-based signature, small variant.',
  },
  {
    name: 'SLH-DSA-256s',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 256,
    quantumBits: 256,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes: 'NIST Level 5. Hash-based signature, small variant.',
  },
  {
    name: 'FN-DSA-512',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 128,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes:
      'NIST Level 1. Compact lattice-based signature (NTRU lattice). FIPS 206 (FN-DSA) is still under development: as of December 2026 it is listed in neither final nor public-draft status, so check NIST’s publication record before relying on it.',
  },
  {
    name: 'HQC-128',
    type: 'pqc',
    category: 'asymmetric',
    classicalBits: 128,
    quantumBits: 128,
    quantumAttack: 'none',
    estimatedQubits: null,
    status: 'safe',
    notes: 'NIST Level 1. Code-based KEM, selected March 2025 (NIST IR 8545).',
  },
]

/**
 * What a CRQC_ESTIMATES entry actually is (ruling R5, 2026-09-24). Only an
 * `arrival-forecast` says when a CRQC may exist; the others are dates for
 * finishing a migration or advice to start one, and must never be shown or
 * averaged as a forecast.
 *   arrival-forecast       — a published forecast of CRQC arrival
 *   migration-deadline     — a regulator's date to finish migrating
 *   planning-guidance      — advice to plan/migrate, no arrival date
 *   site-derived-scenario  — a range THIS site derived; the source makes no
 *                            arrival claim
 */
export type CrqcEstimateKind =
  'arrival-forecast' | 'migration-deadline' | 'planning-guidance' | 'site-derived-scenario'

export const CRQC_ESTIMATE_KIND_LABELS: Record<CrqcEstimateKind, string> = {
  'arrival-forecast': 'Expert forecast',
  'migration-deadline': 'Migration deadline',
  'planning-guidance': 'Planning guidance',
  'site-derived-scenario': 'Scenario derived by this site',
}

export interface CRQCEstimate {
  source: string
  kind: CrqcEstimateKind
  yearLow: number
  yearHigh: number
  confidence: string
  notes: string
  /** Link to the primary publication, so the citation on the Threats page can
   *  be hyperlinked instead of standing as unverifiable free text. */
  url: string
  /**
   * ISO date this estimate was last checked against its cited source
   * (`url`) — NOT the source's own publish date. Missing or older than 180
   * days flags this row as stale-refresh in the maintenance pipeline
   * (deferred-items plan Finding E). Stamped by a human re-verifying the
   * claim, never machine-drafted — quantum-capability claims are never
   * judged or drafted by machine (crqc-watch's existing content-truth rule).
   */
  lastReviewed?: string
  /**
   * For an `arrival-forecast` that is a survey: what the survey itself reports, in
   * its own words. The page shows these figures, not a year span: the survey gives
   * probabilities within 10 and 15 years of its publication, not years.
   */
  survey?: { within10: string; within15: string; experts: number; name: string }
  /**
   * The published claim this estimate is (see `@/data/openClaimsData`). The Quantum Threats
   * module and the Threats page show that claim's card (state, sources with their exact words,
   * what changed from an earlier statement) next to the estimate. Only the claim's state and
   * quotes come from the claims file; the years above are unchanged.
   */
  claimId?: string
}

/**
 * The CRQC-related dates the Threats page cites, each marked with what it
 * actually is (`kind`, ruling R5, 2026-09-24). Only the Global Risk Institute
 * survey is a CRQC *arrival* forecast. NIST IR 8547, NSA CNSA 2.0 and ANSSI
 * give migration deadlines; BSI gives planning guidance; the Google Quantum AI
 * & Ethereum Foundation range is derived by this site from a resource
 * estimate (the paper makes no arrival claim). Deadlines are shown separately
 * and attributed, never averaged into the forecast. The canonical planning
 * triple (2030 / 2035 / 2040) used by the Learn workshops lives in
 * `regulatoryTimelines.ts` (`CRQC_ESTIMATES` object), a separate constant.
 */
export const CRQC_ESTIMATES: CRQCEstimate[] = [
  {
    source: 'Global Risk Institute (2025)',
    claimId: 'crqc-gri-2025-timeline',
    kind: 'arrival-forecast',
    yearLow: 2030,
    yearHigh: 2041,
    confidence:
      'quite possible (28-49%) within the next 10 years, likely (51-70%) in the next 15 (GRI 2025 survey, published March 2026)',
    notes:
      '26-expert survey (March 2026): a cryptographically relevant quantum computer is "quite possible" (28-49%) within the next 10 years and "likely" (51-70%) within 15, and the experts believe the timeline has accelerated from previous reports. The years 2030\u20132041 are a planning range set by this site, not a survey result.',
    url: 'https://globalriskinstitute.org/publication/quantum-threat-timeline-report-2025b/',
    // Re-checked against the report page on 2026-10-03 (open claim
    // crqc-gri-2025-timeline, same URL and quote).
    lastReviewed: '2026-10-03',
    survey: {
      within10: '28\u201349%',
      within15: '51\u201370%',
      experts: 26,
      name: 'Global Risk Institute 2025',
    },
  },
  {
    source: 'NIST IR 8547 (final, Oct 2026)',
    claimId: 'crqc-nist-ir8547-dates',
    kind: 'migration-deadline',
    yearLow: 2030,
    yearHigh: 2035,
    confidence: 'Planning horizon',
    notes:
      'Deprecate quantum-vulnerable public-key crypto (RSA/ECC) after 2030, disallow it under NIST standards and guidelines after 2035. These are NIST transition milestones, not a prediction that a CRQC will arrive by either date. Re-verified 2026-11-18 against NIST’s final publication record; the final version was published on 27 October 2026, replacing the November 2024 initial public draft.',
    url: 'https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf',
    lastReviewed: '2026-11-18',
  },
  {
    source: 'NSA CNSA 2.0 FAQ version 2.2 (October 2026)',
    claimId: 'crqc-nsa-cnsa2-faq-v22-dates',
    kind: 'migration-deadline',
    yearLow: 2030,
    yearHigh: 2031,
    confidence: 'Mandate',
    notes:
      'Migration MANDATE dates, not a CRQC-arrival prediction. NSA FAQ version 2.2 states that new National Security System acquisitions must be CNSA 2.0-compliant from 1 January 2027, equipment and services that cannot support CNSA 2.0 must be phased out by 31 December 2030 unless an exception is granted, and CNSA 2.0 algorithms are mandated by 31 December 2031, unless otherwise noted. The separate 2035 NSM-10 goal must not be presented as a CNSA 2.0 mandate.',
    url: 'https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF',
    lastReviewed: '2026-10-17',
  },
  {
    source: 'ANSSI France (2022 paper; current FAQ)',
    claimId: 'crqc-anssi-phase3',
    kind: 'migration-deadline',
    yearLow: 2030,
    yearHigh: 2030,
    confidence: 'Purchasing recommendation and milestones, not a CRQC forecast',
    notes:
      "ANSSI gives no CRQC arrival date. Its current FAQ on post-quantum cryptography states: « L'ANSSI indique qu'il ne sera pas raisonnable d'acheter des produits qui n'intègrent pas de la PQC après 2030 » (it will not be reasonable to buy products that do not include post-quantum cryptography after 2030). ANSSI aims to introduce post-quantum obligations for product qualification from 2027. The FAQ says ANSSI's post-quantum recommendations, including hybridization, are not a regulatory obligation today (« n'ont pas à ce jour de caractère d'obligation réglementaire »), but that for the regulated perimeter hybridization is mandatory (« l'hybridation est obligatoire »); it describes that perimeter as defense-classified data and data marked Diffusion Restreinte, vital information systems (SAIV) and ANSSI product certifications and qualifications. It strongly insists on hybrid protection wherever post-quantum protection is needed. The FAQ updates ANSSI's 2022 position paper (updated 2023), which still stands: a three-phase roadmap in which standalone post-quantum cryptography becomes an option \"probably not earlier than 2030\". FAQ read 3 October 2026; it refers to events of early October 2025.",
    url: 'https://cyber.gouv.fr/enjeux-technologiques/cryptographie-post-quantique/faq-pqc/',
    lastReviewed: '2026-10-03',
  },
  {
    source: 'BSI Germany (TR-02102-1, 2026-01)',
    claimId: 'crqc-bsi-tr02102-2026-dates',
    kind: 'planning-guidance',
    yearLow: 2030,
    yearHigh: 2035,
    confidence: 'Migration recommendations, not a forecast',
    notes:
      'Source: BSI Technical Guideline TR-02102-1, version 2026-01 (23 January 2026). Classical key agreement alone is recommended only until the end of 2031. For applications with very high protection requirements, the transition to quantum-safe mechanisms should already take place by the end of 2030. Classical signature mechanisms are recommended only until the end of 2035. BSI recommends using quantum-safe mechanisms in hybrid form, combined with a classical method; hash-based signatures may in principle be used alone, provided their implementation security is carefully considered (BSI limits stateful schemes such as LMS and XMSS to special scenarios where error-free state management can be guaranteed). These are BSI migration recommendations, not a prediction of when a quantum computer will exist. Separately, BSI\'s 2021 brochure "Quantum-safe cryptography – fundamentals, current developments and recommendations" says BSI works under the hypothesis that cryptographically relevant quantum computers will be available in the early 2030s, and describes this as a timeline for risk assessment, not a forecast of availability.',
    url: 'https://www.bsi.bund.de/SharedDocs/Downloads/EN/BSI/Publications/TechGuidelines/TG02102/BSI-TR-02102-1.pdf?__blob=publicationFile',
    lastReviewed: '2026-10-03',
  },
]

/**
 * The ONE CRQC window the site shows (ruling R5, 2026-09-24) — derived only
 * from the `arrival-forecast` entries of CRQC_ESTIMATES (today: the Global
 * Risk Institute 2025 survey, 2030–2041). Migration deadlines and planning
 * guidance are excluded: neither says when a CRQC will exist. (The site no longer
 * publishes a range of its own; the `site-derived-scenario` kind stays for the day
 * a reviewed one returns.) Every Threats-page surface (capability strip, trajectory
 * chart, exposure hero, economics calculator, mobile screen) and the
 * QuantumThreats Learn module read this function, so they agree by
 * construction.
 */
export interface CrqcForecast {
  /** Earliest yearLow across the arrival forecasts. */
  low: number
  /** Latest yearHigh across the arrival forecasts. */
  high: number
  /**
   * A single year for the calculators that need one (Mosca's Z): the midpoint
   * of the forecast window, rounded DOWN — the earlier year is the safer
   * planning assumption. A calculator default, not a forecast of its own;
   * every calculator lets the reader move it.
   */
  planningYear: number
  /** The arrival-forecast entries the window comes from. */
  sources: CRQCEstimate[]
  /** "one expert survey" / "2 expert surveys". */
  sourceCountLabel: string
  /**
   * The one wording a page shows for the forecast. For a single survey it is the
   * survey's own words (no years): "CRQC expert survey: “quite possible” (28–49%)
   * within 10 years, “likely” (51–70%) within 15 (Global Risk Institute 2025, 26
   * experts)". With no survey figures it falls back to the old "…: 2030–2041".
   */
  label: string
  /** The big figure for a headline card: "28–49%" (within 10 years), else "2030–2041". */
  headline: string
  /** "planning range 2030–2041, set by this site": what `low`, `high` and `planningYear` are. */
  rangeLabel: string
}

export function getCrqcForecast(): CrqcForecast {
  const sources = CRQC_ESTIMATES.filter((e) => e.kind === 'arrival-forecast')
  const low = Math.min(...sources.map((e) => e.yearLow))
  const high = Math.max(...sources.map((e) => e.yearHigh))
  const sourceCountLabel =
    sources.length === 1 ? 'one expert survey' : `${sources.length} expert surveys`
  // `low`, `high` and `planningYear` are the calculators' planning range (set by this site);
  // a survey's own figures are probabilities, so a page shows those instead of a year span.
  const survey = sources.length === 1 ? sources[0].survey : undefined
  return {
    low,
    high,
    planningYear: Math.floor((low + high) / 2),
    sources,
    sourceCountLabel,
    label: survey
      ? `CRQC expert survey: \u201Cquite possible\u201D (${survey.within10}) within 10 years, \u201Clikely\u201D (${survey.within15}) within 15 (${survey.name}, ${survey.experts} experts)`
      : `CRQC expert forecast: ${low}\u2013${high} (${sourceCountLabel})`,
    headline: survey ? survey.within10 : `${low}\u2013${high}`,
    rangeLabel: `planning range ${low}\u2013${high}, set by this site`,
  }
}

/** The migration deadlines and planning guidance — shown separately from the
 *  forecast, attributed, and labeled as what they are. */
export function getCrqcMigrationDeadlines(): CRQCEstimate[] {
  return CRQC_ESTIMATES.filter(
    (e) => e.kind === 'migration-deadline' || e.kind === 'planning-guidance'
  )
}

/** "2030–2035", or just "2030" when the source gives a single year. */
export function formatEstimateYears(e: Pick<CRQCEstimate, 'yearLow' | 'yearHigh'>): string {
  return e.yearLow === e.yearHigh ? `${e.yearLow}` : `${e.yearLow}\u2013${e.yearHigh}`
}

/** Ranges this site derived from a source that makes no arrival claim. */
export function getCrqcSiteDerivedScenarios(): CRQCEstimate[] {
  return CRQC_ESTIMATES.filter((e) => e.kind === 'site-derived-scenario')
}

export const NIST_SECURITY_LEVELS = [
  { level: 1, description: 'At least as hard as AES-128 key recovery', aesEquivalent: 128 },
  { level: 2, description: 'At least as hard as SHA-256 collision', aesEquivalent: 128 },
  { level: 3, description: 'At least as hard as AES-192 key recovery', aesEquivalent: 192 },
  { level: 4, description: 'At least as hard as SHA-384 collision', aesEquivalent: 192 },
  { level: 5, description: 'At least as hard as AES-256 key recovery', aesEquivalent: 256 },
]

export interface QuantumComputerRecord {
  name: string
  vendor: string
  year: number
  physicalQubits: number
  estimatedLogicalQubits: number // approximate, based on published experimental results
  qubitType: string
  notes: string
}

export const CURRENT_QUANTUM_COMPUTERS: QuantumComputerRecord[] = [
  {
    name: 'Condor',
    vendor: 'IBM',
    year: 2023,
    physicalQubits: 1121,
    estimatedLogicalQubits: 0,
    qubitType: 'Superconducting',
    notes:
      'Largest superconducting qubit count to date. NISQ era — no fault-tolerant logical qubits demonstrated (corrected 2026-07-16: a prior value of 5 here was unsupported and contradicted this row’s own note).',
  },
  {
    name: 'Heron r2',
    vendor: 'IBM',
    year: 2024,
    physicalQubits: 156,
    estimatedLogicalQubits: 0,
    qubitType: 'Superconducting',
    notes:
      'Processor optimized for quality over quantity. IBM publishes no logical qubit count for it.',
  },
  {
    name: 'Willow',
    vendor: 'Google',
    year: 2024,
    physicalQubits: 105,
    estimatedLogicalQubits: 1,
    qubitType: 'Superconducting',
    notes:
      'First below-threshold surface code (Nature, Dec 2024): ONE distance-7 logical qubit at 0.143% error/cycle, error suppression Λ=2.14 per +2 distance, 2.4× beyond break-even. Oct 2025 fidelities: 99.97% 1-qubit, 99.88% 2-qubit, 99.5% readout; "Quantum Echoes" verifiable advantage (~13,000× on an OTOC task).',
  },
  {
    name: 'Atom Computing / Microsoft array',
    vendor: 'Microsoft + Atom Computing',
    year: 2024,
    physicalQubits: 256,
    estimatedLogicalQubits: 24,
    qubitType: 'Neutral atom',
    notes:
      'Nov 2024: created and entangled 24 logical qubits (ran computations on 28) using Microsoft’s error-correction protocols on Atom Computing’s neutral-atom array (arXiv:2411.11822) — the actual 2024 state of the art (a prior trajectory-chart value of ~10 for 2024 undercounted this). Follow-on "Magne" system is a 50-logical-qubit system projected to be commercially available by late 2026 or early 2027.',
  },
  {
    name: 'H2-1',
    vendor: 'Quantinuum',
    year: 2024,
    physicalQubits: 56,
    estimatedLogicalQubits: 12,
    qubitType: 'Trapped ion',
    notes:
      'Up to 12 logical qubits in a 2024 preprint (arXiv:2409.04628, tesseract code). Superseded by Helios (2025).',
  },
  {
    name: 'Nighthawk',
    vendor: 'IBM',
    year: 2025,
    physicalQubits: 120,
    estimatedLogicalQubits: 0,
    qubitType: 'Superconducting',
    notes:
      'Nov 2025 flagship NISQ processor (IBM Quantum Nighthawk and Loon announcement, 12 November 2025): 120 qubits on a square lattice with 218 tunable couplers (4 nearest neighbors). No fault-tolerant logical qubits yet; IBM says Nighthawk-based systems could support up to 15,000 two-qubit gates, enabled by 1,000 or more connected qubits, by 2028. Loon, launched alongside, is an experimental processor with the key components for fault-tolerant computing, and IBM decoded errors in real time (under 480 nanoseconds) using qLDPC codes, on its path to a large-scale fault-tolerant quantum computer by 2029.',
  },
  {
    name: 'Helios',
    vendor: 'Quantinuum',
    year: 2025,
    physicalQubits: 98,
    estimatedLogicalQubits: 48,
    qubitType: 'Trapped ion',
    notes:
      'Nov 2025: 98 fully connected ¹³⁷Ba⁺ qubits at ~99.92% two-qubit gate fidelity (the Helios paper reports 7.9 × 10⁻⁴ average two-qubit infidelity). A February 2026 preprint (arXiv:2602.22211) ran up to 48 logical qubits in an error-correcting code (concatenated Iceberg codes, distance 4) and up to 94 in a code that only detects errors, discarding runs that flagged errors. Encoded runs did better than unencoded ones.',
  },
  {
    name: 'Neutral-atom FT processor',
    vendor: 'QuEra / Harvard / MIT',
    year: 2025,
    physicalQubits: 448,
    estimatedLogicalQubits: 96,
    qubitType: 'Neutral atom',
    notes:
      'Nov 2025 (Nature; arXiv:2506.20661): ran algorithms with up to 96 logical qubits on 448 atoms — the most verified logical qubits of any platform. A separate surface-code test on the same system showed below-threshold error correction (2.14×). It also reported the first logical magic-state distillation. A separate array was run continuously for over 2 hours; Caltech separately demonstrated a 6,100-atom tweezer array (arXiv:2403.12021, 99.98% single-qubit accuracy). Demonstrated logical qubits are far less reliable than the 835 or more that published attack circuits for 256-bit curves need.',
  },
]

export interface CrqcDriver {
  /** Short driver label shown as the row heading. */
  category: string
  /** Plain, jargon-free one-liner shown visibly under each factor. */
  layman: string
  /** One-sentence description of how this driver pulls the timeline in (hover detail). */
  summary: string
  /** Concrete, sourced evidence (figures + who/when) backing the summary. */
  evidence: string
}

/**
 * The forces accelerating progress toward a cryptographically relevant quantum
 * computer (CRQC). The threat moves on TWO axes: hardware scaling *up* (more,
 * better qubits) and the resource target shrinking *down* (fewer qubits needed
 * to run the attack). Crucially, the biggest qubit-count reductions to date came
 * from algorithms and error-correction math — not AI, which so far accelerates
 * the supporting work. Figures are drawn from the 2024–2026 sources tracked in
 * `CRQC_ESTIMATES` / `CURRENT_QUANTUM_COMPUTERS` and the Threats research pack.
 */
export const CRQC_DRIVERS: CrqcDriver[] = [
  {
    category: 'Algorithms',
    layman:
      'Smarter math means a code-breaking quantum computer needs far fewer qubits than we once thought.',
    summary:
      'Smarter factoring and discrete-log algorithms keep cutting the qubits an attack needs.',
    evidence:
      'RSA-2048 physical-qubit cost fell ~20×: ~20M (Gidney+Ekerå 2019) → <1M (Gidney 2025). Logical-qubit counts fell alongside it: RSA-2048 from 2n+2, which gives 4,098 (2016-era, arXiv:1611.07995), to 1,730 (Chevignard et al., CRYPTO 2025) to 1,537 (Gidney 2025). For 256-bit curves, fewer qubits cost more gates: secp256k1 takes \u22641,200 logical qubits at \u226490M Toffoli gates (Google Quantum AI + Ethereum Foundation, Mar 2026) or 835 at about 2^30.88 (Luo et al., July 2026 preprint); P-256 takes 1,193 at 2^38.98 Toffolis per run across 22 runs (Chevignard et al., EUROCRYPT 2026).',
  },
  {
    category: 'Error correction',
    layman:
      'Clever ways to combine many shaky qubits into one dependable “logical” qubit — with much less waste.',
    summary: 'New codes pack more reliable logical qubits into far fewer physical ones.',
    evidence:
      'qLDPC / bivariate-bicycle codes ~10× less overhead (IBM gross code: 12 logical in 288 physical); magic-state cultivation and yoked surface codes; Pinnacle projects RSA-2048 <100k physical qubits (2026).',
  },
  {
    category: 'AI / ML',
    layman:
      'Machine learning helps tune the hardware, catch errors faster, and design better circuits — a helper, not the main driver yet.',
    summary:
      'AI speeds the supporting work — decoding, calibration, circuit design — but is not yet the headline driver.',
    evidence:
      'AlphaQubit neural decoder (Nature 2024); reinforcement-learning control on Willow (3.5× logical stability, 2025); AlphaTensor-Quantum (arXiv:2402.14396) cut T-gate counts on benchmark circuits.',
  },
  {
    category: 'Hardware',
    layman:
      'Bigger chips with more qubits, plus ways to wire many chips together into one larger machine.',
    summary: 'Modular chips and interconnects push qubit counts toward fault-tolerant scale.',
    evidence:
      'IBM Nighthawk + L-couplers (roadmap 1,080 connected qubits 2028; Starling 200 logical qubits 2029); neutral-atom arrays past 3,000 atoms; IonQ roadmap to millions of physical qubits.',
  },
  {
    category: 'Noise reduction',
    layman:
      'Making each qubit quieter and each step more accurate, so small mistakes don’t pile up into failure.',
    summary:
      'Higher gate fidelity and below-threshold operation make every added qubit actually help.',
    evidence:
      'Two-qubit gate fidelity now exceeds 99.9% (Helios 99.92%, IonQ 99.99%); Willow demonstrated below-threshold error correction (Λ=2.14); neutral-atom erasure conversion.',
  },
  {
    category: 'HPC / architecture',
    layman:
      'Several rival qubit technologies are improving at once, now paired with classical supercomputers to run them.',
    summary:
      'Several qubit technologies are maturing in parallel, now tightly coupled to classical AI/HPC.',
    evidence:
      'Superconducting, trapped-ion, neutral-atom and photonic platforms all advancing; NVIDIA NVQLink couples GPUs to QPUs (<4 µs) for real-time decoding; Google now pursuing two modalities.',
  },
]

/**
 * Logical qubits to break a named target with Shor's algorithm, taken from
 * published circuits that keep the gate count moderate. They are not the lowest
 * counts published: fewer qubits are possible at a much higher gate count
 * (835 for secp256k1, arXiv:2607.13816, preprint).
 */
export const CRQC_QUBIT_THRESHOLDS = {
  /** secp256k1 / Bitcoin ECC-256 — Google Quantum AI + Ethereum Foundation, 2026 (≤1,200 logical). */
  bitcoinEcc256: 1200,
  /** RSA-2048 — Gidney 2025, arXiv:2505.15917 (1,537 logical qubits incl. idle patches). */
  rsa2048: 1537,
} as const

/**
 * Primary sources for every qubit-count figure in this file.
 *
 * These numbers are the module's most consequential claims and they move often,
 * so each one is pinned to the paper it came from. Two of the four are already
 * library rows (`ref-gidney-factor-rsa`, `Google-QuantumAI-EC-Crypto-Quantum-2026`);
 * the two Chevignard et al. papers are cited here directly because a reader who
 * hits the author name in the UI otherwise has nowhere to go.
 *
 * Note there are TWO distinct Chevignard–Fouque–Schrottenloher papers and they
 * solve different problems — conflating them is what this block exists to prevent.
 * ePrint 2024/222 (published at CRYPTO 2025) is about RSA *factoring*;
 * ePrint 2026/280 (published at EUROCRYPT 2026) is about elliptic-curve
 * *discrete logarithms*. Cite the ePrint number AND the venue: the ePrint year is
 * when the preprint was first posted, the venue year is when it was published, and
 * they differ by a year in both cases.
 */
export const QUBIT_ESTIMATE_SOURCES = {
  /** RSA-2048, current best: 1,409 active / 1,537 incl. idle; <1M noisy physical qubits. */
  gidney2025: 'https://arxiv.org/abs/2505.15917',
  /** RSA-2048 factoring, 1,730 logical qubits at 2^36 Toffoli gates. CRYPTO 2025. */
  cfs2024Factoring: 'https://eprint.iacr.org/2024/222',
  /** P-256 ECDLP, 1,193 logical qubits (3.12n + o(n)), 2^38.98 Toffolis x22. EUROCRYPT 2026. */
  cfs2026EllipticCurves: 'https://eprint.iacr.org/2026/280',
  /** secp256k1 ECDLP: 1,200 logical qubits @ 90M Toffoli, or 1,450 @ 70M. */
  googleQuantumAiEcc2026:
    'https://quantumai.google/static/site-assets/downloads/cryptocurrency-whitepaper.pdf',
  /** secp256k1 ECDLP: 835 logical qubits @ 2^30.88 Toffoli. Preprint, July 2026. */
  luo2026EllipticCurves: 'https://arxiv.org/abs/2607.13816',
} as const

export interface CrqcTrajectoryPoint {
  year: number
  /** Best DEMONSTRATED logical qubits that year (real hardware; historical). */
  demonstrated?: number
  /**
   * Forecast band [conservative, aggressive] in logical qubits, spanning published
   * vendor roadmaps (e.g. IBM Starling 200 logical by 2029 at the low end; IonQ's
   * 40k–80k-by-2030 at the high end). A projection of the spread, NOT a prediction.
   */
  forecast?: [number, number]
}

/**
 * Logical-qubit trajectory: 5 years of demonstrated progress + a 10-year forecast
 * band. Demonstrated points track the best per-year result from
 * `CURRENT_QUANTUM_COMPUTERS` (2023 ~5 → 2024 ~24 → 2025 96; 2026 unchanged at 96 as
 * of December 2026, no verified record beyond QuEra's 96 yet). The forecast band is
 * deliberately wide because vendor roadmaps diverge by orders of magnitude. Read
 * against `CRQC_QUBIT_THRESHOLDS`, the chart shows how close Q-Day is: the band
 * crosses the Bitcoin/ECC line around 2028–2032.
 */
export const CRQC_TRAJECTORY: CrqcTrajectoryPoint[] = [
  { year: 2020, demonstrated: 1 },
  { year: 2021, demonstrated: 1 },
  { year: 2022, demonstrated: 2 },
  { year: 2023, demonstrated: 5 },
  { year: 2024, demonstrated: 24 },
  { year: 2025, demonstrated: 96 },
  { year: 2026, demonstrated: 96, forecast: [96, 96] },
  { year: 2027, forecast: [130, 800] },
  { year: 2028, forecast: [170, 4000] },
  { year: 2029, forecast: [220, 20000] },
  { year: 2030, forecast: [400, 80000] },
  { year: 2031, forecast: [800, 120000] },
  { year: 2032, forecast: [1600, 180000] },
  { year: 2033, forecast: [3200, 240000] },
  { year: 2034, forecast: [6000, 300000] },
  { year: 2035, forecast: [12000, 360000] },
]

export interface CrqcDriverMilestone {
  /** Driver axis this milestone belongs to (one row per axis in the timeline). */
  axis: string
  year: number
  /** Short, cited description of the advance. */
  label: string
  /** Very short chip label (year is shown separately). */
  short: string
  /** True for roadmap/projected milestones (rendered hollow/dashed). */
  forecast?: boolean
}

/**
 * Dated milestones per contributing factor, sharing the trajectory chart's
 * 2020–2035 x-axis. Each shows WHICH axis delivered a step-change toward more
 * capable quantum computers and WHEN — so the logical-qubit curve can be read
 * against the forces driving it. Past milestones are demonstrated/published;
 * `forecast: true` marks vendor-roadmap targets.
 */
export const CRQC_DRIVER_MILESTONES: CrqcDriverMilestone[] = [
  {
    axis: 'Hardware',
    year: 2023,
    short: 'IBM Condor 1,121q',
    label: 'IBM Condor — 1,121 physical qubits',
  },
  {
    axis: 'Hardware',
    year: 2025,
    short: 'Nighthawk + Helios',
    label: 'IBM Nighthawk (120q) + Loon; Quantinuum Helios (98q, 48 logical)',
  },
  {
    axis: 'Hardware',
    year: 2029,
    short: 'IBM Starling 200 LQ',
    label: 'IBM Starling — 200 logical qubits',
    forecast: true,
  },
  {
    axis: 'Algorithms',
    year: 2024,
    short: 'CFS 1,730 LQ',
    label: 'Chevignard–Fouque–Schrottenloher (CRYPTO 2025) — 1,730 logical for RSA-2048',
  },
  {
    axis: 'Algorithms',
    year: 2025,
    short: 'Gidney 1,537 LQ',
    label: 'Gidney — RSA-2048 in 1,537 logical / <1M physical qubits (~20× cut)',
  },
  {
    axis: 'Algorithms',
    year: 2026,
    short: 'ECC 1,193-1,200 LQ',
    label:
      'Google Quantum AI + Ethereum Foundation (1,200 LQ, secp256k1) and CFS at EUROCRYPT 2026 (1,193 LQ, P-256; ePrint 2026/280)',
  },
  {
    axis: 'Error correction',
    year: 2024,
    short: 'qLDPC gross code ~10×',
    label: 'IBM qLDPC gross code — ~10× less overhead',
  },
  {
    axis: 'Error correction',
    year: 2025,
    short: 'logical magic-state distillation',
    label: 'QuEra — first logical magic-state distillation',
  },
  {
    axis: 'Noise reduction',
    year: 2024,
    short: 'Willow below-threshold',
    label: 'Google Willow — below-threshold QEC (Λ=2.14)',
  },
  {
    axis: 'Noise reduction',
    year: 2025,
    short: '2-qubit fidelity >99.9%',
    label: 'Two-qubit fidelity >99.9% (Helios 99.92%, IonQ 99.99%)',
  },
  {
    axis: 'AI / ML',
    year: 2024,
    short: 'AlphaQubit decoder',
    label: 'AlphaQubit neural decoder (Nature)',
  },
  {
    axis: 'AI / ML',
    year: 2025,
    short: 'RL control; AlphaTensor-Q',
    label: 'RL control on Willow (3.5×); AlphaTensor-Quantum (fewer T-gates)',
  },
  {
    axis: 'HPC / architecture',
    year: 2025,
    short: 'NVIDIA NVQLink',
    label: 'NVIDIA NVQLink — GPU↔QPU real-time decoding (<4 µs)',
  },
  {
    axis: 'HPC / architecture',
    year: 2026,
    short: 'Google 2nd modality; HPC co-location',
    label: 'Google adds neutral-atom modality; quantum-HPC-AI co-location',
  },
]

export interface CrqcModalityTrack {
  /** Qubit technology / modality. */
  technology: string
  /** Main vendor examples pursuing this technology. */
  vendors: string
  /** Best demonstrated logical qubits to date (0 = none demonstrated yet / NISQ). */
  bestLogical: number
  /** Largest physical-qubit count demonstrated on this modality. */
  bestPhysical: number
  /** Tooltip-ready explanation of the approach and its trade-offs. */
  note: string
  /** Plain-English, one-line recent advance on this technology. */
  recentProgress: string
  /** Plain-English, one-line difficulty this approach must overcome to scale. */
  scaleChallenge: string
}

/**
 * The competing quantum-technology tracks toward a CRQC, with their main vendor
 * examples and current best demonstrated figures. Different modalities scale
 * differently — neutral atoms and trapped ions lead on demonstrated logical
 * qubits, superconducting on physical-qubit count and gate speed, photonics on
 * manufacturability. Figures reflect the 2024–2026 state of the art.
 */
export const CRQC_MODALITY_TRACKS: CrqcModalityTrack[] = [
  {
    technology: 'Neutral atom',
    vendors: 'QuEra, Atom Computing, Pasqal',
    bestLogical: 96,
    bestPhysical: 6100,
    note: 'Optical-tweezer arrays with reconfigurable any-to-any connectivity; most demonstrated logical qubits to date, and Caltech has run an array past 6,100 atoms (arXiv:2403.12021); atoms operate near room temperature. Slower gate clock than superconducting. QuEra’s Jun 2026 "gigaquop" roadmap targets over 1,000 logical qubits.',
    recentProgress:
      'Just ran the most error-corrected qubits of any machine yet (96 “logical” qubits) and separately packed over 6,000 atoms into one array (Caltech, arXiv:2403.12021) — not yet the same machine, but both records on the same technology.',
    scaleChallenge:
      'Operations are slow and atoms keep drifting out of their laser traps — both have to improve a lot to reach the millions of qubits an attack needs.',
  },
  {
    technology: 'Trapped ion',
    vendors: 'Quantinuum, IonQ',
    bestLogical: 48,
    bestPhysical: 98,
    note: 'Highest gate fidelities (>99.9%) and all-to-all connectivity via ion shuttling (QCCD). Fewer physical qubits and slower clock speeds, but very clean operations — Quantinuum Helios ran up to 48 error-corrected logical qubits (preprint, February 2026).',
    recentProgress:
      'Quantinuum’s Helios machine used its 98 ions to run up to 48 error-corrected “logical” qubits, or up to 94 that can only detect errors.',
    scaleChallenge:
      'Growing far beyond ~100 ions — and speeding each step up — is the open problem; today’s machines are small and slow.',
  },
  {
    technology: 'Superconducting',
    vendors: 'IBM, Google',
    bestLogical: 1,
    bestPhysical: 1121,
    note: 'Superconducting chips with very high physical-qubit counts (IBM Condor, 1,121 physical qubits per the IBM post “IBM Quantum System Two: the era of quantum utility is here”). Requires deep cryogenics.',
    recentProgress:
      'Google proved that making the chip bigger actually lowers errors; IBM shipped new 120-qubit processors and a test chip with the parts for error correction.',
    scaleChallenge:
      'Every qubit needs deep refrigeration and heavy wiring; the hard part is linking many chips into one big machine without adding errors.',
  },
  {
    technology: 'Photonic',
    vendors: 'PsiQuantum, Xanadu',
    bestLogical: 0,
    bestPhysical: 12,
    note: 'Xanadu’s Aurora paper (Nature, 22 January 2025) cites chip integration for mass-manufacturable modules, fibre-optic networking and room-temperature operation of most components as the attraction of photonics; PsiQuantum’s Nature paper (26 February 2025) lists high-power cryogenic cooling for superconducting detectors among the system requirements. The 12 recorded for Aurora are physical qubit modes per clock cycle, not logical qubits.',
    recentProgress:
      'Xanadu’s Aurora, which its authors call a sub-performant scale model, used 35 photonic chips (84 squeezers, 36 photon-number-resolving detectors) to give 12 physical qubit modes per clock cycle, a cluster state with 86.4 billion modes, and a foliated distance-2 repetition code with real-time decoding, run as an error-detection experiment on low-quality GKP states. That is a physical-mode and error-detection demonstration, not twelve error-corrected logical qubits. PsiQuantum’s Nature paper reports a manufacturable silicon-photonics platform with 99.98% state-preparation-and-measurement fidelity and 99.22% two-qubit fusion fidelity, conditional on photon detection and not accounting for loss, and reports no logical-qubit demonstration.',
    scaleChallenge:
      'Optical loss: the Aurora paper calls it the dominant hurdle to crossing the fault-tolerant threshold, saying the best-known fault-tolerant configurations need loss budgets of about 1% whereas Aurora shows about 56% for its heralding paths and slightly over 95% for its heralded optical paths.',
  },
  {
    technology: 'Topological',
    vendors: 'Microsoft',
    bestLogical: 0,
    bestPhysical: 8,
    note: 'Cloudflare writes that topological qubits would in theory be mostly unaffected by noise and, if they can be built in a scalable way, would be far superior to superconducting qubits. Cloudflare writes that they have not been fully realized in hardware; Microsoft announced the Majorana 1 chip in early 2025, which Cloudflare says is far from a full demonstrator and does not support any computation.',
    recentProgress:
      'Microsoft announced its Majorana 1 chip in early 2025 and lists it among its quantum advances; Cloudflare describes the chip as far from a full demonstrator.',
    scaleChallenge:
      'Topological qubits have not been fully realized in hardware, and Cloudflare writes that it is not known whether they can be built to begin with.',
  },
]
