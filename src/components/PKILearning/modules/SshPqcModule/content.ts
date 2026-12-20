// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the SshPqcModule module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'ssh-pqc',
  version: '1.0.0',
  lastEdited: '2026-12-19',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('IETF RFC 8731'),
    getStandard('RFC 10042'), // SSH mlkem768x25519-sha256 (sshConstants.ts)
    getStandard('OpenSSH-9-9'), // Historical source for ML-KEM key exchange introduction
    getStandard('OpenSSH-Post-Quantum-Cryptography'), // Current PQ status; release notes qualify role/version support
    getStandard('RFC 9941'), // sntrup761x25519-sha512
    getStandard('RFC 4252'), // SSH user authentication (publickey method)
    getStandard('draft-harrison-sshm-mlkem'), // ML-KEM alone
    getStandard('draft-sfluhrer-ssh-mldsa-08'), // ssh-mldsa-44/65/87
    getStandard('draft-becker-cnsa2-ssh-profile-08'), // CNSA 2.0 profile for SSH
    getStandard('RFC 9212'), // CNSA 1.0 profile for SSH
    getStandard('Immediate-Actions-to-Push-Toward-Post-Quantum'), // NSA advisory, December 2026
    getStandard('NSA CNSA 2.0 FAQ'), // transition dates
    getStandard('BSI TR-02102-4'), // SSH recommendations
    getStandard('IANA-SSH-Protocol-Parameters'), // registered method and key names
    getStandard('draft-ietf-sshm-composite-sigs-01'), // ML-DSA-44 + Ed25519 composite signatures for SSH
    getStandard('OpenSSH-10.1-Release-Notes'), // client warnings for non-PQ key exchange
    getStandard('OpenSSH-10.4-Release-Notes'), // experimental ML-DSA44+Ed25519, off by default
    getStandard('OpenSSH-10.6-Release-Notes'), // ssh-mldsa44-ed25519 enabled
    getStandard('OpenSSH-10.6p2-Release-Notes'), // allowed as CA signature algorithm; musl without PAM security fix
    getStandard('MD-0001'), // PuTTY change log
    getStandard('MD-0002'), // WinSCP key exchange methods
    getStandard('MD-0003'), // WinSCP version history
    getStandard('MD-0004'), // GitHub SSH key exchange
    getStandard('MD-0005'), // AWS Transfer Family security policies
    getStandard('draft-liu-sshm-kem-userauth-00'), // early draft: KEM-based user sign-in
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
    sshClassicalSize: "984 B (this workshop's sample handshake)",
    sshHybridSize: "3,296 B (this workshop's sample handshake)",
  },
}
