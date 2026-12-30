// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { useState } from 'react'
import type { FC } from 'react'
import { Map, MessageSquare, Target, BookOpen } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { TwoTrackProgramTimelineVisual } from './components/TwoTrackProgramTimelineVisual'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { RoadmapBuilder } from './components/RoadmapBuilder'
import { StakeholderCommsPlanner } from './components/StakeholderCommsPlanner'
import { KPITrackerTemplate } from './components/KPITrackerTemplate'
import { DeploymentPlaybook } from './components/DeploymentPlaybook'
import { MigrationProgramExercises } from './MigrationProgramExercises'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
export type { RoadmapOutput } from './types'
import type { RoadmapOutput } from './types'

const PARTS: WorkshopPart[] = [
  {
    id: 'roadmap-builder',
    frame: {
      shows:
        "A two-track migration roadmap, key exchange and signatures, drawn on a shared governance spine and set against government milestones taken from the Hub's timeline data, with an exportable plan.",
      limits:
        'The starting roadmap is a teaching default, not a plan for your estate, and the tracks share components and dependencies that the sample draws as separate. The milestone list mixes publications, advisory targets and binding deadlines, and picking one does not tell you which applies to you.',
      withYourTools:
        'Take one system from your own inventory, write down its owner, its next change window and the milestone whose issuer actually covers it, then place that system on the timeline.',
    },
    title: 'Step 1: Roadmap Builder',
    description: 'Build a PQC migration roadmap with milestones overlaid on regulatory deadlines.',
    icon: Map,
  },
  {
    id: 'stakeholder-comms',
    frame: {
      shows:
        'A stakeholder communication plan with a message for each audience (board, technical leadership, development teams and external partners), one decision ask and program-wide escalation triggers, pre-filled from your industry, country, saved frameworks and the Step 1 roadmap milestones.',
      limits:
        'The pre-filled wording is a template to edit, and a milestone is described as a planning target or advisory date unless its status says it binds. The form checks nothing about your organization, and the export is a document, not an approved plan.',
      withYourTools:
        'Send one section of the plan to the person named as sponsor and ask them to name the decision they are being asked to make and the date they need it.',
    },
    title: 'Step 2: Stakeholder Comms',
    description: 'Create a stakeholder communication plan for your PQC migration program.',
    icon: MessageSquare,
  },
  {
    id: 'kpi-tracker',
    frame: {
      shows:
        'A weighted scorecard of migration KPIs for the chosen persona, with some values filled from your Hub assessment and product choices and others typed by you, and a fictional sample baseline you can load or clear.',
      limits:
        'It is a planning worksheet: entered values and catalogue status are not verified migration progress, the target thresholds are starting points, not NIST or regulatory criteria, and the 70 percent coverage rule for showing a combined score is a Hub display rule. A score averages only the KPIs you scored.',
      withYourTools:
        'Pick one KPI, such as algorithms migrated, and compute it from your own CBOM or scan export as a numerator, a denominator and a date before you enter the percentage.',
    },
    title: 'Step 3: KPI Tracker',
    description: 'Design a migration program KPI tracker with live data integration.',
    icon: Target,
  },
  {
    id: 'deployment-playbook',
    frame: {
      shows:
        'A pre-migration, migration and post-migration checklist for rolling out post-quantum algorithms with a canary and rollback decision exercise, and a fictional retirement packet for a records-archiving service that you can inspect or copy.',
      limits:
        "The retirement entries are fictional planning examples and a consistent sample does not show that any deployed system was retired. The review-or-exit prompts and critical-item labels are the Hub's own teaching choices, not a sunset rule from NIST.",
      withYourTools:
        'Check that your server accepts the hybrid group before and after a change, for example openssl s_client -connect host:443 -groups X25519MLKEM768 on OpenSSL 3.5 or later, and read the negotiated group line. This tests the server only; read server logs to see what real clients negotiate.',
    },
    title: 'Step 4: Deployment Playbook',
    description:
      'Step-by-step execution checklist covering pre-migration, migration, and post-migration gates.',
    icon: BookOpen,
  },
]

export const MigrationProgramModule: FC = () => {
  const [roadmapOutput, setRoadmapOutput] = useState<RoadmapOutput | null>(null)

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      title="Migration Program Management"
      description="Plan, execute, and track enterprise-wide PQC migration programs with structured frameworks and stakeholder alignment."
      learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
      visual={
        <ModuleVisualTab moduleId={manifest.id} diagram={<TwoTrackProgramTimelineVisual />} />
      }
      exercises={(api) => <MigrationProgramExercises onNavigateToWorkshop={api.goToWorkshop} />}
      workshopParts={PARTS}
      onReset={() => setRoadmapOutput(null)}
      renderWorkshopStep={(index, configKey) => {
        switch (index) {
          case 0:
            return <RoadmapBuilder key={`roadmap-${configKey}`} onOutput={setRoadmapOutput} />
          case 1:
            return (
              <StakeholderCommsPlanner key={`comms-${configKey}`} roadmapOutput={roadmapOutput} />
            )
          case 2:
            return <KPITrackerTemplate key={`kpi-${configKey}`} roadmapOutput={roadmapOutput} />
          case 3:
            return (
              <DeploymentPlaybook key={`playbook-${configKey}`} roadmapOutput={roadmapOutput} />
            )
          default:
            return null
        }
      }}
    />
  )
}
