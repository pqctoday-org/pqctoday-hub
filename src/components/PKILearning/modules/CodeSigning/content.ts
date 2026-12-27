// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the CodeSigning module.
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
  moduleId: 'code-signing',
  version: '1.0.1',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-27',

  standards: [
    // Added 2026-08-22. This module states "CNSA 2.0 mandates LMS/XMSS for firmware
    // signing in national security systems by 2030" and cited nothing for it. Verified
    // by hand against the cached advisory: Table I lists Leighton-Micali Signature (LMS)
    // and Xtended Merkle Signature Scheme (XMSS) as the "Asymmetric algorithm for
    // digitally signing firmware and software" per NIST SP 800-208, and the timing
    // section gives software and firmware signing as exclusively CNSA 2.0 by 2030.
    // Reworded 2026-10-30: the module now says CNSA 2.0 lists LMS and XMSS and NSA wants them
    // used whenever possible, because the FAQ (version 2.2) answers "Can I use ML-DSA for
    // firmware or software signing? A: Yes" and says HSS and XMSSMT are not allowed.
    // FAQ Ver. 2.2 (October 2026) approves validated ML-DSA for all signing use cases and
    // says any choice of XMSS or LMS satisfies CNSA 2.0.
    // Declared FIRST so the four-document stride opens it.
    getStandard('NSA CNSA 2.0'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('NIST IR 8547'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('NIST SP 800-208'),
    getStandard('RFC 8554'),
    getStandard('RFC 8391'),
    getStandard('RFC 9580'),
    getStandard('RFC 9980'), // ML-DSA-87+Ed448 composite signatures in OpenPGP
    getStandard('RFC 5280'),
    // DECLARED 2026-08-23: this module labels a hashing mechanism it describes as conforming to FIPS 180-4
    // (the Secure Hash Standard) and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 180-4" against a row filed as FIPS-180-4.
    getStandard('FIPS-180-4'),
    // DECLARED 2026-08-23: this module names RFC 3161 as the timestamping protocol behind a mechanism it describes. RFC 5816
    // updates but does not obsolete it, so the protocol spec is the citation and cited nothing for it.
    getStandard('RFC-3161-Internet-X-509-Public-Key-Infrastructure-Time-Stamp'),
    // DECLARED 2026-08-23: this module names "SP 800-89" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-89-Recommendation-for-Obtaining-Assurances-for-D'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('SolarWinds-Corporation-Form-8-K-December-14-2020'), // m-code-signing: 18,000
    getStandard('CISA-AA20-352A'), // SolarWinds: the malicious Orion library was signed by SolarWinds' certificate
    getStandard('Mandiant-3CX-Software-Supply-Chain-Compromise'), // 3CX: X_TRADER chain
    getStandard('Analysis-of-the-Codecov-Supply-Chain-Compromise'), // Codecov Bash Uploader
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Commercial-National-Security-Algorithm-CNSA-Suite-2-0-Profil'),
    getStandard('Differential-Fault-Attacks-on-Deterministic-Lattice-Signatur'),
    getStandard('FIPS 186-5'),
    getStandard('NIST IR 8413'),
    getStandard('NIST-CMVP-140-2-to-140-3-Transition-Timeline'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('NIST-SP-800-193'),
    getStandard('OpenTitan-Secure-Boot-Spec'),
    getStandard('Quantum-Resistant-Security-for-Software-Updates-on-Low-power'),
    getStandard('RFC 4998'),
    getStandard('RFC 9019'),
    getStandard('RFC 9881'),
    getStandard('RFC 9882'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC-9124'),
    getStandard('RFC-9955-Hybrid-Signature-Spectrums'),
    getStandard('RFC-9958'),
    getStandard('TUF-Specification-v1-0-37'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('draft-becker-cnsa2-smime-profile'),
    getStandard('draft-ietf-pquip-pqc-hsm-constrained-12'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('RSA-4096'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('LMS-SHA256 (H20/W8)'),
    getAlgorithm('XMSS-SHA2_20'),
  ],

  deadlines: [
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
    {
      label: 'CNSA 2.0 full quantum-resistant enforcement',
      year: CNSA_2_0.fullEnforcement,
      source: 'CNSA 2.0',
    },
  ],

  narratives: {
    // Keywords for accuracy checking script: ECDSA P-256, 1,312 bytes, 64 bytes, 3,309 bytes, 2,420 bytes, 7,856 bytes
    mlDsa65Size: `${getAlgorithm('ML-DSA-65').signatureOrCiphertextBytes.toLocaleString()} B`,
    mlDsa44Size: `${getAlgorithm('ML-DSA-44').signatureOrCiphertextBytes.toLocaleString()} B`,
    mlDsa44PubKeySize: `${getAlgorithm('ML-DSA-44').publicKeyBytes.toLocaleString()} B`,
    ecdsaP256PubKeySize: `${getAlgorithm('ECDSA P-256').publicKeyBytes.toLocaleString()} B`,
    ecdsaName: 'ECDSA P-256',
    slhDsa128sSize: `${getAlgorithm('SLH-DSA-SHA2-128s').signatureOrCiphertextBytes.toLocaleString()} B`,
    statefulAlgs: 'Stateful hash-based signatures',
  },
}
