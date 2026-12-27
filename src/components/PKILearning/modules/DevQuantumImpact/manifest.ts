// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'dev-quantum-impact',
  whyThisMatters:
    "Your code doesn't call 'RSA' — it calls a library, and libraries are what quietly change under you when the underlying algorithm gets swapped. Knowing what breaks (key sizes, signature sizes, TLS handshakes) is the difference between a migration and an outage.",
  learnSections: [
    { id: 'why-it-matters', label: 'For the Developer / Engineer' },
    { id: 'what-to-learn', label: 'Knowledge Domains' },
    { id: 'how-to-act', label: 'Workshop: 4 Steps' },
  ],
  workshopSteps: [
    { id: 'why-it-matters', label: 'Why It Matters' },
    { id: 'what-to-learn', label: 'What to Learn' },
    { id: 'how-to-act', label: 'How to Act' },
    { id: 'self-assessment', label: 'Skill Self-Assessment' },
  ],
  startHere: {
    step: 'self-assessment',
    text: 'Check the nine statements in the Skill Self-Assessment: the exposure band tells you whether to start with a crypto inventory, a hybrid TLS pilot or a dependency review.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.DevQuantumImpactModule })),
  tabs: withQaTab(),
}

export default manifest
