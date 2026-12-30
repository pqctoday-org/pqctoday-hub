// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Trust services, timestamping and long-term signature validity.
 *
 * Grounded in cached evidence, transcribed rather than recalled:
 *  - ETSI TS 119 312 V2.2.1 (2026-12) — Cryptographic Suites, the current edition.
 *    https://www.etsi.org/deliver/etsi_ts/119300_119399/119312/02.02.01_60/ts_119312v020201p.pdf
 *  - ETSI TS 119 312 V2.1.1 (2026-06) — the first edition with post-quantum algorithms.
 *    Library `ETSI-TS-119-312-V2-1-1-Electronic-Signatures-and-Trust-Infra`.
 *  - ECCG Agreed Cryptographic Mechanisms 3.0 (2026-12). Library
 *    `ECCG-Agreed-Cryptographic-Mechanisms-version-3`.
 *  - ETSI EN 319 422 V1.1.1 (2016-03) — Time-stamping protocol and token
 *    profiles. Library `ETSI-EN-319-422-V1-1-1-Time-stamping-protocol-and-time-stamp`.
 *  - RFC 3161 — Time-Stamp Protocol. Library
 *    `RFC-3161-Internet-X-509-Public-Key-Infrastructure-Time-Stamp`.
 *  - Commission Implementing Regulation (EU) 2025/1929 — reference standards for
 *    qualified electronic time stamps. Library
 *    `CIR-EU-2025-1929-Qualified-Electronic-Time-Stamps`.
 *  - eIDAS 1.0 (EU 910/2014) and eIDAS 2.0 (EU 2024/1183).
 */

import { NIST_DEPRECATION } from '@/data/regulatoryTimelines'

/**
 * Version pairs where the newer edition introduces PQC. This is the module's
 * spine: crypto agility argued from documents rather than from principle.
 */
export interface SupersessionPair {
  family: string
  older: { label: string; date: string; algorithms: string; libraryRef?: string }
  newer: {
    label: string
    date: string
    algorithms: string
    libraryRef?: string
    /** link text for libraryRef, naming the edition the Library holds */
    libraryLabel?: string
    /** publisher copy of this edition */
    publisherUrl?: string
  }
  lesson: string
}

export const SUPERSESSION_PAIRS: SupersessionPair[] = [
  {
    family: 'ETSI TS 119 312 — Cryptographic Suites',
    older: {
      label: 'V1.5.1',
      date: 'December 2024',
      algorithms: 'RSA, DSA, EC-DSA, EC-SDSA-opt — classical only',
    },
    newer: {
      label: 'V2.2.1',
      date: 'December 2026',
      algorithms:
        'RSA, DSA, ECDSA, EdDSA, EC-SDSA-opt + ML-DSA, SLH-DSA, LMS, XMSS, and hybrid modes',
      libraryRef: 'ETSI-TS-119-312-V2-2-1-Electronic-Signatures-and-Trust-Infra',
      libraryLabel: 'Open V2.2.1 in the Library',
      publisherUrl:
        'https://www.etsi.org/deliver/etsi_ts/119300_119399/119312/02.02.01_60/ts_119312v020201p.pdf',
    },
    lesson:
      'Two years apart, same standard, same committee. Anything built against V1.5.1 has no post-quantum path in it at all, because the suites document had not added one yet. Post-quantum algorithms and hybrid modes arrived in V2.1.1 (June 2026). V2.2.1 (December 2026) is the current edition and adds two hybrid pairs with ML-DSA-44 for constrained devices. This is what standards evolution looks like from the inside.',
  },
  {
    family: 'ETSI TS 102 176-1 → TS 119 312',
    older: {
      label: 'TS 102 176-1 V2.1.1',
      date: 'July 2011',
      algorithms: 'Hash functions and asymmetric algorithms for secure e-signatures',
    },
    newer: {
      label: 'TS 119 312',
      date: 'current',
      algorithms: 'Cryptographic suites for e-signatures',
      libraryRef: 'ETSI-TS-119-312-V2-1-1-Electronic-Signatures-and-Trust-Infra',
      libraryLabel: 'Open V2.1.1 in the Library',
    },
    lesson:
      'TS 119 312 V2.1.1 marks its predecessor explicitly: "Withdrawn; superseded by ETSI TS 119 312." Citing the withdrawn document is a live risk in this area, because it was the reference for years and is still widely linked.',
  },
]

/**
 * ETSI's hybrid signature rule, quoted from TS 119 312 V2.2.1 clause 6.4.1.
 * Deliberately paired with the Government & Defense module, where NSA takes
 * a different default for National Security Systems.
 */
