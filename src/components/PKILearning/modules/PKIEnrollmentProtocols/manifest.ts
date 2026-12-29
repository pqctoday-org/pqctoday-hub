// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'pki-enrollment-protocols',
  whyThisMatters:
    'EST and CMP are two of the protocols that organizations use to issue and renew certificates automatically. A post-quantum algorithm cannot be rolled out widely until an enrollment protocol can request certificates for it.',
  learnSections: [
    { id: 'enrollment-overview', label: 'Enrollment Overview' },
    { id: 'est-protocol', label: 'EST RFC 7030' },
    { id: 'cmp-protocol', label: 'CMP RFC 9810' },
    { id: 'pqc-enrollment', label: 'PQC Enrollment Standards' },
  ],
  workshopSteps: [
    { id: 'keygen', label: 'Generate End-Entity Key (ML-DSA / ML-KEM)' },
    { id: 'cmp-ir', label: 'CMP Initial Request' },
    { id: 'est-enroll', label: 'EST simpleenroll' },
    { id: 'cmp-kur', label: 'ML-KEM certificate key update' },
    { id: 'composite', label: 'Parallel certificate issuance' },
    { id: 'cert-viewer', label: 'Inspect Issued Certificate' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'keygen',
    text: 'Pick an ML-DSA or ML-KEM parameter set and press Generate keypair: OpenSSL in the browser produces the end-entity key that CMP (and, for ML-DSA, EST) enrollment uses next, with the PEM available to inspect.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.PKIEnrollmentProtocolsModule })),
  tabs: withQaTab(),
}

export default manifest
