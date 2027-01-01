// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the EmailSigning module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'email-signing',
  version: '1.0.0',
  lastReviewed: '2026-12-24',
  lastEdited: '2027-01-01',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('RFC 5083'),
    getStandard('RFC 5652'),
    getStandard('RFC 8551'),
    getStandard('RFC 9629'),
    getStandard('RFC 9690'),
    getStandard('RFC 9708'),
    getStandard('RFC 9882'),
    getStandard('RFC 9580'),
    getStandard('RFC 9980'),
    getStandard('RFC-9935'),
    getStandard('RFC-9936'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('RFC 5754'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC 10082'),
    // DECLARED 2026-08-23: this module names SP 800-208 as the stateful hash-based signature standard and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-208" against a row filed as NIST SP 800-208.
    getStandard('NIST SP 800-208'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Document-management-Portable-document-format-Part-1-PDF-1-7'),
    getStandard('ETSI-TS-119-312-V2-2-1-Electronic-Signatures-and-Trust-Infra'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST IR 8547'),
    getStandard('RFC 4998'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-3161-Internet-X-509-Public-Key-Infrastructure-Time-Stamp'),
    getStandard('RFC-9763'),
    getStandard('RFC-9955-Hybrid-Signature-Spectrums'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ECDSA P-384'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('RSA-3072'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    // No regulatory deadlines detected — add manually if needed
  ],

  narratives: {
    classicalSigAlg: 'ECDSA-P256',
    kemCtSize: '1,088 B',
  },
}
