// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Trash2, ClipboardCheck, Archive } from 'lucide-react'
import { VerificationClosureIntroduction } from './components/VerificationClosureIntroduction'
import { VerificationVisibilityLadder } from './components/VerificationVisibilityLadder'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { VerificationClosureExercises } from './components/VerificationClosureExercises'
import { DecommissionChecklist } from './workshop/DecommissionChecklist'
import { CoveragePlanner } from './workshop/CoveragePlanner'
import { ClosureHandoverRegister } from './workshop/ClosureHandoverRegister'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'decommission-checklist',
    title: 'Step 1: Decommission Checklist',
    description: 'Retire one classical asset: deprecate → remove → verify removed → log.',
    icon: Trash2,
    frame: {
      shows:
        'Each classical asset in the sample inventory moving through deprecate, remove, verify removed and log, with removal held until its sample dependents are marked migrated.',
      limits:
        'The inventory and the observation records are fictional, and nothing is scanned or changed. An absent reading means the sample record says the copy is gone, not that a real system has been retired.',
      withYourTools:
        'For one endpoint that should accept only hybrid key exchange, run openssl s_client -connect host:443 -groups X25519MLKEM768 </dev/null (OpenSSL 3.5 or later) and confirm the output names X25519MLKEM768 as the negotiated group. Connecting is not enough, because a TLS 1.2 server also connects, without any hybrid. Then run it with -tls1_3 -groups X25519:secp256r1:secp384r1, and again with -tls1_2 (the hybrid groups need TLS 1.3), and confirm the server refuses both. Add any other classical group your server supports, check that each failure is a refusal and not a network error, and log the results with the date. This checks key exchange only, not the certificate’s signature key.',
    },
  },
  {
    id: 'coverage-planner',
    title: 'Step 2: Verification Coverage Planner',
    description: 'Decide which systems to verify and what proof each tier needs.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'Full Tier-1 verification plus how many checks a sampling plan spreads across waves for Tier-2 and Tier-3, and how a failed sample expands its wave to full lower-tier coverage.',
      limits:
        'The plan is arithmetic over the counts you enter, assuming even wave distribution, one shared sample rate for Tier-2 and Tier-3 and at most one failed wave, with each wave sample rounded up to a whole system. It does not choose a sampling policy, and a planned check is not evidence that a system is gone.',
      withYourTools:
        'Count the systems in each tier of your own inventory, enter the counts, and see how many checks your wave plan schedules and how many a failed sample would add.',
    },
  },
  {
    id: 'closure-handover-register',
    title: 'Step 3: Closure & Handover Register',
    description:
      'Prepare and save a fictional capability-handover record; sample entries do not establish actual closure.',
    icon: Archive,
    frame: {
      shows:
        'A closure and handover checklist with an owner and date for each standing capability, a separate list of closure acknowledgments, and the Markdown record it produces.',
      limits:
        'Completion checks only that each entry is present, and it does not verify transfer or acceptance. Save only keeps the draft locally, and the owners and dates are fictional samples.',
      withYourTools:
        'For one standing capability, take the acceptance from the receiving owner as a ticket or signed acknowledgement in your change system, and record the handover only once that acceptance exists.',
    },
  },
]

export const VerificationClosureModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Decommissioning & Program Closure"
    description="Retire classical cryptography on a defensible schedule, prove the migration happened from observed behavior, and hand the program to business-as-usual."
    learn={(api) => <VerificationClosureIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<VerificationVisibilityLadder />} />}
    exercises={(api) => <VerificationClosureExercises onNavigateToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <DecommissionChecklist key={`decommission-${configKey}`} />
        case 1:
          return <CoveragePlanner key={`coverage-${configKey}`} />
        case 2:
          return <ClosureHandoverRegister key={`closure-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
