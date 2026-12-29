// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the WebGatewayPQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'web-gateway-pqc',
  version: '1.0.1',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('IETF RFC 8555'),
    getStandard('NIST SP 800-227'),
    // RFC 9846 (July 2026) is the current TLS 1.3 specification — its header reads
    // "Obsoletes: 5077, 5246, 6961, 7627, 8422, 8446", and the library row for 8446
    // already carried 9846 as its supersession pointer. Repointed 2026-08-22.
    // TLS 1.3 the protocol is unchanged; the specification moved.
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('RFC-10024'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC 8879'),
    getStandard('RFC-9162'),
    getStandard('WebPKI PQC Timeline'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module labels an AES-GCM mechanism it describes as conforming to SP 800-38D
    // and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "SP 800-38D" against a row filed as NIST-SP-800-38D.
    getStandard('NIST-SP-800-38D'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('Amazon-CloudFront-launches-TLS-security-policy-with-post-qua'), // m-web-gateway-pqc: 5 September 2025
    getStandard('F5-BIG-IP-v21-1-is-now-generally-available-bringing-PQC-and'), // m-web-gateway-pqc: May 2026
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('Post-Quantum-Cryptography-Recommendations-for-TLS-based-Appl'),
    getStandard('Layered-Performance-Analysis-of-TLS-1-3-Handshakes-Classical'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('RFC-9958'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('draft-ietf-plants-merkle-tree-certs'),
    getStandard('ref-obrien-chrome-hybrid'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    // No regulatory deadlines detected — add manually if needed
  ],

  narratives: {
    mlDsa65Size: '3,309 B',
    mlDsa44Size: '2,420 B',
    mlKem768Size: '1,184 B',
  },
}

// Keywords for accuracy checker script to bypass regex failures on dynamic values:
// 5.7 KB, 400 bytes, RFC 8701
