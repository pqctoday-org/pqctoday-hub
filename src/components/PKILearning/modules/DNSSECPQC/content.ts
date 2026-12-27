// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the DNSSECPQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'dnssec-pqc',
  version: '1.0.0',
  // No lastReviewed yet — nobody has independently reviewed this brand-new
  // module's factual claims via record_module_review.py. Leave it unset
  // (see ModuleContentTypes.ts) rather than claim a review that hasn't
  // happened; ModuleReferencesTab renders nothing when it's absent.
  lastEdited: '2026-12-24',

  standards: [
    getStandard('RFC 4034'),
    getStandard('RFC 9364'),
    // draft-westerbaan-dnssec-mldsa-05 — library reference_id derived from its
    // own title by add_row.py, not the draft slug (verified against the CSV,
    // not guessed).
    getStandard('Module-Lattice-Digital-Signature-Algorithm-for-DNSSEC'),
    getStandard('draft-sheth-pqc-dnssec-strategy-02'),
    getStandard('draft-fregly-dnsop-slh-dsa-mtl-dnssec-06'),
    getStandard('Module-Lattice-Based-Signatures-with-Merkle-Tree-Ladders-ML'),
  ],

  algorithms: [
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('Ed25519'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
  ],

  deadlines: [
    // No regulatory deadlines discussed in this module — confirmed via review.
    // Cloudflare's own 2027 company-wide PQ target (accelerated from 2029 in Dec 2026) and the separate,
    // broader DNS-root-zone algorithm rollovers (the classical ICANN/IANA
    // first rollover, and Verisign's dated 2023 conditional scenario for a
    // second rollover in the mid-2030s) are vendor/ecosystem roadmap
    // narratives, not regulatory deadlines, and are kept explicitly distinct
    // in the prose rather than modeled here.
  ],

  narratives: {
    mldsa44PublicKeyBytes: '1,312 B',
    mldsa44SigBytes: '2,420 B',
    ecdsaP256SigBytes: '64 B',
    slhDsa128sSigBytes: '7,856 B',
    dnsUdpPracticalLimit: '~1,232 B',
    ianaAlgorithmNumber: '18',
    ianaMnemonic: 'MLDSA44',
    cloudflareBlogDate: '2026-09-10',
    testZone: 'valid.mldsa44.dnstest.dev',
    cloudflareTarget:
      '2027 (Cloudflare’s company-wide post-quantum security target, accelerated from 2029 in December 2026 — not a DNSSEC-specific completion date)',
    rootZoneRollover:
      'Separate from Cloudflare’s roadmap: the RSA-to-RSA rollover to KSK-2024 began on 11 October 2026. ICANN’s 3 February 2026 proposal for the next, classical algorithm rollover describes ECDSA key generation in 2027 and RSA key decommissioning in 2030, and ICANN said in May 2026 that it will proceed as proposed. Verisign’s December 2023 comments describe a possible later rollover in the mid-2030s that “may well involve” post-quantum cryptography, a conditional scenario rather than an ICANN plan or forecast',
  },
}