export const HYBRID_RULE = {
  requirement:
    'Where a hybrid scheme is used, it shall combine a classical signature algorithm and a post-quantum signature algorithm. Both component signatures shall be independently valid; rejection of either component shall cause the overall signature verification to fail.',
  contrast:
    'The same algorithms, two authorities, different defaults. ETSI recommends hybrid pairs and says ML-DSA should not be used alone to create signatures, while SLH-DSA may be; NSA will not require developers for US National Security Systems (NSS) to use hybrid certified products for security purposes, although product availability and interoperability requirements may lead to adopting hybrid solutions in specific cases. Neither is wrong — they are protecting different things over different lifetimes. Which one applies depends on where you operate and whom you serve, not on the cryptography.',
}

export interface HybridSuite {
  classical: string
  pqc: string
  useCase: string
}

/** TS 119 312 V2.2.1, Table 3.3 — algorithm-level hybrid combinations, with ETSI's use cases. */
export const HYBRID_SUITES: HybridSuite[] = [
  { classical: 'RSA-PSS (≥ 3000 bit)', pqc: 'ML-DSA-65', useCase: 'General purpose, certificates' },
  { classical: 'RSA-PSS (≥ 3000 bit)', pqc: 'ML-DSA-87', useCase: 'High-security, long-term' },
  { classical: 'ECDSA (P-256/P-384)', pqc: 'ML-DSA-65', useCase: 'CAdES/XAdES/PAdES' },
  { classical: 'ECDSA (P-384/P-521)', pqc: 'ML-DSA-87', useCase: 'High-security, long-term' },
  {
    classical: 'ECDSA (P-256)',
    pqc: 'ML-DSA-44',
    useCase: 'Constrained environments, mobile secure element',
  },
  { classical: 'EdDSA (Ed25519)', pqc: 'ML-DSA-65', useCase: 'General purpose' },
  {
    classical: 'EdDSA (Ed25519)',
    pqc: 'ML-DSA-44',
    useCase: 'Constrained environments, mobile secure element',
  },
  { classical: 'EdDSA (Ed448)', pqc: 'ML-DSA-87', useCase: 'High-security' },
  {
    classical: 'ECDSA or EdDSA',
    pqc: 'SLH-DSA (Level 3 or 5)',
    useCase: 'Time-stamps, firmware signing',
  },
]

/**
 * ECCG Agreed Cryptographic Mechanisms version 3.0: notes 32, 42/54, 51, 52 and 53 and the
 * table of agreed signature schemes.
 */
export const AGREED_MECHANISMS =
  'The Agreed Cryptographic Mechanisms, version 3.0 (December 2026), list ML-DSA, SLH-DSA, LMS and XMSS as recommended. ML-DSA should not be used alone: combine it with a classical signature, and accept only if all signatures are correct. SLH-DSA (security levels 3 and 5), LMS and XMSS may be used alone, and LMS and XMSS need careful state management, because using a one-time key twice allows forgeries. RSA, ECDSA and EdDSA are listed as admissible, but must not be used alone where protection against quantum computers is required. RSA keys below 3000 bits are not agreed, although for keys above 1900 bits a country may set its own deadline for authentication uses.'

/**
 * Why timestamping is the quiet hinge of the whole problem. RFC 3161 defines
 * the time-stamp token as a CMS (RFC 5652) SignedData structure. CMS is
 * algorithm-agile: the signature algorithm identifier is carried in each
 * SignerInfo and the signer's certificate must carry a matching key. So the
 * token format does not have to be redesigned for a new signature algorithm,
 * but a migration still needs TSA key and certificate issuance, TSA and HSM
 * support, verifier support and interoperability testing, and the trust-list
 * and validation-policy changes.
 */
