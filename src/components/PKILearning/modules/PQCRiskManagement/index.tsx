// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { useState } from 'react'
import { Clock, ClipboardList, Grid3X3, GitCompareArrows } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
import { Introduction } from './components/Introduction'
import { QuantumUrgencyLadder } from './components/QuantumUrgencyLadder'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { CRQCScenarioPlanner } from './components/CRQCScenarioPlanner'
import { RiskRegisterBuilder } from './components/RiskRegisterBuilder'
import { RiskHeatmapGenerator } from './components/RiskHeatmapGenerator'
import { ComplianceGapAnalysis } from './components/ComplianceGapAnalysis'
import { PQCRiskManagementExercises } from './PQCRiskManagementExercises'

const PARTS: WorkshopPart[] = [
  {
    id: 'crqc-scenario-planner',
    title: 'Step 1: CRQC Scenario Planner',
    description:
      'Model when a cryptographically relevant quantum computer could arrive and what it would affect.',
    icon: Clock,
    frame: {
      shows:
        'How the algorithms in a fixed table and a set of dated policy and guidance milestones line up against a CRQC year you choose, plus a retention-versus-year table for harvest-now-decrypt-later overlap.',
      limits:
        'The CRQC year is your scenario assumption, seeded from the midpoint of an expert survey’s low and high averages and not a forecast, and the interval band is a worksheet heuristic on years remaining. Date overlap alone does not show exposure, and each policy date applies only to systems in its stated scope.',
      withYourTools:
        'Write down your own planning year, then list each system whose data must stay confidential past it and ask its owner how long that data is retained.',
    },
  },
  {
    id: 'risk-register-builder',
    title: 'Step 2: Risk Register Builder',
    description: 'Build a quantum risk register for your organization’s cryptographic assets.',
    icon: ClipboardList,
    frame: {
      shows:
        'A quantum risk register with sample entries, where each row ties an asset, an algorithm and a threat to likelihood and impact ratings from 1 to 5, a proposed mitigation, an owner role and a review date, scored from Low to Critical.',
      limits:
        'Starting ratings are adjustable teaching values, not event probabilities or measured risk, and the worksheet does not track treatment status. A row missing an owner role or a review date counts as a note, not a risk.',
      withYourTools:
        'Export the register and load it into your own risk tool, giving every row a named owner and a review date before it counts as a risk.',
    },
  },
  {
    id: 'risk-heatmap',
    title: 'Step 3: Risk Heatmap',
    description:
      'Assign draft risk treatments, compare baseline and projected sample scores, and set your PQC migration priority order.',
    icon: Grid3X3,
    frame: {
      shows:
        'Where each register entry sits on a 5 by 5 likelihood and impact grid, its baseline score beside a projected sample score from the draft treatment you pick, and a migration priority order you can reorder with reasons.',
      limits:
        'Choosing Mitigate, Accept, Transfer or Avoid only records a draft, and a projected score appears only when you enter both hypothetical ratings. Nothing here shows a control was put in place or that a risk fell.',
      withYourTools:
        'Take your top three entries to your risk committee as proposals, and for each agree the control owner and the evidence that would justify a lower rating in your production risk tool.',
    },
  },
  {
    id: 'compliance-gap-analysis',
    title: 'Step 4: Compliance Gap Analysis',
    description:
      'Compare two declared NSS algorithm requirements with matching, wrong and missing parameters; keep imported risk-entry applicability and reference timelines separate.',
    icon: GitCompareArrows,
    frame: {
      shows:
        'Two fictional US national security system cases where you vary algorithm, parameter set and composition to see a match, a mismatch or a missing input, plus a name-pattern pass over your register and reference years left unassessed.',
      limits:
        'The name pass is a substring match on the algorithm label, so a PQC-looking name is not compliance and an unclassified name is not safe. The two cases are not the full CNSA suite, and no reference year is decided to apply to your systems.',
      withYourTools:
        'For one system, write down the governing requirement with its version, the operation, the parameter set and whether it is hybrid, then compare that with the product’s own configuration.',
    },
  },
]

interface RiskEntry {
  id: string
  assetName: string
  currentAlgorithm: string
  threatVector: string
  likelihood: number
  impact: number
  mitigation: string
}

export const PQCRiskManagementModule: FC = () => {
  // riskEntries is shared cross-STEP state: Step 2 (RiskRegisterBuilder) builds
  // the register that Steps 3 and 4 consume. Held in the module FC so it
  // survives step changes; the original Reset cleared it, hence the onReset slot.
  const [riskEntries, setRiskEntries] = useState<RiskEntry[]>([])
  const [scenarioCrqcYear, setScenarioCrqcYear] = useState<number | null>(null)

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      description="Identify, quantify, and prioritize quantum computing risks to your organization’s cryptographic infrastructure."
      learn={(api) => <Introduction onNavigateToWorkshop={() => api.goToWorkshop()} />}
      visual={<ModuleVisualTab moduleId={manifest.id} diagram={<QuantumUrgencyLadder />} />}
      exercises={(api) => (
        <PQCRiskManagementExercises onNavigateToWorkshop={(step) => api.goToWorkshop(step)} />
      )}
      workshopParts={PARTS}
      onReset={() => {
        setRiskEntries([])
        setScenarioCrqcYear(null)
      }}
      renderWorkshopStep={(index, configKey) => {
        switch (index) {
          case 0:
            return (
              <CRQCScenarioPlanner
                key={`crqc-${configKey}`}
                onCrqcYearChange={setScenarioCrqcYear}
              />
            )
          case 1:
            return (
              <RiskRegisterBuilder
                key={`register-${configKey}`}
                riskEntries={riskEntries}
                onRiskEntriesChange={setRiskEntries}
                scenarioCrqcYear={scenarioCrqcYear}
              />
            )
          case 2:
            return <RiskHeatmapGenerator key={`heatmap-${configKey}`} riskEntries={riskEntries} />
          case 3:
            return (
              <ComplianceGapAnalysis
                key={`compliance-${configKey}`}
                riskEntries={riskEntries}
                scenarioCrqcYear={scenarioCrqcYear}
              />
            )
          default:
            return null
        }
      }}
    />
  )
}
