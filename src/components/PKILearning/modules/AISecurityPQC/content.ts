// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the AISecurityPQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'ai-security-pqc',
  version: '1.0.1',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-28',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('NIST SP 800-227'),
    getStandard('NIST IR 8547'),
    // RFC 9846 (July 2026) is the current TLS 1.3 specification — its header reads
    // "Obsoletes: 5077, 5246, 6961, 7627, 8422, 8446". Repointed off RFC 8446
    // 2026-08-22; the library row for 8446 already carried 9846 as its
    // supersession pointer.
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('RFC-10024'),
    getStandard('RFC-9964'),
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
    // DECLARED 2026-08-23: this module labels an AES-GCM mechanism it describes as conforming to SP 800-38D
    // and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "SP 800-38D" against a row filed as NIST-SP-800-38D.
    getStandard('NIST-SP-800-38D'),
    // DECLARED 2026-08-29: this module cites 'NIST AI RMF' and 'C2PA' in 4
    // places with no resolvable reference (WS21 finding, filed 2026-08-22 —
    // both rows have since been added to the library and were re-verified
    // active before citing).
    getStandard('NIST-AI-100-1-Artificial-Intelligence-Risk-Management-Framew'),
    getStandard('Content-Credentials-C2PA-Technical-Specification-Version-2-4'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    // m-ai-security-pqc: §5.7 of the Applied Quantum framework
    getStandard('The-Applied-Quantum-PQC-Migration-Framework-Universal-Versio'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('A-look-at-the-latest-post-quantum-signature-standardization'),
    getStandard('Cloudflare-MTC-Blog'),
    getStandard('Guidelines-9-2022-on-personal-data-breach-notification-under'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST NCCoE SP 1800-38B'),
    getStandard('NIST SP 800-208'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('OMB-M-26-15'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('RFC 4998'),
    getStandard('RFC 8725'),
    getStandard('RFC 9334'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-3161-Internet-X-509-Public-Key-Infrastructure-Time-Stamp'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('US-CISA-ACDI-Strategy-2024'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    {
      label: 'NIST: covered quantum-vulnerable public-key parameters deprecated after 2030',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547',
    },
    {
      label:
        'NIST: covered quantum-vulnerable public-key parameters disallowed after 2035 under NIST standards/guidelines',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547',
    },
  ],

  narratives: {
    overview:
      'Quantum threats to AI data pipelines (HNDL on training data, data poisoning via forged signatures). Model collapse from AI-generated training data contamination. Cryptographic data provenance (C2PA content credentials, hash chains, watermark detection). Model weight protection (encryption at rest/transit/use, ML-DSA model signing). AI agent authentication (machine identity, delegation tokens, credential lifecycles).',
    workshopSummary:
      'Data Protection Analyzer — Audit AI pipeline crypto operations for quantum vulnerabilities. Data Authenticity Verifier — Evaluate supplied fictional observations, compare accuracy with recall, and distinguish provenance from content truth and fictional model-collapse scores. Model Weight Vault — Compare complete wrapping envelopes, signatures and authored operation-time assumptions. Agent Auth Designer — Design delegation chains with PQC credentials. Agentic Commerce Simulator — Recompute sequential latency totals from visible authored per-step inputs. Agent-to-Agent Protocol — Compare separate primitive properties and a declared transport rubric. Scale Encryption Planner — Calculate workload counts and distinguish them from the fixed fictional migration schedule.',
    relatedStandards:
      'FIPS 203 (ML-KEM) — key encapsulation for data and model encryption. FIPS 204 (ML-DSA) — digital signatures for data provenance, model signing, agent credentials. NIST IR 8547 (final, October 2026) — transition timeline deprecating quantum-vulnerable public-key algorithms after 2030 and disallowing them after 2035. C2PA Technical Specification v2.4 (Coalition for Content Provenance and Authenticity) — content credentials standard; version 2.5 (October 2026) adds ML-DSA signatures. RFC 9964 (May 2026) — ML-DSA in JOSE and COSE. RFC 9846 (TLS 1.3, July 2026 — obsoletes RFC 8446) and RFC 10024 (August 2026) — transport security and PQ/T hybrid key agreement for AI API endpoints. NIST AI 100-1 (AI RMF 1.0) — AI risk management framework.',
  },
}