export const TIMESTAMP_FACTS = {
  protocol:
    'RFC 3161 (August 2001, Standards Track), updated by RFC 5816 for ESSCertIDv2, which lets a time-stamp identify the signer certificate with a hash other than SHA-1.',
  profile:
    'ETSI EN 319 422 V1.1.1 (March 2016) profiles RFC 3161 and RFC 5816 for European qualified timestamps. It names no algorithm itself — it defers to ETSI TS 119 312.',
  whyItMatters:
    'A timestamp is a proof of existence: a TSA signs a hash of your data plus a time. It is what lets a signature made with a certificate that has since been revoked — or with an algorithm since broken — still be evaluated against the moment it was made.',
  agilityPoint:
    'RFC 3161 defines the time-stamp token as a CMS SignedData structure (RFC 3161 Sec. 2.4.2). In CMS the signature algorithm identifier is carried in the SignerInfo (RFC 5652 Sec. 5.3), and the signer’s certificate supplies the public key that has to match it, so the token format does not need redesigning for a new signature algorithm. That is not the whole migration: the TSA needs a certified key and certificate for the new algorithm, and TSA software, HSMs and every verifier must support it and be tested for interoperability, alongside the trust-list and validation-policy changes that make the algorithm acceptable.',
  updateDue:
    'Implementing Regulation (EU) 2025/1929 (September 2025) applies V1.1.1 to qualified time-stamps, and TS 119 312 V2.1.1 (June 2026) still cited that 2016 edition, while V2.2.1 (December 2026) cites RFC 3161 and RFC 5816 directly. For qualified time-stamps the Regulation’s version of the profile replaces its algorithm clauses with clauses under which hash and time-stamp signature algorithms shall be compliant with the Agreed Cryptographic Mechanisms endorsed by the European Cybersecurity Certification Group, rather than the TS 119 312 clauses the profile points to.',
}

export interface LtvStage {
  id: string
  label: string
  horizon: string
  risk: string
  action: string
}

/**
 * Long-term validation, framed by horizon. This is the content that genuinely
 * exists nowhere else in the catalogue.
 */
export const LTV_STAGES: LtvStage[] = [
  {
    id: 'creation',
    label: 'Signature creation',
    horizon: 'Day 0',
    risk: 'None yet: we assume the signing certificate and algorithm are acceptable at signing.',
    action:
      'Obtain a trusted timestamp over the signature and collect the validation evidence required by your profile.',
  },
  {
    id: 'cert-expiry',
    label: 'Certificate expiry',
    horizon: '1–3 years',
    risk: 'The signing certificate expires. Without evidence of when the signature was made, verification becomes ambiguous.',
    action:
      'Use the trusted timestamp and retained certificate chain and status evidence to evaluate the signature at the relevant earlier time.',
  },
  {
    id: 'revocation-data',
    label: 'Revocation data ages out',
    horizon: '3–10 years',
    risk: 'Certificate revocation lists (CRLs) and online status answers (OCSP responses) are no longer retrievable, so a verifier cannot establish that the certificate was good at signing time.',
    action:
      'Preserve the certificate chain and the status evidence required by the validation policy.',
  },
  {
    id: 'algorithm-weakens',
    label: 'Signing algorithm weakens',
    horizon: '5–20 years',
    risk: 'The original algorithm is deprecated or broken. A cryptographically relevant quantum computer (CRQC) breaks RSA and ECDSA outright.',
    action:
      'Keep the validated evidence protected by trusted archive timestamps. Renew before an existing protection becomes unacceptable and cover the original records again if the archive hash needs replacing.',
  },
  {
    id: 'archival',
    label: 'Archival horizon',
    horizon: '20–30+ years',
    risk: 'Land registries, notarial deeds and medical consent can outlive several algorithm generations.',
    action:
      'Plan to collect and verify validation evidence at signing and to monitor and renew archive protection as needed. A later timestamp cannot supply missing proof from an earlier period.',
  },
]

export const ARCHIVAL_WARNING =
  'Check the active archive timestamp and hash against the applicable policy. Renew before the earliest loss of trust in the current archive protection. Ordinary expiry of the original signer’s certificate can be handled with earlier trusted time and preserved validation evidence. Renewal work covers the affected archive as well as new signatures.'

/**
 * The Signature Longevity Calculator is an illustrative scenario, not a prediction. It assumes a
 * classical signing algorithm and one policy cutoff, and shows both so the learner can see what
 * the answer depends on. A retention period alone does not decide whether a signature survives.
 */
export const LTV_SCENARIO = {
  algorithm: 'RSA-3072 or ECDSA P-256',
  policyCutoffYear: NIST_DEPRECATION.disallowClassical,
  policyCutoffBasis:
    'NIST IR 8547 (final, October 2026): quantum-vulnerable public-key algorithms are deprecated after 2030 and disallowed under NIST standards and guidelines after 2035',
} as const

export interface LongevityScenario {
  signingYear: number
  /** last year the signature must still be evaluable */
  endYear: number
  cutoffYear: number
  /** true when the required window reaches past the assumed policy cutoff */
  endsAfterCutoff: boolean
}

export function longevityScenario(horizonYears: number, signingYear: number): LongevityScenario {
  const endYear = signingYear + horizonYears
  const cutoffYear = LTV_SCENARIO.policyCutoffYear
  return { signingYear, endYear, cutoffYear, endsAfterCutoff: endYear > cutoffYear }
}
