// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'telecom-pqc',
  whyThisMatters:
    'Adversaries can record encrypted telecom traffic today and decrypt sensitive data later with a quantum computer. To manage security risk during migration, operators, vendors, and roaming partners need to develop post-quantum cryptography (PQC) transition roadmaps together.',
  learnSections: [
    { id: 'not-alone', label: 'Why operators cannot migrate alone' },
    { id: 'who-publishes-what', label: 'Who publishes what' },
    { id: 'roaming', label: 'Roaming and interconnect' },
    { id: 'radio-links', label: 'Radio links to the core' },
    { id: 'core', label: 'Core network and operations' },
    { id: 'certificates-esim', label: 'Certificates and remote SIM' },
    { id: 'planning', label: 'Planning the migration' },
    { id: 'fixed-and-business', label: 'Cable and business services' },
  ],
  workshopSteps: [
    { id: 'roaming-partner-planner', label: 'Roaming Partner Planner' },
    { id: 'read-test-result', label: 'Read the Test Result' },
    { id: 'priority-board', label: 'Operator Priority Board' },
    { id: 'vendor-evidence-checklist', label: 'Vendor Evidence Checklist' },
  ],
  startHere: {
    step: 'roaming-partner-planner',
    text: 'Open the Roaming Partner Planner to see how partner readiness and roaming intermediaries shape your migration path.',
  },
  tabs: withQaTab(),
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.TelecomPqcModule })),
}

export default manifest
