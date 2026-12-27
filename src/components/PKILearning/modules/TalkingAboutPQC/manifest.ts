// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'talking-about-pqc',
  whyThisMatters:
    'Customers, buyers and journalists can now check a quantum claim against public records. A sentence that overstates a deadline or a certificate costs more trust than it ever wins.',
  learnSections: [
    { id: 'one-minute', label: 'The one-minute version' },
    { id: 'real-dates', label: 'Dates that are real — and whose they are' },
    { id: 'certificates', label: 'What a certificate proves' },
    { id: 'words', label: 'Words to check before you use them' },
    { id: 'customer-questions', label: 'Answering “are you quantum-safe?”' },
  ],
  workshopSteps: [
    { id: 'claim-checker', label: 'Claim Checker' },
    { id: 'question-practice', label: 'Customer Questions' },
  ],
  startHere: {
    step: 'claim-checker',
    text: 'Pick the most accurate version of each claim in the Claim Checker: six sentences you will hear in pitches and press releases, each with the reason one version holds up and the others do not.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.TalkingAboutPQCModule })),
  tabs: withQaTab(),
}

export default manifest
