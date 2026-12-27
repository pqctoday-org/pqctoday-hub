// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'crypto-mgmt-modernization',
  whyThisMatters:
    'Certificate outages and unmanaged keys create present-day costs. Compare a management program’s expected savings with its costs, including a case without quantum-related benefits; the return depends on scoped work and assumptions.',
  learnSections: [
    { id: 'why-now', label: 'Why Modernize Crypto Management Now' },
    { id: 'cpm-defined', label: 'CPM vs Crypto-Agility vs CryptoCOE' },
    { id: 'asset-classes', label: 'Four Asset Classes, One Inventory' },
    { id: 'five-pillars', label: 'The Five Pillars of CPM' },
    { id: 'dual-loop', label: 'The Dual-Loop Iterative Process' },
    { id: 'no-regret-roi', label: 'The No-Regret ROI' },
    { id: 'systems-engineering-practice', label: 'Systems engineering principles and practices' },
  ],
  workshopSteps: [
    { id: 'maturity-assessment', label: 'CPM Maturity Self-Assessment' },
    { id: 'inventory-lifecycle', label: 'Inventory Lifecycle Simulator' },
    { id: 'library-cbom-builder', label: 'Library & Hardware CBOM Builder' },
    { id: 'no-regret-roi', label: 'No-Regret ROI Builder' },
    { id: 'posture-kpi', label: 'Posture KPI Dashboard Designer' },
    { id: 'management-tools-audit', label: 'Management Tools Coverage Audit' },
    { id: 'risk-analysis-engine', label: 'Risk Analysis & Prioritization Engine' },
    { id: 'mitigate-migrate', label: 'Implement — Mitigate or Migrate' },
    { id: 'clm-vendor-evaluator', label: 'CLM Vendor Evaluator' },
  ],
  startHere: {
    step: 'library-cbom-builder',
    text: 'Load a sample SBOM into the Library & Hardware CBOM Builder: it becomes a crypto-focused CBOM with library end-of-life and FIPS 140-3 status, and feeds the risk engine in step 7.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.CryptoMgmtModernizationModule })),
  tabs: withQaTab(),
}

export default manifest
