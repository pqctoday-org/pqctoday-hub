// SPDX-License-Identifier: AGPL-3.0-only
import type { ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'skills-team-structure',
  whyThisMatters:
    "A PQC migration plan without a staffing plan is a document, not a program — the FTE math and Crypto Champion network turn 'we should migrate' into 'here's who does it, by when'.",
  learnSections: [
    { id: 'challenge', label: 'Skills & Core Roles' },
    { id: 'sizing', label: 'Team Sizing & Build' },
    { id: 'training', label: 'Training & Champions' },
    { id: 'resources', label: 'Resources & Workshop', optional: true },
  ],
  workshopSteps: [
    { id: 'team-sizing', label: 'Team Sizing Calculator' },
    { id: 'crypto-champions', label: 'Crypto Champion Roster' },
  ],
  startHere: {
    step: 'team-sizing',
    text: 'Enter your estate size in the Team Sizing Calculator: it counts one delivery FTE per 500 instances, adds coordination roles (our assumption) and shows the total. Then assign a crypto champion to each platform team in step 2.',
  },
  // reduced 5-tab set (no Tools & Products) — this module is staffing/process
  // methodology (FTE sizing, Crypto Champion roster), not a product category;
  // the migrate catalog has no workforce/training category to ever populate it.
  tabs: [
    { value: 'learn', label: 'Learn' },
    { value: 'visual', label: 'Visual' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'exercises', label: 'Exercises' },
    { value: 'references', label: 'References' },
    { value: 'qa', label: 'Q&A' },
  ],
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.SkillsTeamStructureModule })),
}

export default manifest
