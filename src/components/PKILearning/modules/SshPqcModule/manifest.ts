// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'ssh-pqc',
  whyThisMatters:
    'OpenSSH 10.0 (April 2025) made hybrid mlkem768x25519-sha256 the default key exchange, and OpenSSH 10.6 (October 2026) enabled ssh-mldsa44-ed25519 signatures. This lesson explains what ships today, how sizes change, and why OpenSSH defaults differ from the December 2026 CNSA 2.0 draft.',
  learnSections: [
    { id: 'ssh', label: 'SSH Key Exchange with PQC' },
    { id: 'ssh-cnsa2', label: 'The CNSA 2.0 Profile for SSH' },
    { id: 'ssh-who-ships', label: 'Who Ships Post-Quantum SSH Today' },
    { id: 'ssh-fleet', label: 'Moving a Fleet of SSH Servers' },
    { id: 'ssh-detect', label: 'Finding Classical SSH Connections' },
    { id: 'ssh-size-impact', label: 'Message Size Impact' },
    { id: 'ssh-authentication', label: 'Authentication: The Missing Half' },
  ],
  workshopSteps: [
    { id: 'ssh-key-exchange', label: 'SSH Key Exchange' },
    { id: 'openssh-handshake', label: 'OpenSSH Handshake' },
    { id: 'ssh-protocol-comparison', label: 'Protocol Comparison' },
  ],
  startHere: {
    step: 'ssh-key-exchange',
    text: 'Pick a key exchange method and host key type, step through the eight handshake messages with Next, and compare the client share, reply, and total byte counts.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.SshPqcModule })),
  tabs: withQaTab(),
}

export default manifest
