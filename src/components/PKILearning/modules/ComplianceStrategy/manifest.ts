// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'compliance-strategy',
  whyThisMatters:
    "PQC deadlines (CNSA 2.0, EO 14412, the EU PQC roadmap) sit beside general cyber-resilience duties (NIS2, DORA) that reach the same systems — a strategy built from live framework data, not last year's summary, is the difference between meeting a deadline and discovering it too late.",
  learnSections: [
    { id: 'frameworks', label: 'The PQC Compliance Landscape' },
    { id: 'jurisdiction', label: 'Compliance-First vs Risk-First' },
    { id: 'audit', label: 'Country-Specific Deadlines' },
  ],
  workshopSteps: [
    { id: 'jurisdiction-mapper', label: 'Jurisdiction Mapper' },
    { id: 'audit-readiness', label: 'Audit Planning Topics' },
    { id: 'compliance-timeline', label: 'Compliance Timeline' },
    { id: 'regulatory-gap-assessment', label: 'Regulatory Gap Case' },
  ],
  startHere: {
    step: 'compliance-timeline',
    text: 'Overlay your migration milestones on the framework deadlines in the Compliance Timeline: the gap between dates you chose and dates you did not is the plan.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.ComplianceStrategyModule })),
  tabs: withQaTab(),
}

export default manifest
