// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { useState } from 'react'
import type { FC } from 'react'
import { BarChart3, Calculator, ShieldAlert, Presentation, TrendingDown } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { BusinessCaseRiskGate } from './components/BusinessCaseRiskGate'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { CostModelExplorer } from './components/CostModelExplorer'
import { ROICalculator } from './components/ROICalculator'
import { BreachScenarioSimulator } from './components/BreachScenarioSimulator'
import { BoardPitchBuilder } from './components/BoardPitchBuilder'
import { CostOfInactionAnalyzer } from './components/CostOfInactionAnalyzer'
import { PQCBusinessCaseExercises } from './PQCBusinessCaseExercises'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
import type { ROIOutput, BreachOutput, InactionOutput } from './types'

export type { ROIOutput, BreachOutput, InactionOutput }

const PARTS: WorkshopPart[] = [
  {
    id: 'cost-model-explorer',
    title: 'Step 1: Cost Model Explorer',
    description:
      'See how five costing models diverge on one scenario, next to a cost-of-inaction reference line, before you commit to any single number.',
    icon: BarChart3,
    frame: {
      shows:
        'The same migration scenario costed five ways, from a budget share to a Monte Carlo run, with the expected breach loss drawn as a separate reference line, so the spread between methods is visible.',
      limits:
        'Every method uses round teaching constants applied to your sliders, so the amounts are order-of-magnitude figures, not benchmarks. Agreement between methods would not prove the answer right, because they can share the same errors.',
      withYourTools:
        'Take your own program estimate, whichever method produced it, and check it against a second method that uses different inputs before it goes into a budget request.',
    },
  },
  {
    id: 'roi-calculator',
    title: 'Step 2: ROI Calculator',
    description: 'Calculate the return on investment for PQC migration across your infrastructure.',
    icon: Calculator,
    frame: {
      shows:
        'A return-on-investment, net present value and payback figure for a PQC migration, built from your system count, a per-system cost, an assumed breach baseline and a stated regulatory scenario.',
      limits:
        'The breach amplification and the regulatory penalty are scenario assumptions, with a fixed annual incident rate, not enforcement statistics. Operational gains, customer trust and any work without a budget line are not included in the figure.',
      withYourTools:
        "Replace the example system count with your own inventory total, then rerun the NPV in your finance team's discounted cash-flow model using your own discount rate.",
    },
  },
  {
    id: 'breach-simulator',
    title: 'Step 3: Breach Scenario Simulator',
    description: 'Compare breach costs today vs. quantum-enabled breaches of tomorrow.',
    icon: ShieldAlert,
    frame: {
      shows:
        'The expected annual loss for an industry sector today and under a CRQC scenario, weighted by survey probabilities that such a machine exists, with the latest safe start year for migration.',
      limits:
        'The loss comes from sector baseline averages and survey-derived probability bands interpolated by the model. They are neither predictions nor a model of one organization, and the sample starting values are not your own.',
      withYourTools:
        "Pick your sector, then use the severity multiplier to approximate the breach cost in your insurer's or risk team's latest report and watch the expected annual loss; change data sensitivity or migration duration to see the latest safe start year move.",
    },
  },
  {
    id: 'cost-of-inaction',
    title: 'Step 4: Cost of Inaction',
    description:
      'Compare start-now and delayed-migration scenarios over the same 10-year horizon, with assumptions and uncertainty visible.',
    icon: TrendingDown,
    frame: {
      shows:
        'A start-now and a delayed migration plan compared year by year over ten years, with data shelf life, migration duration, discounting and a residual exposure left from data already harvested.',
      limits:
        'The delay premium is a fixed scenario assumption, the data shelf life follows the data class, and the model stops the vulnerable data growing once migration begins. Dated mandate records are planning context, not a legal ruling.',
      withYourTools:
        "Ask data owners for the real retention period of your longest-lived records, add your migration duration, and compare that sum with the CRQC horizon shown here to see whether Mosca's inequality already fails.",
    },
  },
  {
    id: 'board-pitch',
    title: 'Step 5: Board Pitch Builder',
    description:
      'Assemble a board-ready executive brief for PQC investment approval, populated from the earlier steps.',
    icon: Presentation,
    frame: {
      shows:
        'A board brief assembled from the figures of the earlier steps, set out by the persona you chose, with each figure carried into the cost, urgency and budget sections.',
      limits:
        'It is a template, not an approved budget, and it only repeats the models you ran, so it adds no new evidence. Once you have opened the ROI Calculator, its modeled total fills the budget even if you saved nothing. A step with no result leaves a generic placeholder, and an example system count is flagged in the text.',
      withYourTools:
        'Replace each carried-over figure with a number your finance team has signed off, name the accountable owner for the request, and send the draft to them before any board paper is issued.',
    },
  },
]

export const PQCBusinessCaseModule: FC = () => {
  const [roiOutput, setROIOutput] = useState<ROIOutput | null>(null)
  const [breachOutput, setBreachOutput] = useState<BreachOutput | null>(null)
  const [inactionOutput, setInactionOutput] = useState<InactionOutput | null>(null)

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      title="Building the PQC Business Case"
      description="Quantify costs, model ROI, and build compelling investment cases for post-quantum cryptography migration."
      learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
      visual={<ModuleVisualTab moduleId={manifest.id} diagram={<BusinessCaseRiskGate />} />}
      exercises={(api) => <PQCBusinessCaseExercises onNavigateToWorkshop={api.goToWorkshop} />}
      workshopParts={PARTS}
      onReset={() => {
        setROIOutput(null)
        setBreachOutput(null)
        setInactionOutput(null)
      }}
      renderWorkshopStep={(index, configKey) => {
        switch (index) {
          case 0:
            return <CostModelExplorer key={`explorer-${configKey}`} />
          case 1:
            return <ROICalculator key={`roi-${configKey}`} onOutput={setROIOutput} />
          case 2:
            return (
              <BreachScenarioSimulator key={`breach-${configKey}`} onOutput={setBreachOutput} />
            )
          case 3:
            return (
              <CostOfInactionAnalyzer
                key={`inaction-${configKey}`}
                breachOutput={breachOutput}
                onOutput={setInactionOutput}
              />
            )
          case 4:
            return (
              <BoardPitchBuilder
                key={`board-${configKey}`}
                roiOutput={roiOutput}
                breachOutput={breachOutput}
                inactionOutput={inactionOutput}
              />
            )
          default:
            return null
        }
      }}
    />
  )
}
