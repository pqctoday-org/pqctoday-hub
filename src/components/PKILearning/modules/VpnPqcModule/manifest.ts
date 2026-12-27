// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'vpn-pqc',
  whyThisMatters:
    'Firewall vendors, strongSwan 6.0.0+, and Libreswan 5.4.2+ already ship hybrid ML-KEM in IKEv2 using RFC 9370. This lesson covers how IKE_INTERMEDIATE lets large ML-KEM messages be split safely, and why pure ML-KEM-1024 hits MTU limits. It also covers PPKs, rekeying, WireGuard with Rosenpass, and OpenVPN.',
  learnSections: [
    { id: 'vpn-risk-first', label: 'What Is at Risk, and What to Change First' },
    { id: 'ikev2-handshake-overview', label: 'IKEv2 Handshake Overview' },
    { id: 'ikev2', label: 'ML-KEM in IKEv2' },
    { id: 'pure-ml-kem-ikev2', label: 'Pure ML-KEM in IKEv2: Known Limits' },
    { id: 'ikev2-ppk', label: 'Post-Quantum Pre-Shared Keys (PPK)' },
    { id: 'ikev2-rekey', label: 'Rekeying: The Exchange After the Handshake' },
    { id: 'ikev2-downgrade-prevention', label: 'Downgrade Prevention' },
    { id: 'ikev2-cnsa2', label: 'The CNSA 2.0 Profile for IPsec' },
    { id: 'ikev2-who-ships', label: 'Who Ships Hybrid IKEv2 Today' },
    { id: 'vpn-rollout', label: 'Roll It Out and Check That It Works' },
    { id: 'wireguard', label: 'WireGuard & PQC' },
    { id: 'openvpn', label: 'OpenVPN & PQC' },
    { id: 'protocol-size-impact', label: 'Protocol Size Impact' },
    { id: 'authentication-missing-half', label: 'Authentication: The Missing Half' },
  ],
  workshopSteps: [
    { id: 'ikev2-handshake', label: 'IKEv2 Handshake' },
    { id: 'protocol-comparison', label: 'Protocol Comparison' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'ikev2-handshake',
    text: 'Choose a key exchange mode — Classical, Hybrid or Pure PQC — and an ML-KEM size, then press Run IKEv2 exchange: a real IKEv2 exchange runs between initiator and responder, phase by phase in the diagram.',
  },
  tabs: withQaTab(),
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.VpnPqcModule })),
}

export default manifest
