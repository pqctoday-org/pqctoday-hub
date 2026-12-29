// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the QKD module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'qkd',
  version: '1.0.2',
  lastReviewed: '2026-10-27',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    // Repointed 2026-08-22: this declared the DEPRECATED row `NIST SP 800-108`,
    // whose superseded_by names this one. A module pointing the accuracy check at a
    // retired row is worse than pointing it nowhere — the check runs, reads a
    // superseded document, and reports success.
    getStandard('NIST-SP-800-108-R1'),
    getStandard('RFC 4253'),
    // RFC 9846 (July 2026) is the current TLS 1.3 specification — its header reads
    // "Obsoletes: 5077, 5246, 6961, 7627, 8422, 8446", and the library row for 8446
    // already carried 9846 as its supersession pointer. Repointed 2026-08-22.
    // In-module prose still cites RFC 8446 sections where it discusses the original,
    // which stays accurate: TLS 1.3 the protocol is unchanged; the specification moved.
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('ETSI-GS-QKD-014'),
    getStandard('NIST IR 8547'),
    getStandard('PKCS11-V32-OS-OASIS'),
    getStandard('RFC 5869'),
    getStandard('RFC-9258'),
    getStandard('ETSI-GS-QKD-002'),
    getStandard('ETSI-GS-QKD-005'),
    getStandard('IEEE-802-1AE-2018'),
    // DECLARED 2026-08-23: this module names FIPS 198-1 (the keyed-hash MAC standard) for a mechanism it describes and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "FIPS 198-1" against a row filed as FIPS-198-1.
    getStandard('FIPS-198-1'),
    // DECLARED 2026-08-23: this module names "RFC 7296" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF RFC 7296'),
    // DECLARED 2026-08-23: this module names "SP 800-56C" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-56C-R2'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('Quantum-cryptography-Public-key-distribution-and-coin-tossin'), // m-qkd: 1984
    getStandard('Entanglement-based-secure-quantum-cryptography-over-1-120-ki'), // m-qkd: 1,120
    getStandard('The-early-days-of-experimental-quantum-cryptography'), // m-qkd: 1989
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('Satellite-Relayed-Intercontinental-Quantum-Network'), // m-qkd: wave 4c
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CIR-EU-2024-482-EUCC-Cybersecurity-Certification-Scheme'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('RFC 9867'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
  ],

  algorithms: [getAlgorithm('ML-KEM-768')],

  deadlines: [
    // No regulatory deadlines detected — add manually if needed
  ],

  narratives: {
    keyConcepts:
      'QKD vs PQC: QKD provides information-theoretic security from physics; PQC provides computational security from quantum-hard mathematical problems; QKD requires dedicated quantum channels while PQC runs on standard networks.',
    workshopSummary:
      'Five workshop parts: BB84 simulator, post-processing, global deployments, QKD with classical protocols (TLS 1.3 PSK import, IKEv2 PPK, MACsec, SSH), and HSM key derivation. BB84 Protocol Simulator: Visual simulation with configurable Eve interception slider and adjustable qubit count; observe basis matching, sifted key generation, and QBER calculation. Post-Processing: Compare both retained sample strings and reject mismatches; demonstrate bounded public-seed Toeplitz extraction under explicit fictional entropy/reserve assumptions, with separate SHA-256 and placeholder-input HKDF examples. Global Deployments Explorer: Interactive database of worldwide QKD deployments including satellite and terrestrial networks with adoption trends.',
    relatedStandards:
      'NIST IR 8547 (Transition to Post-Quantum Cryptography Standards, final, October 2026). FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA). NIST SP 800-108 (KDF in Counter Mode). ETSI QKD standards (GS QKD series). EuroQCI initiative (pan-European quantum communication infrastructure). BB84 protocol (Bennett & Brassard, Quantum cryptography — Public key distribution and coin tossing, 1984)',
  },
}
