// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { useState } from 'react'
import { Globe, CheckSquare, CalendarRange, ShieldCheck } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
import { Introduction } from './components/Introduction'
import { MultiJurisdictionDeadlinesVisual } from './components/MultiJurisdictionDeadlinesVisual'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { JurisdictionMapper } from './components/JurisdictionMapper'
import { AuditReadinessChecklist } from './components/AuditReadinessChecklist'
import { ComplianceTimelineBuilder } from './components/ComplianceTimelineBuilder'
import { RegulatoryGapAssessment } from './components/RegulatoryGapAssessment'
import { ComplianceStrategyExercises } from './ComplianceStrategyExercises'

const PARTS: WorkshopPart[] = [
  {
    id: 'jurisdiction-mapper',
    title: 'Step 1: Jurisdiction Mapper',
    description: 'Map applicable PQC frameworks and deadlines across your operating jurisdictions.',
    icon: Globe,
    frame: {
      shows:
        'Which PQC frameworks and deadlines the Hub catalogue records for the jurisdictions you tick, where those frameworks conflict or overlap, and which catalogued products relate to each.',
      limits:
        'It lists what the catalogue records, with conflict notes written by hand, and does not decide which rules bind your organization. CNSA 2.0 applies only to national security systems, so that wording depends on the tick for the sample system, and catalogue dates change.',
      withYourTools:
        "For each jurisdiction you operate in, open each framework's official text, write down which obligations apply to your systems, and name an owner for each.",
    },
  },
  {
    id: 'audit-readiness',
    title: 'Step 2: Audit Planning Topics',
    description:
      'Select sample audit-planning topics to investigate with your own tools; selections do not establish audit readiness.',
    icon: CheckSquare,
    frame: {
      shows:
        'A Hub-authored template of audit-planning topics, such as cryptographic inventory and algorithm testing, that you tick to include, plus a practice check of whether a fictional module record covers a sample system.',
      limits:
        'A tick records that a topic is included, not that a control exists, a test passed or an audit is ready. References are related reading, and the CMVP, ACVP and ESV identifiers in the examples are fictional.',
      withYourTools:
        'Take the topics you selected and attach one real item from your own estate to each, such as a CMVP certificate number, an ACVP record or an inventory export.',
    },
  },
  {
    id: 'compliance-timeline',
    title: 'Step 3: Compliance Timeline',
    description:
      'Build a compliance timeline overlaying framework deadlines with your migration milestones.',
    icon: CalendarRange,
    frame: {
      shows:
        'Framework deadlines for your chosen jurisdictions set against fictional migration activities you add, with explicit links showing whether each planned year falls before or after a deadline year.',
      limits:
        'The comparison is by year only, against a sample scenario year (2026 by default) and fictional activities. It does not confirm exact legal deadlines, applicability, delivery or compliance.',
      withYourTools:
        'Replace the sample activities with milestones from your own migration plan, and check each framework deadline in its source text before relying on it.',
    },
  },
  {
    id: 'regulatory-gap-assessment',
    title: 'Step 4: Regulatory Gap Case',
    description:
      'Work through editable fictional case answers and dependencies; jurisdiction catalogue topics do not establish compliance.',
    icon: ShieldCheck,
    frame: {
      shows:
        'A fictional records-service case with four topics, cryptographic inventory, migration plan, module-validation record and policy, where editable answers give Met, Gap, Unknown or Not applicable and a planning order that follows a dependency.',
      limits:
        'Results come only from the fictional answers, since choosing a jurisdiction supplies none, and catalogue topics are suggestions to review rather than findings. Effort values are fictional assumptions, not a risk score.',
      withYourTools:
        'Answer the four topics for one real service from your own inventory, plan and validation records, and leave Unknown wherever you have no evidence.',
    },
  },
]

export const ComplianceStrategyModule: FC = () => {
  // Shared cross-STEP state: Step 1 (JurisdictionMapper) selects jurisdictions
  // and dismisses frameworks; Steps 3-4 consume them. Held in the module FC so
  // it survives step changes; the original Reset cleared both, hence onReset.
  const [selectedJurisdictions, setSelectedJurisdictions] = useState<string[]>([])
  const [dismissedFrameworks, setDismissedFrameworks] = useState<Set<string>>(new Set())

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      description="Navigate the complex landscape of PQC compliance requirements across jurisdictions and frameworks."
      learn={(api) => <Introduction onNavigateToWorkshop={() => api.goToWorkshop()} />}
      visual={
        <ModuleVisualTab moduleId={manifest.id} diagram={<MultiJurisdictionDeadlinesVisual />} />
      }
      exercises={(api) => (
        <ComplianceStrategyExercises onNavigateToWorkshop={(step) => api.goToWorkshop(step)} />
      )}
      workshopParts={PARTS}
      onReset={() => {
        setSelectedJurisdictions([])
        setDismissedFrameworks(new Set())
      }}
      renderWorkshopStep={(index, configKey) => {
        switch (index) {
          case 0:
            return (
              <JurisdictionMapper
                key={`jurisdiction-${configKey}`}
                selectedJurisdictions={selectedJurisdictions}
                onJurisdictionsChange={setSelectedJurisdictions}
                dismissedFrameworks={dismissedFrameworks}
                onDismissedFrameworksChange={setDismissedFrameworks}
              />
            )
          case 1:
            return (
              <AuditReadinessChecklist
                key={`audit-${configKey}`}
                selectedJurisdictions={selectedJurisdictions}
              />
            )
          case 2:
            return (
              <ComplianceTimelineBuilder
                key={`timeline-${configKey}`}
                selectedJurisdictions={selectedJurisdictions}
                dismissedFrameworkIds={dismissedFrameworks}
              />
            )
          case 3:
            return (
              <RegulatoryGapAssessment
                key={`gap-${configKey}`}
                selectedJurisdictions={selectedJurisdictions}
              />
            )
          default:
            return null
        }
      }}
    />
  )
}
