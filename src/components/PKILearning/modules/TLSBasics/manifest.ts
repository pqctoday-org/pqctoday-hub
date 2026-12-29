// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'tls-basics',
  whyThisMatters:
    "TLS protects nearly all web traffic; the 1.3 handshake is the prerequisite for every hybrid-PQC rollout you'll plan.",
  // Standard six tabs in the standard order, then Q&A. The quantum downgrade scenario that used to
  // sit in a renamed Visual tab is the last Workshop step; `?tab=downgrade-attack` still
  // opens it (see MODULE_TAB_ALIASES).
  learnSections: [
    { id: 'before-you-start', label: 'Before You Start', optional: true },
    { id: 'what-is-tls-13', label: 'What is TLS 1.3?' },
    { id: 'handshake', label: 'The TLS 1.3 Handshake' },
    { id: 'ciphers', label: 'Cipher Suites Explained' },
    { id: 'key-exchange', label: 'Key Exchange: Classical, PQC, and Hybrid' },
    { id: 'key-schedule', label: 'Key Schedule (HKDF)' },
    { id: 'hello-retry-request', label: 'HelloRetryRequest (HRR)' },
    { id: 'pqc-tls', label: 'Post-Quantum Cryptography in TLS' },
    { id: 'certificates', label: 'Scaling PQC for HTTPS' },
    { id: 'encrypted-client-hello', label: 'Encrypted Client Hello (ECH)' },
  ],
  workshopSteps: [
    { id: 'simulate', label: 'TLS Handshake Simulation' },
    { id: 'config', label: 'Configure TLS Parameters' },
    { id: 'comparison', label: 'Cipher Suite Comparison' },
    { id: 'hsm-demo', label: 'Captured CertificateVerify Check' },
    { id: 'downgrade', label: 'Quantum Downgrade Attack' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'config',
    text: 'Set the client and server panels — identity certificates and key exchange groups — then press Start Full Interaction: the handshake runs and a summary plus the negotiated results appear below.',
  },
  tabs: withQaTab(),
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.TLSBasicsModule })),
}

export default manifest
