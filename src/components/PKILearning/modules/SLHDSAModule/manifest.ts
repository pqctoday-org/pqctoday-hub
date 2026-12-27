// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'slh-dsa',
  whyThisMatters:
    "SLH-DSA trades signature size for security that rests only on hash-function properties (BSI TR-02102-1 section 5.3.4; FIPS 205 section 1.1), with no number-theoretic assumption to second-guess — which matters when the whole point of PQC is not trusting today's assumptions.",
  learnSections: [
    { id: 'overview', label: 'What is SLH-DSA?' },
    { id: 'internals', label: 'FIPS 205 §§5–8: The Three Building Blocks' },
    { id: 'parameters', label: 'FIPS 205 §11 — Parameter Sets' },
    { id: 'advanced', label: 'Pure SLH-DSA vs HashSLH-DSA (§10.2.1 vs §10.2.2)' },
  ],
  workshopSteps: [
    { id: 'keygen', label: 'Key Generation & Parameter Explorer' },
    { id: 'sign-verify', label: 'Sign & Verify (Pure + HashSLH-DSA)' },
    { id: 'context-deterministic', label: 'Context Strings & Deterministic Mode' },
    { id: 'comparison', label: 'LMS vs XMSS vs SLH-DSA Comparison' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'keygen',
    text: 'Turn on Live WASM mode, pick one of the 12 FIPS 205 parameter sets, then Generate Key Pair, Sign Message and Verify Signature: public key, signature and verdict come from a real in-browser HSM.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.SLHDSAModule })),
  tabs: withQaTab(),
}

export default manifest
