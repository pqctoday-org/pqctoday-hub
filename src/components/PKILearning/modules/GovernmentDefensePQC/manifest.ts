// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'government-defense-pqc',
  whyThisMatters:
    'In US government, post-quantum migration is already binding rather than advisory — CNSA 2.0 is required for new National Security System acquisitions from 1 January 2027, and vendors selling into that market inherit the deadline whether or not they have planned for it.',
  learnSections: [
    { id: 'cnsa-suite', label: 'The CNSA 2.0 Suite' },
    { id: 'cnsa-timeline', label: 'Mandates & Dated Milestones' },
    { id: 'nss-csfc', label: 'National Security Systems & CSfC' },
    { id: 'federal-pki', label: 'Federal PKI & the PQC Profile' },
    { id: 'procurement', label: 'Procurement & Supply Chain' },
    { id: 'comsec-policy', label: 'COMSEC Policies and Procedures' },
  ],
  workshopSteps: [
    { id: 'suite-comparator', label: 'CNSA 1.0 → 2.0 Comparator' },
    { id: 'mandate-explorer', label: 'Federal Mandate Explorer' },
    { id: 'fpki-profile-pair', label: 'Federal PKI Profile Pair' },
  ],
  startHere: {
    step: 'mandate-explorer',
    text: 'Pick a system class in the Federal Mandate Explorer — National Security System, federal civilian, or a nonfederal system handling CUI — and see which instruments bind it and whether any of them has a dated deadline.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.GovernmentDefensePQCModule })),
  tabs: withQaTab(),
}

export default manifest
