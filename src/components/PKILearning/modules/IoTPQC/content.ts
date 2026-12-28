// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the IoT & Embedded Device PQC module (LM-074).
 * Rewritten 2026-10-01 for the IoT/OT split: OT, rail, V2X and secure-boot
 * references moved with their sections; every id below exists in the latest
 * library CSV (library_12112026_r23.csv) as a reference_id.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import { CNSA_PHASE_OUT_LABEL } from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'iot-pqc',
  lastReviewed: '2026-12-24',
  version: '2.0.1',
  lastEdited: '2026-12-28',

  standards: [
    // The yardstick first: RFC 7228 defines Classes 0-2 and the 7228bis draft
    // adds Classes 3-4 and the link-layer size classes every fit claim uses.
    getStandard('RFC 7228'),
    getStandard('draft-ietf-iotops-7228bis'),
    // Algorithms
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('Falcon-Spec-v12'),
    getStandard('NIST SP 800-208'),
    getStandard('RFC 8554'),
    getStandard('RFC 8391'),
    getStandard('NIST-SP-800-232'),
    getStandard('NSA CNSA 2.0'),
    // Firmware and update signing
    getStandard('RFC 9019'),
    getStandard('RFC-9124'),
    getStandard('draft-ietf-suit-manifest'),
    getStandard('RFC 8778'),
    getStandard('RFC-9964'),
    getStandard('NIST IR 8547'),
    // Constrained protocols
    getStandard('RFC-7252'),
    getStandard('RFC 9147'),
    getStandard('RFC-7925'),
    getStandard('draft-ietf-uta-tls13-iot-profile'),
    getStandard('RFC 9528'),
    getStandard('RFC-8613'),
    getStandard('RFC 9053'),
    getStandard('draft-ietf-lake-pqsuites'),
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('RFC-10024'),
    getStandard('Matter-1-6-Core-Specification'),
    getStandard('LoRaWAN-Specification-v1-1'),
    // Certificates and identity
    getStandard('RFC 5280'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC 8879'),
    getStandard('RFC 7250'),
    getStandard('draft-ietf-cose-cbor-encoded-cert'),
    getStandard('draft-ietf-plants-merkle-tree-certs'),
    getStandard('NIST-SP-1800-36B'),
    getStandard('FIDO-FDO-v1.1-PS'),
    getStandard('RFC-9148'),
    // Hardware
    getStandard('TCG-TPM-V185-Part1'),
    getStandard('TCG-PC-Client-Platform-TPM-Profile-v1.07'),
    getStandard('PSA-Certified-Security-Model-v1-1'),
    getStandard('PSA-Certified-Level-2-PP-SESIP-v2-0'),
    getStandard('EN-17927-2023'),
    // Regulations
    getStandard('EU-CRA-REG-2024-2847'),
    getStandard('ETSI-EN-303645'),
    getStandard('CDR-EU-2022-30-RED-Cybersecurity'),
    getStandard('CID-EU-2025-138-EN-18031'),
    getStandard('EN-18031-1-2024'),
    getStandard('EN-18031-3-2024'),
    getStandard('US-FCC-24-26-Cyber-Trust-Mark'),
    getStandard('UK-PSTI-Regs-2023-1007'),
    getStandard('NIST-IR-8259r1'),
    getStandard('NIST SP 800-82 Rev. 3'),
    getStandard('NIST-IR-8259A'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('AmphiKey-A-Dual-Mode-Secure-Authenticated-Key-Encapsulation'),
    getStandard('Benchmarking-NIST-Standardised-ML-KEM-and-ML-DSA-on-ARM-Cort'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Exploring-Side-Channel-Protections-in-Hardware-Implementatio'),
    getStandard('NIST CSWP 39'),
    getStandard('NISTIR-7628-Revision-1-Guidelines-for-Smart-Grid-Cybersecuri'),
    getStandard('NTT-Algorithm-Targeted-NTT-Hardware-Acceleration-for-PQC'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('US-CISA-PQC-OT-2024'),
    getStandard('draft-ietf-pquip-pqc-hsm-constrained-12'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('X25519'),
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('FrodoKEM-640'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('FN-DSA-512'),
    getAlgorithm('LMS-SHA256 (H20/W8)'),
    getAlgorithm('XMSS-SHA2_20'),
  ],

  deadlines: [
    {
      label: 'CNSA 2.0: new national security system acquisitions (from 1 January 2027)',
      year: CNSA_2_0.networkingRequired,
      source: 'CNSA 2.0',
    },
    {
      label: CNSA_PHASE_OUT_LABEL,
      year: CNSA_2_0.softwareExclusive,
      source: 'CNSA 2.0',
    },
    {
      label: 'CNSA 2.0 mandated for national security systems (31 December 2031)',
      year: CNSA_2_0.networkingExclusive,
      source: 'CNSA 2.0',
    },
    { label: 'EU CRA vulnerability and incident reporting applies', year: 2026, source: 'EU CRA' },
    { label: 'EU CRA essential requirements apply', year: 2027, source: 'EU CRA' },
  ],

  narratives: {
    hybridKem: 'X25519MLKEM768',
    relatedStandards:
      'FIPS 206 (FN-DSA) is not yet published; this module cites the Falcon v1.2 specification for FN-DSA-512 sizes and labels it pre-standard. This module cites NIST IR 8259r1 (April 2026), which superseded NIST IR 8259; NIST IR 8259A remains the device-capability baseline.',
  },
}
