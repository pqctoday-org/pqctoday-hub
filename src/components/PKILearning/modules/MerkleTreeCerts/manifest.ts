// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'merkle-tree-certs',
  whyThisMatters:
    "Merkle Tree Certificates could replace X.509's per-certificate PQC signature overhead with one tree and many inclusion proofs — the trade-off against traditional PKI shapes which TLS ecosystem wins post-quantum.",
  // learnSections CORRECTED 2026-07-30. The previous ids (merkle, inclusion,
  // verification, comparison, ct-log) mirrored this module's workshopSteps
  // (build-tree, inclusion-proof, verify-proof, size-comparison, ct-log —
  // note ct-log appeared in both) and named nothing on the learn tab, so the
  // table of contents advertised workshop steps as reading sections. These
  // describe the page.
  learnSections: [
    { id: 'cert-bloat', label: 'The Certificate Bloat Problem' },
    { id: 'how-mtc-works', label: 'How Merkle Tree Certificates Work' },
    { id: 'mtc-architecture', label: 'MTC Architecture' },
    { id: 'cert-types', label: 'Certificate Types & Tradeoffs' },
    { id: 'adoption-tension', label: 'Who Pushes MTC, Who Carries the Cost' },
    { id: 'landmark-certs', label: 'Deep Dive: Landmark-relative Certificates' },
    { id: 'ietf-status', label: 'IETF Standardization Status' },
  ],
  workshopSteps: [
    { id: 'build-tree', label: 'Build Tree' },
    { id: 'inclusion-proof', label: 'Inclusion Proof' },
    { id: 'verify-proof', label: 'Verify Proof' },
    { id: 'size-comparison', label: 'Size Comparison' },
    // id kept as 'ct-log' so existing links to this step keep working
    { id: 'ct-log', label: 'Issuance Log Simulator' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'build-tree',
    text: 'Load the 8 sample certificates (or add your own subject names) and press Build Merkle Tree: SHA-256 hashes are computed level by level up to an unsigned root, and tapping or focusing any node reveals its full hash.',
  },
  tabs: withQaTab(),
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.MerkleTreeCertsModule })),
}

export default manifest
