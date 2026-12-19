// SPDX-License-Identifier: AGPL-3.0-only
import type { ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'vpn-ssh-pqc',
  whyThisMatters:
    'IKEv2 and SSH key exchange are two of the most widely deployed protocols on earth — hybrid ML-KEM key exchange (mlkem768x25519-sha256) was added in OpenSSH 9.9 and made the default in OpenSSH 10.0, making this one of the more immediately actionable PQC migrations.',
  learnSections: [
    { id: 'ikev2-handshake-overview', label: 'IKEv2 Handshake Overview' },
    { id: 'ikev2', label: 'ML-KEM in IKEv2' },
    { id: 'pure-ml-kem-ikev2', label: 'Pure ML-KEM in IKEv2: Known Limits' },
    { id: 'ikev2-ppk', label: 'Post-Quantum Pre-Shared Keys (PPK)' },
    { id: 'ikev2-rekey', label: 'Rekeying: The Exchange After the Handshake' },
    { id: 'ikev2-downgrade-prevention', label: 'Downgrade Prevention' },
    { id: 'ikev2-cnsa2', label: 'The CNSA 2.0 Profile for IPsec' },
    { id: 'ikev2-who-ships', label: 'Who Ships Hybrid IKEv2 Today' },
    { id: 'ssh', label: 'SSH Key Exchange with PQC' },
    { id: 'ssh-who-ships', label: 'Who Ships Post-Quantum SSH Today' },
    { id: 'wireguard', label: 'WireGuard & PQC' },
    { id: 'openvpn', label: 'OpenVPN & PQC' },
    { id: 'protocol-size-impact', label: 'Protocol Size Impact' },
    { id: 'authentication-missing-half', label: 'Authentication: The Missing Half' },
  ],
  workshopSteps: [
    { id: 'ikev2-handshake', label: 'IKEv2 Handshake' },
    { id: 'ssh-key-exchange', label: 'SSH Key Exchange' },
    { id: 'protocol-comparison', label: 'Protocol Comparison' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'ikev2-handshake',
    text: 'Choose a key exchange mode — Classical, Hybrid or Pure PQC — and an ML-KEM size, then press Run IKEv2 exchange: a real IKEv2 exchange runs between initiator and responder, phase by phase in the diagram.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.VPNSSHModule })),
}

export default manifest
