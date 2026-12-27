// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'kms-pqc',
  whyThisMatters:
    "The KMS is where every other system's keys live — get PQC key management wrong at this layer and you've broken envelope encryption for everything downstream, not just one application.",
  learnSections: [
    { id: 'key-hierarchy', label: 'PQC Key Management Fundamentals' },
    { id: 'envelope', label: 'Envelope Encryption with ML-KEM' },
    { id: 'hybrid-wrap', label: 'Hybrid Key Wrapping' },
    { id: 'kms-provider-landscape', label: 'KMS Provider PQC Landscape' },
    { id: 'rotation', label: 'PQC Key Rotation Strategies' },
    { id: 'kmip', label: 'Enterprise Architecture Patterns' },
    { id: 'cloud-responsibility', label: 'Cloud Shared Responsibility & Key Ownership' },
    { id: 'key-escrow-recovery', label: 'Enterprise key escrow and key recovery' },
  ],
  workshopSteps: [
    { id: 'key-hierarchy', label: 'Key Hierarchy' },
    { id: 'envelope-encryption', label: 'Envelope Encryption' },
    { id: 'hybrid-wrapping', label: 'Hybrid Wrapping' },
    { id: 'rotation-planner', label: 'Rotation Planner' },
    { id: 'kmip-explorer', label: 'KMIP Protocol Explorer' },
    { id: 'aws-policy-lab', label: 'AWS Policy Lab' },
    { id: 'cloud-kms-exchange', label: 'Cloud KMS Key Exchange' },
  ],
  startHere: {
    step: 'envelope-encryption',
    text: 'Run the Envelope Encryption step: it wraps a data key with ML-KEM and with RSA-OAEP and lays the two stored envelopes side by side, with the size difference.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.KmsPqcModule })),
  tabs: withQaTab(),
}

export default manifest
