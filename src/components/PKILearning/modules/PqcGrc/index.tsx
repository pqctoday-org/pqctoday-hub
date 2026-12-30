// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { BarChart3, GitMerge } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { GrcSocHandoffMap } from './components/GrcSocHandoffMap'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { KriCascadeBuilder } from './components/KriCascadeBuilder'
import { ExceptionRegisterTriage } from './components/ExceptionRegisterTriage'
import { PqcGrcExercises } from './PqcGrcExercises'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'kri-cascade',
    title: 'Step 1: KRI Cascade',
    description:
      'Assign each Key Risk Indicator to the board, CISO, or operational level and set its status against the framework thresholds.',
    icon: BarChart3,
    frame: {
      shows:
        'How a fixed set of post-quantum migration Key Risk Indicators splits across the board, CISO and operational levels, and how one board indicator in breach is flagged for the board.',
      limits:
        'The indicators, thresholds and cadences are a sample framework, and the statuses are values you set by hand, not data from any system. The thresholds depend on your sector and regulators.',
      withYourTools:
        'Take your own risk register, give each migration indicator an owner and a reporting level, then check that every level has at least one indicator and that each has a written breach threshold.',
    },
  },
  {
    id: 'exception-triage',
    title: 'Step 2: Exception Register',
    description:
      'Triage deferral entries into the SOC suppression list, escalating any exception that is stale or lacks a remediation plan.',
    icon: GitMerge,
    frame: {
      shows:
        'How five fictional deferral entries sort into suppress or escalate under one rule, that an exception is suppressed only while it is at most 6 months old and has a remediation plan.',
      limits:
        'The five entries and the 6-month rule are sample material, and your choices produce an exported sample list, not a suppression list any monitoring system reads. Your own policy sets the real age limit.',
      withYourTools:
        'Export the exceptions in your own register, sort them by age and by whether a remediation plan exists, and ask the security operations team to confirm which ones their detection rules silence.',
    },
  },
]

export const PqcGrcModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Make the post-quantum migration governable, measurable, and auditable: the KRI cascade, risk appetite, regulatory horizon, and the GRC-SOC handoff."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<GrcSocHandoffMap />} />}
    exercises={(api) => <PqcGrcExercises onNavigateToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index) => {
      switch (index) {
        case 0:
          return <KriCascadeBuilder />
        case 1:
          return <ExceptionRegisterTriage />
        default:
          return null
      }
    }}
  />
)
