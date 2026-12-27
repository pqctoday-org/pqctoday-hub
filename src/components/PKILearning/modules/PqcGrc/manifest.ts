// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'pqc-grc',
  whyThisMatters:
    'A Key Risk Indicator that never reaches the board is just a spreadsheet — cascading KRIs from operational to governance level is what turns a SOC finding into an organizational decision.',
  learnSections: [
    { id: 'cascade', label: 'Why Quantum Risk Breaks the ERM Playbook' },
    { id: 'appetite', label: 'Risk Appetite & Tolerance' },
    { id: 'handoff', label: 'The GRC-SOC Handoff' },
    { id: 'assurance', label: 'Audit, Assurance & Insurance' },
    { id: 'resources', label: 'Resources & Workshop', optional: true },
  ],
  workshopSteps: [
    { id: 'kri-cascade', label: 'KRI Cascade' },
    { id: 'exception-triage', label: 'Exception Register' },
  ],
  startHere: {
    step: 'kri-cascade',
    text: 'Assign each Key Risk Indicator to the board, CISO or operational level in the KRI Cascade and set its status against the framework thresholds.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.PqcGrcModule })),
  tabs: withQaTab(),
}

export default manifest
