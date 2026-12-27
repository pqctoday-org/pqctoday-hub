// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'code-signing',
  whyThisMatters:
    "A forged signature on a software update is a supply-chain compromise at scale — code signing is one of the few PQC migrations where the attacker doesn't need to break today's crypto, just tomorrow's.",
  learnSections: [
    { id: 'why-code-signing-matters', label: 'Why Code Signing Matters' },
    { id: 'supply-chain-risk', label: 'Supply Chain Risk & the Quantum Amplifier' },
    { id: 'classical', label: 'Classical vs PQC Code Signing' },
    { id: 'code-signing-certificate-chains', label: 'Code Signing Certificate Chains' },
    { id: 'packages', label: 'Package Manager Signing' },
    { id: 'sigstore', label: 'Sigstore & Keyless Signing' },
    { id: 'secure-boot', label: 'Secure Boot & Firmware Signing' },
  ],
  workshopSteps: [
    { id: 'binary-signing', label: 'Binary Signing' },
    { id: 'cert-chain', label: 'Certificate Chain' },
    { id: 'package-signing', label: 'Package Signing' },
    { id: 'sigstore-flow', label: 'Sigstore Flow' },
    { id: 'secure-boot', label: 'Secure Boot Chain' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'binary-signing',
    text: 'Pick ML-DSA-44, 65 or 87 in Binary Signing. Explore placeholder outputs in the walkthrough, or turn on Use the browser HSM, generate sample keys and choose Sign and check sample. The live check verifies a signature on your message; the separately displayed SHA-256 value is its fingerprint.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.CodeSigningModule })),
  tabs: withQaTab(),
}

export default manifest
