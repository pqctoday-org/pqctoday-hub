// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'standards-bodies',
  whyThisMatters:
    'PQC has no single global standard — NIST, ETSI, and regional bodies move at different speeds with different mandates, and knowing who requires what, where, is what keeps a global rollout from missing a jurisdiction.',
  learnSections: [
    { id: 'three-roles', label: 'Three Distinct Roles in the PQC Ecosystem' },
    { id: 'gov-vs-nongov', label: 'Governmental vs Non-Governmental' },
    { id: 'global-regional', label: 'Global Tier — Universal Authority' },
    { id: 'app-pages-guide', label: 'Reading the App: The Compliance Page' },
    { id: 'ietf-process', label: 'IETF Working Groups & the RFC Process' },
  ],
  workshopSteps: [
    { id: 'body-classifier', label: 'Body Classifier' },
    { id: 'org-explorer', label: 'Org Explorer' },
    { id: 'chain-builder', label: 'Chain Builder' },
    { id: 'coverage-grid', label: 'Coverage Grid' },
    { id: 'scenario-challenge', label: 'Scenario Challenge' },
  ],
  startHere: {
    step: 'chain-builder',
    text: 'Trace one of the four real scenarios from algorithm standard to certification program to compliance mandate: three bodies, three different jobs, one chain.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.StandardsBodiesModule })),
  tabs: withQaTab(),
}

export default manifest
