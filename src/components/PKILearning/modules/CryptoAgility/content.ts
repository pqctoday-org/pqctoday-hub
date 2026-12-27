// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the CryptoAgility module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, EO_14412 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'crypto-agility',
  version: '1.1.0',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-27',

  standards: [
    getStandard('NIST SP 800-208'),
    getStandard('NIST SP 800-227'),
    getStandard('RFC 9629'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('FIPS 186-5'),
    getStandard('FIPS 202'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('NIST IR 8547'),
    getStandard('NSA CNSA 2.0'),
    getStandard('RFC 9370'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module names "RFC 9846" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('Advancing-Our-Amazing-Bet-on-Asymmetric-Cryptography'), // m-crypto-agility: April 2024
    getStandard('Classic-McEliece-Implementation'), // m-crypto-agility: 1,357,824 bytes; m-crypto-agility: 261,120; m-crypto-agility: 8192128
    getStandard('X25519Kyber768Draft00-hybrid-post-quantum-KEM-for-HPKE'), // m-crypto-agility: 1,216 bytes
    // 2026-10-16: the Introduction now quotes the CSWP 39upd1 definition of crypto agility
    // (it replaced a quote attributed to NIST IR 8547 that the IR does not contain).
    getStandard('NIST CSWP 39'),
    getStandard('NIST SP 800-53'),
    getStandard('COMMON-CRITERIA'),
    getStandard('NIST SP 800-207'),
    getStandard('ANSSI-s-views-on-crypto-agility'),
    getStandard('CCCS-ITSAP40018'),
    getStandard('RFC-10024'),
    getStandard('RFC 10042'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('OMB-M-26-15'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('An-Assessment-Framework-for-Application-Level-Cryptographic'),
    getStandard('CAB-Forum-SC-081v3'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('CMVP-MGMT-MANUAL'),
    getStandard('NIST NCCoE SP 1800-38B'),
    getStandard('NIST SP 800-82 Rev. 3'),
    getStandard('OMB-M-23-02'),
    getStandard('OWASP-Cryptographic-Storage-Cheat-Sheet'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('PKCS11-V32-OS-OASIS'),
    getStandard('RFC 8725'),
    getStandard('RFC 9019'),
    getStandard('RFC-9124'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('draft-ietf-pquip-pqc-hsm-constrained-12'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-384'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('RSA-4096'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    {
      label: CNSA_ACQUISITION_LABEL,
      year: CNSA_2_0.networkingRequired,
      source: 'CNSA 2.0',
    },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
    {
      label: CNSA_MANDATE_LABEL,
      year: CNSA_2_0.networkingExclusive,
      source: 'CNSA 2.0',
    },
    {
      label:
        'EO 14412 / OMB M-26-15: federal high-value and high-impact systems (not NSS): key establishment on PQC',
      year: EO_14412.keyEstablishment,
      source: 'EO 14412 / OMB M-26-15',
    },
    {
      label:
        'EO 14412 / OMB M-26-15: federal high-value and high-impact systems (not NSS): digital signatures on PQC',
      year: EO_14412.digitalSignatures,
      source: 'EO 14412 / OMB M-26-15',
    },
  ],

  narratives: {
    overview:
      'The Crypto Agility module teaches how to design systems that can switch cryptographic algorithms, protocols, and implementations with as little change as possible to the applications that use them. Callers can be insulated from the primitive, but credentials, encodings, key/signature/ciphertext sizes, negotiation, storage, rollback and tests still change with each algorithm. NIST’s current crypto-agility white paper is CSWP 39-upd1 (Considerations for Achieving Crypto Agility: Strategies and Practices).',
    keyConcepts:
      'Crypto agility is the ability to switch cryptographic algorithms, protocols, and implementations without rewriting the applications that call them. Three dimensions of agility: Algorithm agility — select algorithms in configuration rather than hard-coding them; moving from RSA encryption to ML-KEM still changes the call pattern (a KEM cannot encrypt data directly — NIST SP 800-227) and key and ciphertext sizes. Protocol agility — support multiple protocol versions simultaneously (TLS 1.2/1.3, hybrid key exchange). Implementation agility — switch between crypto providers (OpenSSL, BoringSSL, AWS-LC) without changing application call sites.',
    workshopSummary:
      'The workshop has 4 interactive steps: (1) Abstraction Layer Demo — interactive demonstration of how algorithm-agnostic APIs keep call sites unchanged when the backend changes, and what still changes around them (key/ciphertext sizes, encodings, negotiation, tests). (2) CBOM Scanner — read a fixed sample CBOM for a fictional enterprise, with risk statuses and a CycloneDX view; nothing is scanned. (3) Migration Planning Exercise — read through the seven-phase PQC migration checklist, a teaching framework covering prioritization, tooling and phased rollout. (4) Agility Readiness Assessment — score an organization across four crypto-agility dimensions (Algorithm, Protocol, Implementation, Inventory & Visibility) to pinpoint the weakest dimension to address first.',
    relatedStandards:
      'NIST CSWP 39-upd1 (Considerations for Achieving Crypto Agility: Strategies and Practices). NIST IR 8547 (Transition to Post-Quantum Cryptography Standards). NSA CNSA 2.0 (Commercial National Security Algorithm Suite 2.0). CISA Post-Quantum Cryptography Initiative. CycloneDX CBOM Specification. NIST SP 800-227 (Recommendations for Key-Encapsulation Mechanisms). RFC 9846 (TLS 1.3).',
  },
}
