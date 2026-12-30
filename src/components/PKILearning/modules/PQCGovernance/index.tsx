// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { useCallback, useState, type FC } from 'react'
import { Users, FileText, BarChart3, GitBranch } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { GovernanceOperatingModelMap } from './components/GovernanceOperatingModelMap'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { RACIBuilder, type MatrixState } from './components/RACIBuilder'
import { PolicyTemplateGenerator } from './components/PolicyTemplateGenerator'
import { KPIDashboardBuilder } from './components/KPIDashboardBuilder'
import { EscalationFramework } from './components/EscalationFramework'
import { PQCGovernanceExercises } from './PQCGovernanceExercises'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
export type { RACIOutput, PolicyOutput } from './types'
import type { RACIOutput, PolicyOutput } from './types'

const PARTS: WorkshopPart[] = [
  {
    id: 'raci-builder',
    title: 'Step 1: RACI Matrix',
    description: 'Define roles and responsibilities for your PQC migration program.',
    icon: Users,
    frame: {
      shows:
        'A role-by-activity RACI grid for a PQC program, opened with sample Accountable and Responsible assignments, with a count of how many activities lack exactly one Accountable role.',
      limits:
        'The starting assignments are one illustrative arrangement, and the NIST framework paper prescribes no particular grid. Completing or exporting the matrix assigns no real authority or sign-off.',
      withYourTools:
        'Replace the sample roles with the real job titles from your org chart, then get each named Accountable owner to confirm the assignment in your governance charter or GRC system.',
    },
  },
  {
    id: 'policy-generator',
    title: 'Step 2: Policy Generator',
    description: 'Generate PQC policy templates customized to your organization.',
    icon: FileText,
    frame: {
      shows:
        'A draft cryptographic policy for one of four policy types, filled from your inputs and any assessment data, with sample KPI drift rules that link a threshold to a policy review.',
      limits:
        'It writes a template draft from your entries and checks no wording for legal or standards correctness. The drift rules are Hub samples, and no part of a NIST text prescribes them.',
      withYourTools:
        'Paste the exported draft into your policy repository as a pull request, have legal and the policy owner review it, and enforce the approved rules through your own policy-as-code tooling.',
    },
  },
  {
    id: 'kpi-dashboard',
    title: 'Step 3: KPI Dashboard',
    description: 'Design a governance KPI dashboard to track your PQC migration progress.',
    icon: BarChart3,
    frame: {
      shows:
        'A weighted governance score built from KPI values for a sample organization, with weights that change by persona and a total withheld until enough of the weight has a value.',
      limits:
        'The values are ones you or the sample baseline enter, not measurements, and the 70 percent coverage rule is a Hub display choice. A high score shows entered numbers, not verified readiness.',
      withYourTools:
        'Pull one KPI from a real system, such as the share of certificates in your inventory that are quantum-vulnerable, and replace the sample value with it, noting the date and owner.',
    },
  },
  {
    id: 'escalation-framework',
    title: 'Step 4: Escalation Framework',
    description:
      'Define escalation tiers and evaluate policy exception requests with a structured risk scoring tool.',
    icon: GitBranch,
    frame: {
      shows:
        'Four escalation tiers with trigger examples and resolution timelines, and a scored policy exception request that proposes a review route from your ratings, next to a checklist of compensating controls to attach.',
      limits:
        'The score and route follow fixed thresholds the lesson sets, and the tool grants no exception. Tier names, timelines and approvers are samples to replace with your own governance structure.',
      withYourTools:
        'Take one real exception request from your ticketing system, rate it on every criterion here, and compare the proposed tier with the tier your current process would assign.',
    },
  },
]

export const PQCGovernanceModule: FC = () => {
  const [raciDraft, setRaciDraft] = useState<{ output: RACIOutput; matrix: MatrixState } | null>(
    null
  )
  const saveRaciDraft = useCallback((output: RACIOutput, matrix: MatrixState) => {
    setRaciDraft({ output, matrix })
  }, [])
  const [policyOutput, setPolicyOutput] = useState<PolicyOutput | null>(null)

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      description="Establish governance frameworks, define roles, and create policies that guide your organization's PQC transition."
      learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
      visual={<ModuleVisualTab moduleId={manifest.id} diagram={<GovernanceOperatingModelMap />} />}
      exercises={(api) => <PQCGovernanceExercises onNavigateToWorkshop={api.goToWorkshop} />}
      workshopParts={PARTS}
      onReset={() => {
        setRaciDraft(null)
        setPolicyOutput(null)
      }}
      renderWorkshopStep={(index, configKey) => {
        switch (index) {
          case 0:
            return (
              <RACIBuilder
                key={`raci-${configKey}`}
                initialMatrix={raciDraft?.matrix}
                onOutput={saveRaciDraft}
              />
            )
          case 1:
            return (
              <PolicyTemplateGenerator
                key={`policy-${configKey}`}
                raciOutput={raciDraft?.output}
                onOutput={setPolicyOutput}
              />
            )
          case 2:
            return <KPIDashboardBuilder key={`kpi-${configKey}`} policyOutput={policyOutput} />
          case 3:
            return <EscalationFramework key={`escalation-${configKey}`} />
          default:
            return null
        }
      }}
    />
  )
}
