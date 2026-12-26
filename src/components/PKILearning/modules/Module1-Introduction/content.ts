// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the PQC 101 module.
 *
 * All verifiable facts are sourced from central registries.
 * Narrative text is explicitly labeled and separated from facts.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, EO_14412, NIST_DEPRECATION, FIPS_STANDARDS } from '@/data/regulatoryTimelines'
import {
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { LESSON_TEXT } from './data/lessonText'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

/** EO 14412's key-establishment year; the order states 31 December 2030. */
const EO_KEY_ESTABLISHMENT = EO_14412.keyEstablishment ?? 2030

export const content: ModuleContent = {
  moduleId: 'pqc-101',
  version: '2.0.0',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-24',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    // The deadlines below are IR 8547's; cite it so they are traceable.
    getStandard('NIST IR 8547'),
    // DECLARED 2026-08-23: this module states the EO 14412 deadlines to a reader
    // (key establishment 2030, digital signatures 2031) and cited no document for
    // them. audit_module_undeclared_citations.py could not see it — the row's
    // reference_id is EO-2026-06-22-Securing-the-Nation and the module writes
    // "Executive Order 14412", so the literal-id match never fired.
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('OMB-M-26-15'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('FIPS 186-5'),
    getStandard('Falcon-Spec-v12'),
    getStandard('NSA CNSA 2.0'),
    // DECLARED 2026-08-23: this module names "IR 8545" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST IR 8545'),
    // DECLARED 2026-08-23: this module names "SP 800-227" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST SP 800-227'),
    getStandard('NIST SP 800-208'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('SEC2-v2'), // m-pqc-101: secp256k1
    getStandard('A-Public-Key-Cryptosystem-Based-On-Algebraic-Coding-Theory'), // m-pqc-101: 1978
    // 2026-12 refresh: the documents behind "Why the pace changed in 2026", the timeline and
    // "Where to start".
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('NSA-Announces-Post-Quantum-Cryptography-Measures-to-Safeguar'),
    getStandard('Joint-Statement-on-Recent-Advances-in-Cryptographic-and-Cybe'),
    getStandard('Immediate-Actions-to-Push-Toward-Post-Quantum'),
    getStandard('RFC-10024'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('CA-TBS-SPIN-PQC-2025'),
    // Active Library standards cited in buildingBlocksSection.ts, PQC101Module.tsx, lessonText.ts, and scenarioQuestions.ts
    getStandard('NIST-SP-800-175B'),
    getStandard('FIPS-180-4'),
    getStandard('NIST IR 8105'),
    getStandard('ASD-Australia-Information-Security-Manual-Guidelines-for-Cry'),
    getStandard('CNSSP 15'),
    getStandard('BSI TR-02102-1'),
    getStandard('RFC-3161-Internet-X-509-Public-Key-Infrastructure-Time-Stamp'),
    getStandard('RFC 4998'),
  ],

  algorithms: [
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
  ],

  deadlines: [
    {
      label: 'FIPS 203, 204, 205 published — PQC standards are official',
      year: parseInt(NIST_DEPRECATION.fipsFinalized.slice(0, 4)),
      source: 'NIST',
    },
    {
      label: CNSA_ACQUISITION_LABEL,
      year: CNSA_2_0.networkingRequired,
      source: 'CNSA 2.0',
    },
    {
      label: CNSA_PHASE_OUT_LABEL,
      year: CNSA_2_0.softwareExclusive,
      source: 'CNSA 2.0',
    },
    {
      label:
        'EO 14412 & OMB M-26-15: PQC key establishment on U.S. federal high value assets and high impact systems (excluding NSS)',
      year: EO_KEY_ESTABLISHMENT,
      source: 'EO 14412 / OMB M-26-15',
    },
    {
      label: 'NIST: deprecate RSA, ECC and DH (all key sizes, 112-bit security and up)',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547',
    },
    {
      label: 'EO 14412 & OMB M-26-15: PQC digital signatures on the same systems',
      year: EO_14412.digitalSignatures,
      source: 'EO 14412 / OMB M-26-15',
    },
    {
      label: CNSA_MANDATE_LABEL,
      year: CNSA_2_0.networkingExclusive,
      source: 'CNSA 2.0',
    },
    {
      label: 'NIST: disallow quantum-vulnerable public-key crypto',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547',
    },
  ],

  narratives: {
    quantumThreatIntro:
      "Quantum computers use qubits instead of classical bits. Shor's Algorithm can solve the mathematical problems underlying RSA and ECC exponentially faster than any classical computer.",
    hndlExplain:
      'Harvest Now, Decrypt Later (HNDL): Adversaries record encrypted traffic today, planning to decrypt it once quantum computers become available.',
    tnflExplain:
      'Harvest Now, Forge Later (HNFL): Quantum computers could forge digital signatures, allowing attackers to impersonate trusted parties or tamper with signed firmware/documents.',
    latticeFamilyDesc:
      'Based on the mathematical hardness of lattice problems. Most NIST-selected algorithms use this approach.',
    hashFamilyDesc:
      'Security relies only on the properties of hash functions (e.g., those built on SHA-3). Very conservative — simplest security assumptions, minimal attack surface.',
    codeFamilyDesc:
      'Based on the hardness of decoding error-correcting codes. Among the oldest PQC proposals with decades of cryptanalysis.',
    symmetricMention:
      "Symmetric cryptography (like AES-256) is not broken by Shor's algorithm; Grover's algorithm gives only a quadratic speedup that is hard to use in practice, and NIST does not expect to move away from symmetric ciphers. CNSA 2.0 uses AES-256.",
    fips206Mention:
      'Note: The upcoming FIPS 206 (FN-DSA) standard will provide an additional lattice-based signature scheme optimized for small signatures — this hub cites the Falcon v1.2 specification until NIST publishes the final text.',
  },
}

/** FIPS standard-to-algorithm mapping for the transition table */
export const transitionTable = {
  keyEstablishment: {
    classical: 'RSA, ECDH, DH',
    pqc: FIPS_STANDARDS[203].algorithm,
    fips: 'FIPS 203',
  },
  digitalSignatures: {
    classical: 'RSA, ECDSA, EdDSA',
    pqc: FIPS_STANDARDS[204].algorithm,
    fips: 'FIPS 204',
  },
  conservativeSignatures: {
    classical: 'RSA, ECDSA',
    pqc: FIPS_STANDARDS[205].algorithm,
    fips: 'FIPS 205',
  },
}

/** PQC timeline milestones — years from regulatory constants, not hardcoded */
export const timelineMilestones = [
  {
    year: '2016',
    event: 'NIST opens the PQC standardization process (call for proposals)',
    phase: 'Research',
  },
  {
    year: '2022',
    event: 'NIST selects first PQC standards (Kyber, Dilithium, FALCON, SPHINCS+)',
    phase: 'Selection',
  },
  {
    year: String(parseInt(NIST_DEPRECATION.fipsFinalized.slice(0, 4))),
    event: 'FIPS 203, 204, 205 published — PQC standards are official',
    phase: 'Standardization',
  },
  {
    year: '2025',
    event:
      'NIST selects HQC for standardization to expand its portfolio of key-establishment algorithms (IR 8545) and finalizes SP 800-227, its KEM usage guidance',
    phase: 'Standardization',
  },
  {
    year: '2026',
    event:
      'EO 14412 (22 June 2026) and OMB M-26-15 (24 June 2026) establish PQC migration guidance and execution milestones for U.S. federal high value assets and high impact systems, excluding NSS (key establishment 2030, signatures 2031); NIST finalizes IR 8547 (October 2026)',
    phase: 'Policy',
  },
  { year: '2026', event: LESSON_TEXT.timeline.events['2026-10'], phase: 'Policy' },
  { year: '2026', event: LESSON_TEXT.timeline.events['2026-12'], phase: 'Policy' },
  {
    year: String(CNSA_2_0.networkingRequired),
    event: CNSA_ACQUISITION_LABEL,
    phase: 'Policy',
  },
  {
    year: String(CNSA_2_0.softwareExclusive),
    event: CNSA_PHASE_OUT_LABEL,
    phase: 'Deadline',
  },
  {
    year: String(EO_KEY_ESTABLISHMENT),
    event:
      'EO 14412: U.S. federal high value assets and high impact systems (excluding NSS) use PQC for key establishment under OMB M-26-15 (31 December 2030)',
    phase: 'Deadline',
  },
  {
    year: String(NIST_DEPRECATION.deprecateClassical),
    event:
      'NIST: RSA, ECC, and DH are deprecated after 2030 across all key sizes at 112-bit security and up. Deprecated means use carries security risk that the data owner must examine before continuing.',
    phase: 'Deprecation',
  },
  {
    year: String(CNSA_2_0.networkingExclusive),
    event: CNSA_MANDATE_LABEL,
    phase: 'Deadline',
  },
  {
    year: String(EO_14412.digitalSignatures),
    event:
      'EO 14412 & OMB M-26-15: the same federal systems use PQC for digital signatures (31 December 2031)',
    phase: 'Deadline',
  },
  {
    year: String(NIST_DEPRECATION.disallowClassical),
    event:
      'NIST: quantum-vulnerable public-key cryptography disallowed under NIST standards and guidelines after 2035',
    phase: 'Deadline',
  },
]
