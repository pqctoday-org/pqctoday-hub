// SPDX-License-Identifier: AGPL-3.0-only
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getStandard } from '@/data/standardsRegistry'
import { getAlgorithm } from '@/data/algorithmProperties'

export const content: ModuleContent = {
  moduleId: 'crypto-registry',
  version: '1.0.1',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-28',

  standards: [
    getStandard('CycloneDX-Cryptography-Registry'),
    getStandard('CycloneDX-Spec-Overview'),
    getStandard('OWASP-CycloneDX-CBOM-Guide'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('ANSI X9.62'),
    getStandard('RFC 9881'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('EU-NIS-CG-Roadmap-v1.1'), // m-crypto-registry: 2026; m-crypto-registry: 23 Jun 2025
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CycloneDX-Bill-of-Materials-Specification-ECMA-424-project-r'),
    getStandard('CycloneDX-v1-7-JSON-Schema'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
  ],

  algorithms: [getAlgorithm('ML-KEM-768'), getAlgorithm('ML-DSA-65'), getAlgorithm('ECDSA P-256')],

  deadlines: [
    {
      label:
        'EU roadmap: Member States complete First Steps (incl. support for cryptographic inventories)',
      year: 2026,
      source: 'EU NIS CG Coordinated Implementation Roadmap v1.1 (11 Jun 2025)',
    },
    {
      label: 'CISA guidance on minimum CBOM elements due (19 March 2027, EO +270 days)',
      year: 2027,
      source: 'EO 14412 (22 Jun 2026)',
    },
  ],

  narratives: {
    overview:
      'The CycloneDX Cryptography Registry (introduced in CycloneDX v1.7) is a standalone, dated catalog of 98 cryptographic algorithm families and 246 elliptic curves. It exists to solve one problem: the same mechanism has a different name in every tool that touches it — an HSM, a certificate, a protocol, a library, a CBOM — and without one shared vocabulary those names never line up.',
    scope:
      'Each naming pattern in an algorithm family is labeled with its primitive (signature, KEM/PKE, key-agreement, block/stream cipher, AEAD, MAC, hash, XOF, KDF, key-wrap, DRBG). Elliptic curves are grouped into 15 standardization categories (NIST, SECG, Brainpool, ANSSI, BLS, GOST, X9.62/X9.63 and more), each entry carrying its form (Weierstrass/Edwards/Montgomery) and, where known, its OID and cross-referenced aliases.',
    pqc: 'ML-KEM, ML-DSA, SLH-DSA, XMSS and LMS are registered as first-class families alongside their classical counterparts — the registry does not treat PQC as an afterthought bolted onto a legacy list, so a PQC-readiness review can name them consistently. Whether a family is quantum-safe is your policy’s judgment: the registry has no such field, and FN-DSA, HQC, FrodoKEM and Classic McEliece have no entry in the copy published in February 2026; in December 2026 the project’s repository added HQC, FrodoKEM, Classic McEliece and Falcon, the scheme behind FN-DSA.',
    independence:
      'The registry ships as its own JSON data + JSON Schema, maintained separately from the CycloneDX specification and explicitly usable by tooling that has nothing to do with CBOM or CycloneDX — an SPDX-based scanner, a homegrown inventory format, or a compliance dashboard can all adopt the same names.',
  },
}
