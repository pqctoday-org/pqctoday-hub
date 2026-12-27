// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'verification-closure',
  whyThisMatters:
    "A migration isn't done when the ticket closes — it's done when the system's observed behavior proves it, and closing the program without that evidence just defers the risk instead of retiring it.",
  learnSections: [
    { id: 'decommission', label: 'Retire classical crypto safely' },
    { id: 'verify-evidence', label: 'Prove it from observed behavior' },
    { id: 'verify-coverage', label: 'Coverage at estate scale' },
    { id: 'closure-handover', label: 'Close into business-as-usual' },
  ],
  workshopSteps: [
    { id: 'decommission-checklist', label: 'Decommission Checklist' },
    { id: 'coverage-planner', label: 'Verification Coverage Planner' },
    { id: 'closure-handover-register', label: 'Closure & Handover Register' },
  ],
  startHere: {
    step: 'decommission-checklist',
    text: 'Explore one fictional asset in the Decommission Checklist: deprecate, mark removed, review the worksheet status and log. Then identify the independent observations needed to establish actual retirement with production tools.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.VerificationClosureModule })),
  tabs: withQaTab(),
}

export default manifest
