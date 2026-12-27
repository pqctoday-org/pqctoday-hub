// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'pqc-candidates',
  whyThisMatters:
    "NIST's signature on-ramp is still open: knowing which candidates have been attacked, reparameterized or withdrawn tells you which ones to track, and which to avoid betting a migration on.",
  learnSections: [
    { id: 'rolling-process', label: 'Standardization is a rolling process' },
    { id: 'validation', label: 'How candidates are validated' },
    { id: 'families', label: 'Four math families on the table' },
    { id: 'worldwide', label: 'Worldwide parallel processes' },
    { id: 'whats-next', label: "What's coming next" },
  ],
  workshopSteps: [
    { id: 'lifecycle', label: 'Standardization Lifecycle' },
    { id: 'family-math', label: 'Family Math Explainer' },
    { id: 'comparator', label: 'Candidate Comparator' },
    { id: 'cryptanalysis', label: 'Cryptanalysis Timeline' },
    { id: 'future-rounds', label: 'Future Rounds Forecaster' },
    { id: 'worldwide-map', label: 'Worldwide Standardization Map' },
  ],
  startHere: {
    step: 'comparator',
    text: 'Sort and filter the third-round signature candidates by use case in the Candidate Comparator: compare public-key, signature, and combined sizes across MPCitH, multivariate, and isogeny families (with withdrawn HAWK excluded from recommendations).',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.PQCCandidatesModule })),
  tabs: withQaTab(),
}

export default manifest
