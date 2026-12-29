// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the FiveG module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: '5g-security',
  version: '1.0.4',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    // Repointed 2026-08-10: '3GPP TS 33.501' was deprecated on 2026-07-30
    // because its cached evidence was the 3GPP landing page, not the spec.
    // The Rel-19 row carries the real ETSI PDF — and that PDF's Annex C.3.4.1
    // is what confirms this module's Profile A description.
    getStandard('3GPP TS 33.501 Rel-19'),
    getStandard('3GPP-PQC-Study-2025'),
    // Telecom-body guidance named in the Introduction (library ids)
    getStandard('GSMA PQ.03 PQC Guidelines'),
    getStandard('ATIS-Preparing-5G-for-the-Quantum-Era-An-Analysis-of-3GPP-Ar'),
    getStandard('ETSI TS 103 744'),
    getStandard('3GPP-Post-Quantum-Cryptography-SA3-Overview'),
    getStandard('GSMA-SGP24-v2-4-4'),
    getStandard('NIST-CSWP-36A'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('ANSI X9.63'),
    getStandard('NIST SP 800-227'),
    getStandard('NIST SP 800-56A'),
    getStandard('RFC 7748'),
    getStandard('SEC 1'),
    // DECLARED 2026-08-23: this module names "SP 800-56C" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-56C-R2'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('PQ-SUCI-MLKEM-Profile-C-2025'), // m-5g-security: 617
    getStandard('Characteristics-of-the-Universal-Subscriber-Identity-Module'), // m-5g-security: 3GPP TS 31.102
    getStandard('Numbering-addressing-and-identification'), // m-5g-security: 3GPP TS 23.003
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('Specification-of-the-MILENAGE-algorithm-set-An-example-algor'), // m-5g-security: wave 4c
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('3GPP-TR-33-703-Study-on-preparing-for-the-transition-to-post'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Exploring-Side-Channel-Protections-in-Hardware-Implementatio'),
    getStandard('GSMA-PQ-04-Post-Quantum-Cryptography-in-the-IoT-Ecosystem'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST IR 8105'),
    getStandard('NIST IR 8547'),
    getStandard('Post-Quantum-Cryptography-in-the-5G-Core'),
    getStandard('RFC 8784'),
    getStandard('RFC 9370'),
    getStandard('RFC-10024'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('draft-guthrie-cnsa2-ipsec-profile-06'),
  ],

  algorithms: [getAlgorithm('ML-KEM-768'), getAlgorithm('X25519'), getAlgorithm('ECDH P-256')],

  deadlines: [
    // No regulatory deadlines detected — add manually if needed
  ],

  narratives: {
    keyConcepts:
      'SUCI concealment: encrypts the subscriber part of the permanent identity (SUPI/IMSI) before it is sent over the air, which stops IMSI catchers from reading it, as they could in 2G, 3G and 4G networks. Profile A (X25519): Curve25519 ECDH key agreement, 32 B public keys, AES-128-CTR encryption, HMAC-SHA-256 integrity; quantum-vulnerable. Profile B (P-256): NIST secp256r1 ECDH, ephemeral public key sent point-compressed (33 B) in the scheme output, AES-128-CTR encryption, HMAC-SHA-256 integrity; quantum-vulnerable.',
    workshopSummary:
      'Part 1 -- SUCI Deconcealment: Step through the full 11-step SUCI construction and deconcealment process for Profile A (X25519), Profile B (P-256), and Profile C (ML-KEM), with real OpenSSL commands showing key generation, ECDH/KEM operations, KDF derivation, AES encryption, and HMAC computation. Part 2 -- 5G-AKA Authentication: run MILENAGE-based mutual authentication between the USIM and the home network. Part 3 -- SIM Key Provisioning: protect the subscriber key Ki with a transport key between the SIM manufacturer and the operator. The workshop runs on a SoftHSMv3 PKCS#11 engine or on OpenSSL software mode.',
    relatedStandards:
      '3GPP TS 33.501 (5G security architecture), 3GPP TS 35.206 (MILENAGE algorithm), 3GPP TR 33.938 (3GPP Cryptographic Inventory — an inventory of the cryptography used in the 3GPP specifications for the 5G System in standalone mode, including ECIES, ECDH and RSA; not a PQC profile). 3GPP TS 23.003 (SUPI/SUCI identifier formats), 3GPP TS 31.102 (USIM application). FIPS 203 (ML-KEM), NIST SP 800-56C (KDF recommendations). RFC 7748 (X25519 Diffie-Hellman), ANSI X9.63 (Key Derivation Function)',
  },
}
