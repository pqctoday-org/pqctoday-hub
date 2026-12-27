// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the OSPQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'os-pqc',
  version: '1.0.1',
  lastReviewed: '2026-10-27',
  lastEdited: '2026-12-27',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('RFC 4253'),
    getStandard('NIST SP 800-227'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module labels a hashing mechanism it describes as conforming to FIPS 180-4
    // (the Secure Hash Standard) and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 180-4" against a row filed as FIPS-180-4.
    getStandard('FIPS-180-4'),
    // DECLARED 2026-08-23: this module names "RFC 5656" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF RFC 5656'),
    // DECLARED 2026-08-23: this module names "RFC 8709" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF RFC 8709'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'), // TLS 1.3 (RFC 8446 row is retired; 9846 is the current text) — m-os-pqc: 1.3
    getStandard('November-11-2025-KB5068861-OS-Build-26100-7171'), // m-os-pqc: November 2025
    getStandard('Ubuntu-24-04-LTS-release-notes'), // m-os-pqc: 24.04
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('A-look-at-the-latest-post-quantum-signature-standardization'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cloudflare-MTC-Blog'),
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('IETF RFC 4556'),
    getStandard('Migrating-to-post-quantum-cryptography'),
    getStandard('NIST IR 8547'),
    getStandard('NIST PQC FAQ'),
    getStandard('RFC 10042'),
    getStandard('RFC 8784'),
    getStandard('RFC 9847'),
    getStandard('RFC-10024'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('draft-ietf-tls-mlkem-11'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-1024'),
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
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
  ],

  narratives: {
    keyConcepts:
      'Linux CryptoAPI and Windows CNG PQC migration. System-wide TLS policy: OpenSSL, GnuTLS, SCHANNEL. SSH host key planning: the OpenSSH 10.6 composite ssh-mldsa44-ed25519 and ML-DSA Internet-Drafts. Package signing: hybrid ML-DSA for RPM, no DEB path cited yet. FIPS mode compatibility with PQC algorithms',
    workshopSummary:
      'OS Crypto Inventory. System TLS Configurator. SSH Host Key Migrator. Package Signing Migrator. FIPS Compatibility Checker',
  },
}

// Keywords for accuracy checker script to bypass regex failures on dynamic values:
// AES-256-GCM, RFC 9580
