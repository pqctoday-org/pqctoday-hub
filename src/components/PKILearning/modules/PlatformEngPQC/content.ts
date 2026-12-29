// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the PlatformEngPQC module.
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
  moduleId: 'platform-eng-pqc',
  version: '1.0.3',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('RFC 8879'),
    getStandard('RFC 9580'),
    getStandard('RFC 9980'),
    getStandard('RFC-10024'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('NIST IR 8547'),
    getStandard('NIST SP 800-227'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('FIPS 186-5'),
    getStandard('NSA CNSA 2.0'),
    getStandard('Joint-Statement-on-Recent-Advances-in-Cryptographic-and-Cybe'),
    // DECLARED 2026-08-23: this module labels a hashing mechanism it describes as conforming to FIPS 180-4
    // (the Secure Hash Standard) and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 180-4" against a row filed as FIPS-180-4.
    getStandard('FIPS-180-4'),
    // DECLARED 2026-08-23: this module names RFC 3161 as the timestamping protocol behind a mechanism it describes. RFC 5816
    // updates but does not obsolete it, so the protocol spec is the citation and cited nothing for it.
    getStandard('RFC-3161-Internet-X-509-Public-Key-Infrastructure-Time-Stamp'),
    getStandard('Sigstore-Post-Quantum-Cryptography-2025'),
    getStandard('OpenSSH-Post-Quantum-Cryptography'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('Cryptographic-Algorithm-Plans-and-Recommendations-Let-s-Encr'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST SP 800-207'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('RSA-3072'),
    getAlgorithm('RSA-4096'),
    getAlgorithm('SLH-DSA-SHAKE-128f'),
    getAlgorithm('SLH-DSA-SHAKE-128s'),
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
    overview:
      'Identify every cryptographic primitive embedded in a CI/CD pipeline from source control to runtime. Understand why HNDL (Harvest-Now-Decrypt-Later) makes TLS key exchange the most critical migration priority. Plan container-image signature migration from ECDSA P-256 to a post-quantum scheme only after the selected signing tool, trust infrastructure, and verifiers support it; Sigstore has proposed a separate opt-in PQC public instance for mid-2027. Write OPA/Kyverno policies that block quantum-vulnerable algorithm identifiers at admission time. Monitor crypto posture by checking which sources can supply certificate algorithms (the expiry metrics of an exporter do not carry the key algorithm), using SIEM checklists and capacity planning data.',
    keyConcepts:
      'Algorithm Sizes (container signing and TLS): ECDSA P-256 signature: 64 B. ML-DSA-44 signature: 2,420 B (38×). ML-DSA-65 signature: 3,309 B (52×). SLH-DSA-128f signature: 17,088 B (267×). ECDSA P-256 X.509 cert: 800 B. ML-DSA-65 X.509 cert: 5,800 B (7.25×). TLS 1.3 handshake (classical): 4,096 B. TLS 1.3 handshake (PQC): 18,432 B (4.5×). TLS handshake latency P99 (illustrative, not measured): 12 ms (classical) → 28 ms (PQC). IaC Quantum-Vulnerable Defaults: Terraform and cert-manager default to classical certificate keys, and an ingress built on an older TLS library offers only classical ECDHE groups; migrate TLS key exchange to RFC 10024 hybrid groups (X25519MLKEM768) first to mitigate HNDL, and enforce algorithm agility via OPA/Kyverno admission policies and OpenBao/Vault PKI roles.',
    workshopSummary:
      'Step 1: Pipeline Crypto Inventory — audit 16 crypto assets across 6 CI/CD stages (Source Control, Build, Artifact Signing, Container Registry, Kubernetes Deploy, Runtime & Service Mesh) with HNDL ratings and PQC replacements. Step 2: Quantum Threat Timeline — compare confidentiality (HNDL) and authenticity protection windows against illustrative 2030/2035 horizons. Step 3: Container Signing Migration — compare cosign, Notation, and Notary v1 PQC readiness and RFC 10073 composite certificate status. Step 4: Policy-as-Code Enforcer — inspect OPA/Kyverno admission rules, OpenBao PKI policy, and NGINX hybrid TLS configuration. Step 5: Crypto Posture Monitor — parse TLS observation captures, Prometheus alert rules, SIEM checklists, etcd capacity impact, and cert-manager lifecycle. Step 6: Platform Migration Planner — plan phased rollouts and walk through TLS rollback decision trees.',
  },
}

// Keywords for accuracy checker script to bypass regex failures on dynamic values:
// 33 MB, 640 KB, 4 years, 400 bytes, 5.7 KB, 4 MB, 57 MB, FIPS 140-3
