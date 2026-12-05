// SPDX-License-Identifier: AGPL-3.0-only
import type { ModuleManifest } from '@/components/PKILearning/manifest/types'
import { LESSON_TEXT } from './data/lessonText'

const manifest: ModuleManifest = {
  id: 'pqc-101',
  whyThisMatters: LESSON_TEXT.manifest.whyThisMatters,
  learnSections: [
    { id: 'quantum-threat', label: 'Quantum Threat' },
    { id: 'building-blocks', label: 'The Building Blocks' },
    { id: 'algorithms', label: 'PQC Algorithms' },
    { id: 'why-now', label: 'Why the Pace Changed in 2026' },
    { id: 'timeline', label: 'Global Migration Timeline' },
    { id: 'readiness', label: 'Organizational Readiness' },
    { id: 'first-actions', label: 'Where to Start' },
    { id: 'next-steps', label: 'Your Next Steps' },
  ],
  workshopSteps: [
    { id: 'harvest-exposure', label: 'Is My Data Exposed?' },
    { id: 'which-locks-break', label: 'Which Locks Break?' },
    { id: 'replacement-in-action', label: 'See the Replacement Work' },
    { id: 'which-deadline', label: 'Which Deadline Applies to Me?' },
    { id: 'first-six-actions', label: 'The First Six Actions' },
  ],
  startHere: {
    step: 'harvest-exposure',
    text: LESSON_TEXT.manifest.startHere,
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.Module1 })),
}

export default manifest
