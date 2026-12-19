// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the VPNSSHModule module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'vpn-ssh-pqc',
  version: '1.1.0',
  lastReviewed: '2026-12-19',
  lastEdited: '2026-12-19',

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
    getStandard('IETF RFC 8731'),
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
    getStandard('RFC 9867'),
    getStandard('draft-ietf-ipsecme-ikev2-downgrade-prevention'),
    getStandard('RFC-7427'),
    // Cited by the CNSA 2.0 section and the workshop's CNSA 2.0 option
    getStandard('draft-guthrie-cnsa2-ipsec-profile-06'),
    getStandard('draft-ietf-ipsecme-pq-hybrid-auth'),
    // Cited by the Rosenpass section (Classic McEliece under review).
    getStandard('BSI-Hinweise-zu-aktuellen-Entwicklungen-um-Classic-McEliece'),
    getStandard('liboqs-0-17-0-Release'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('RFC 10042'), // SSH mlkem768x25519-sha256 (sshConstants.ts)
    getStandard('OpenSSH-9-9'), // Historical source for ML-KEM key exchange introduction
    getStandard('OpenSSH-Post-Quantum-Cryptography'), // Current PQ status; release notes qualify role/version support
    getStandard('Multiple-Authentication-Exchanges-in-the-Internet-Key-Exchan'), // pt-vpn-sim: RFC 4739
    // DECLARED 2026-12-18: the SSH section now names each of these to the reader.
    getStandard('RFC 9941'), // sntrup761x25519-sha512
    getStandard('RFC 4252'), // SSH user authentication (publickey method)
    getStandard('draft-harrison-sshm-mlkem'), // ML-KEM alone
    getStandard('draft-sfluhrer-ssh-mldsa-08'), // ssh-mldsa-44/65/87
    getStandard('draft-becker-cnsa2-ssh-profile-08'), // CNSA 2.0 profile for SSH
    getStandard('draft-ietf-sshm-composite-sigs-01'), // ML-DSA-44 + Ed25519 composite signatures for SSH
    getStandard('OpenSSH-10.1-Release-Notes'), // client warnings for non-PQ key exchange
    getStandard('OpenSSH-10.4-Release-Notes'), // experimental ML-DSA44+Ed25519, off by default
    getStandard('OpenSSH-10.6-Release-Notes'), // ssh-mldsa44-ed25519 enabled
    getStandard('OpenSSH-10.6p2-Release-Notes'), // allowed as CA signature algorithm; musl without PAM security fix
    // Cited by "Who Ships Post-Quantum SSH Today"
    getStandard('MD-0001'), // PuTTY change log
    getStandard('MD-0002'), // WinSCP key exchange methods
    getStandard('MD-0003'), // WinSCP version history
    getStandard('MD-0004'), // GitHub SSH key exchange
    getStandard('MD-0005'), // AWS Transfer Family security policies
    getStandard('draft-liu-sshm-kem-userauth-00'), // early draft: KEM-based user sign-in
    getStandard('strongSwan-6-2-0-Release'), // ML-DSA and composite signatures in IKEv2
    getStandard('Libreswan-5-4-Release'), // ML-KEM-768 additional key exchange.
    getStandard('Rosenpass-0-2-3-Release'), // Rosenpass message sizes and primitives.
    getStandard('ANSSI-PQC-SSH-Transition-v2'), // ANSSI-FT-116, advice on the SSHv2 transition
    getStandard('X-509v3-ML-DSA-Certificates-for-the-Secure-Shell-SSH-Protoco'), // draft-rpe-ssh-x509-mldsa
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
    sshClassicalSize: "984 B (this workshop's sample handshake)",
    sshHybridSize: "3,296 B (this workshop's sample handshake)",
  },
}
