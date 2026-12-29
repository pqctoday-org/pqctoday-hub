// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the VpnPqcModule module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'vpn-pqc',
  lastReviewed: '2026-12-20',
  version: '2.0.0',
  lastEdited: '2026-12-27',

  // Expanded from a single line 2026-08-23. The one-line form is why the five
  // declarations below first landed in algorithms[] — an applier that looked for the
  // next '\n  ],' found the ALGORITHMS array's close, because this block had none of
  // its own. Only tsc caught it; a span-based self-check repeated the same mistake and
  // reported it clean.
  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('RFC 9370'),
    // DECLARED 2026-08-23: named to a reader with nothing cited. Captures verified
    // clean (no Obsoleted-by / Withdrawn header) before declaring.
    getStandard('RFC-3526-More-Modular-Exponential-MODP-Diffie-Hellman-groups'),
    getStandard('IETF RFC 7296'),
    getStandard('RFC-7383'),
    getStandard('RFC-9242'),
    // DECLARED 2026-08-23: the module states how ML-KEM and ML-DSA are carried in IKEv2
    // and cited neither draft. The names it used were dead slugs — the library records
    // draft-ietf-ipsecme-ikev2-mldsa and -mlkem as deprecated bare slugs superseded by
    // the revisioned WG documents below, and one site still named Fluhrer's individual
    // submission, whose own capture reads "Expired Internet-Draft (individual) Expired &
    // archived".
    // As of 2026-11-18, both IKEv2 documents are Active Internet-Drafts submitted to IESG
    // and listed in the RFC Editor queue, awaiting a first editor. pqc-auth is at -12
    // (updated 2026-11-03) and mlkem at -09 (latest revision 2026-07-05). The library entry links to the
    // Datatracker page, which always shows the latest revision.
    getStandard('draft-ietf-ipsecme-ikev2-pqc-auth-12'),
    getStandard('draft-ietf-ipsecme-ikev2-mlkem-09'),
    // RFC 9329 (obsoletes RFC 8229): the reliable-transport route the limits section names
    getStandard('RFC-9329'),
    // Cited by the PPK, downgrade prevention and authentication sections
    getStandard('RFC 8784'),
    getStandard('NIST IR 8547'), // risk section: what to change first
    getStandard('RFC 9867'),
    getStandard('RFC 9593'), // several kinds of credentials side by side
    getStandard('Guide-to-IPsec-VPNs'), // NIST SP 800-77 Rev. 1: approved groups, common faults
    getStandard('NIST SP 800-227'), // hybrids as a temporary measure, approved combinations
    getStandard('NIST PQC FAQ'),
    getStandard('NIST-FIPS140-3-IG-PQC'), // what a FIPS 140-3 certificate covers
    getStandard('NIST-SP-800-171-Rev-3-Protecting-Controlled-Unclassified-Inf'),
    getStandard('draft-ietf-ipsecme-ikev2-downgrade-prevention'),
    getStandard('RFC-7427'),
    // Cited by the CNSA 2.0 section and the workshop's CNSA 2.0 option
    getStandard('draft-guthrie-cnsa2-ipsec-profile-06'),
    getStandard('Immediate-Actions-to-Push-Toward-Post-Quantum'), // NSA advisory, December 2026
    getStandard('NSA CNSA 2.0 FAQ'), // transition dates and the IKEv2 answer
    getStandard('ANSSI-PQC-IPsec-Transition'), // ANSSI-FT-117
    getStandard('BSI TR-02102-3'), // IPsec and IKEv2 recommendations
    getStandard('draft-ietf-ipsecme-pq-hybrid-auth'),
    // Cited by the Rosenpass section (Classic McEliece under review).
    getStandard('BSI-Hinweise-zu-aktuellen-Entwicklungen-um-Classic-McEliece'),
    getStandard('liboqs-0-17-0-Release'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('Multiple-Authentication-Exchanges-in-the-Internet-Key-Exchan'), // pt-vpn-sim: RFC 4739
    getStandard('strongSwan-6-2-0-Release'), // ML-DSA and composite signatures in IKEv2
    getStandard('Libreswan-5-4-Release'), // ML-KEM-768 additional key exchange.
    getStandard('Rosenpass-0-2-3-Release'), // Rosenpass message sizes and primitives.
  ],

  algorithms: [
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    // No regulatory deadlines discussed in this module — confirmed via review
  ],

  narratives: {
    ikeClassicalSize: "1,400 B (this workshop's sample handshake)",
    ikeHybridSize: "3,784 B (this workshop's sample handshake)",
    wireGuardIncrease:
      "about 11x with Rosenpass (WireGuard's 240 B handshake plus Rosenpass's 2,464 B of messages, 2,704 B in all; this workshop's arithmetic, not a figure from the Rosenpass paper)",
  },
}
