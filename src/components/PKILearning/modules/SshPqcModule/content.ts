// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the SshPqcModule module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'ssh-pqc',
  lastReviewed: '2026-12-20',
  version: '1.1.0',
  lastEdited: '2026-12-27',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('IETF RFC 8731'),
    getStandard('RFC 10042'), // SSH mlkem768x25519-sha256 (sshConstants.ts)
    getStandard('OpenSSH-9-9'), // Historical source for ML-KEM key exchange introduction
    getStandard('OpenSSH-Post-Quantum-Cryptography'), // Current PQ status; release notes qualify role/version support
    getStandard('RFC 9941'), // sntrup761x25519-sha512
    getStandard('RFC 4252'), // SSH user authentication (publickey method)
    getStandard('RFC 4253'), // algorithm negotiation and packet order
    getStandard('RFC 8308'), // server-sig-algs extension
    getStandard('NIST IR 8547'), // 2030 and 2035 dates
    getStandard('draft-harrison-sshm-mlkem'), // ML-KEM alone
    getStandard('draft-sfluhrer-ssh-mldsa-08'), // ssh-mldsa-44/65/87
    getStandard('draft-becker-cnsa2-ssh-profile-08'), // CNSA 2.0 profile for SSH
    getStandard('RFC 9212'), // CNSA 1.0 profile for SSH
    getStandard('Immediate-Actions-to-Push-Toward-Post-Quantum'), // NSA advisory, December 2026
    getStandard('NSA CNSA 2.0 FAQ'), // transition dates
    getStandard('BSI TR-02102-4'), // SSH recommendations
    getStandard('IANA-SSH-Protocol-Parameters'), // registered method and key names
    getStandard('draft-ietf-sshm-composite-sigs-04'), // ML-DSA-44 + Ed25519 composite signatures for SSH
    getStandard('OpenSSH-10.1-Release-Notes'), // client warnings for non-PQ key exchange
    getStandard('OpenSSH-10.4-Release-Notes'), // experimental ML-DSA44+Ed25519, off by default
    getStandard('OpenSSH-10.6-Release-Notes'), // ssh-mldsa44-ed25519 enabled
    getStandard('OpenSSH-10.6p2-Release-Notes'), // allowed as CA signature algorithm; musl without PAM security fix
    getStandard('MD-0001'), // PuTTY change log
    getStandard('MD-0002'), // WinSCP key exchange methods
    getStandard('MD-0003'), // WinSCP version history
    getStandard('MD-0004'), // GitHub SSH key exchange
    getStandard('MD-0005'), // AWS Transfer Family security policies
    getStandard('MD-0006'), // sshd_config(5): OpenSSH daemon configuration file
    getStandard('MD-0007'), // ssh_config(5): OpenSSH client configuration file
    getStandard('MD-0008'), // sshd(8): OpenSSH daemon
    getStandard('MD-0009'), // Post-Quantum Cryptography for SSHv2 Sessions on Cisco 8000 Series Secure Routers
    getStandard('MD-0010'), // CiscoSSH on Cisco 8000 Series Routers, IOS XR
    getStandard('MD-0011'), // Post-Quantum Cryptography (PQC), Junos OS Evolved 25.4R1 Release Notes
    getStandard('MD-0012'), // FortiOS 8.0.0 CLI Reference: config system ssh-config
    getStandard('MD-0013'), // GitLab.com now supports post-quantum SSH keys
    getStandard('MD-0014'), // PQC in Cloudflare products
    getStandard('MD-0015'), // Post-Quantum Cryptography Roadmap (Teleport)
    getStandard('MD-0016'), // Bitvise SSH Server version history
    getStandard('MD-0017'), // wolfSSH change log
    getStandard('MD-0018'), // ssh(1): OpenSSH remote login client
    getStandard('MD-0019'), // ssh-keyscan(1): gather SSH public keys from servers
    getStandard('MD-0020'), // Configure OpenSSH authentication, Red Hat Enterprise Linux 10
    getStandard('draft-liu-sshm-kem-userauth-00'), // early draft: KEM-based user sign-in
    getStandard('ANSSI-PQC-SSH-Transition-v2'), // ANSSI-FT-116, advice on the SSHv2 transition
    getStandard('X-509v3-ML-DSA-Certificates-for-the-Secure-Shell-SSH-Protoco'), // draft-rpe-ssh-x509-mldsa
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('A-Post-Quantum-Hybrid-Commitment-Certificate-Extension-PQCHC'),
    getStandard('ANSSI PQC Follow-up Paper'),
    getStandard('BSI TR-02102-1'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Google-Security-Blog-A-new-path-for-Kyber-on-the-web'),
    getStandard('Guide-to-IPsec-VPNs'),
    getStandard('NIST IR 8413'),
    getStandard('NIST SP 800-207'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('PKCS11-V32-OS-OASIS'),
    getStandard('RFC 4251'),
    getStandard('RFC 4254'),
    getStandard('RFC 8391'),
    getStandard('RFC-10024'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-8032'),
    getStandard('RFC-9909'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('SP-800-73-6-Part-1-PIV-Card-Application-Namespace-Data-Model'),
    getStandard('SSH-Strict-KEX-extension'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('draft-ietf-sshm-composite-sigs-01'),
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
