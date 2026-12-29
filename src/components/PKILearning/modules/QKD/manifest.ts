// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'qkd',
  whyThisMatters:
    "QKD offers information-theoretic security guarantees PQC algorithms can't — but it needs dedicated hardware and has real deployment limits, so you need to know what each one can and can't do.",
  learnSections: [
    { id: 'what-is-qkd', label: 'What is Quantum Key Distribution?' },
    { id: 'bb84', label: 'BB84 Protocol' },
    { id: 'state-of-the-art', label: 'State of the Art' },
    { id: 'satellite-qkd', label: 'Satellite QKD' },
    { id: 'limitations-nist-position', label: 'Limitations & Agency Positions' },
    { id: 'integration', label: 'QKD Protocol Integration' },
    { id: 'hsm-derivation', label: 'HSM QKD Key Derivation' },
    { id: 'deployment', label: 'QKD Global Deployments' },
  ],
  workshopSteps: [
    { id: 'bb84-simulator', label: 'BB84 Protocol' },
    { id: 'post-processing', label: 'Post-Processing' },
    { id: 'deployment-explorer', label: 'Global Deployments' },
    { id: 'protocol-integration', label: 'Protocol Integration' },
    { id: 'hsm-derivation', label: 'HSM Key Derivation' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'bb84-simulator',
    text: "Choose a qubit count, switch Eve on or off, and press Start Protocol: the qubit grid fills with Alice's, Bob's and Eve's bases, and the sifted key and QBER show whether the run is aborted. The error check uses only a few bits, so run it several times: Eve can slip through.",
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.QKDModule })),
  tabs: withQaTab(),
}

export default manifest
