// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'hybrid-crypto',
  whyThisMatters:
    'Hybrid (classical + PQC) lets you deploy now without betting everything on algorithms still maturing in the field.',
  learnSections: [
    { id: 'why-hybrid', label: 'Why Hybrid Cryptography?' },
    { id: 'hybrid-risks', label: 'Hybrid or Pure PQC: The Risks' },
    { id: 'who-recommends', label: 'Who Recommends Hybrid, and Who Does Not' },
    { id: 'kem', label: 'Hybrid KEMs' },
    { id: 'kem-tls', label: 'Hybrid KEMs in TLS 1.3' },
    { id: 'kem-implementation', label: 'Implementation and Validation (SP 800-227, FIPS 140-3)' },
    { id: 'hpke', label: 'HPKE — Hybrid Public Key Encryption (RFC 9180)' },
    { id: 'composite', label: 'Hybrid Signatures' },
    { id: 'cert-formats', label: 'Certificate Format Approaches' },
    { id: 'crypto-apis', label: 'Hybrid in Crypto APIs and HSMs' },
    {
      id: 'protocol-design-principles',
      label: 'Principles for developing post-quantum cryptographic protocols',
    },
  ],
  workshopSteps: [
    { id: 'key-generation', label: 'Key Generation' },
    { id: 'encrypt-sign', label: 'Hybrid KEM' },
    { id: 'hpke', label: 'HPKE' },
    { id: 'hybrid-signatures', label: 'Hybrid Signatures' },
    { id: 'ca-setup', label: 'CA Setup' },
    { id: 'hybrid-formats', label: 'Hybrid Formats' },
    { id: 'inspect-compare', label: 'Inspect & Compare' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'key-generation',
    text: 'Choose KEM or Signatures and press Generate All Keys: classical, post-quantum and hybrid key pairs are generated side by side, with a table of key, ciphertext or signature sizes and gen time.',
  },
  tabs: withQaTab(),
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.HybridCryptoModule })),
}

export default manifest
