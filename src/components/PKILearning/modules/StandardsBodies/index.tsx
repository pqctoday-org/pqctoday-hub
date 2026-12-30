// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './sectionQuestions'
import { useState, type FC } from 'react'
import { Puzzle, Search, Link, Grid3x3, Lightbulb } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { BodyClassifier } from './components/BodyClassifier'
import { OrganizationExplorer } from './components/OrganizationExplorer'
import { StandardsCertChain } from './components/StandardsCertChain'
import { CoverageGrid } from './components/CoverageGrid'
import { ScenarioChallenge } from './components/ScenarioChallenge'
import type { ClassifyResult } from './components/BodyClassifier'
import type { ChainAnswers } from './components/StandardsCertChain'
import type { GridSelection } from './components/CoverageGrid'
import type { ScenarioAnswer } from './components/ScenarioChallenge'
import { StandardsBodiesExercises } from './StandardsBodiesExercises'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { LegalForceDecisionVisual } from './components/LegalForceDecisionVisual'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'body-classifier',
    title: 'Step 1: Body Classifier',
    description:
      'Classify 12 bodies, frameworks and rules by type, scope, and authority. Get color-coded feedback for each.',
    icon: Puzzle,
    frame: {
      shows:
        'Whether each of the 12 bodies in the sample is a standards body, a certification body, a compliance framework, a regulator, a government agency or a mutual recognition arrangement, and whether it is global or regional and governmental or not.',
      limits:
        'Feedback compares your choice with a stored answer for each card. It does not look up a body’s current status, and the membership counts in the hints carry the date they were read.',
      withYourTools:
        'Look up one body you deal with on its own website, note its type, scope and authority, and check whether the way you describe it matches what its site says.',
    },
  },
  {
    id: 'org-explorer',
    title: 'Step 2: Organization Explorer',
    description: 'Deep-dive into 12 bodies — founding, decision-making, and PQC outputs.',
    icon: Search,
    frame: {
      shows:
        'The founding, decision-making steps and PQC outputs of 12 standards and certification bodies, as the module’s entries state them.',
      limits:
        'Each entry is the module’s summary as of its read date. Membership and process details change, and the entries do not give a complete account of any body.',
      withYourTools:
        'Find one body’s published work program or PQC project list on its own site and check whether the output named in its entry is listed there.',
    },
  },
  {
    id: 'chain-builder',
    title: 'Step 3: Standards → Certification → Compliance Chain',
    description:
      'Place the three links of 4 real chains (algorithm standard, certification program, compliance mandate) in their jobs, with feedback on each.',
    icon: Link,
    frame: {
      shows:
        'How a standard, a certification program and a compliance mandate fit together in four named chains, and which job each of the three links does in each chain.',
      limits:
        'The four chains are teaching examples, and each node’s description is the module’s own summary of its source. Placement is checked against the module’s stored roles, not against any authority’s list.',
      withYourTools:
        'Take one certificate your product holds and trace it: name the algorithm standard it tests against, the program that issued it, and the regulation that requires it.',
    },
  },
  {
    id: 'coverage-grid',
    title: 'Step 4: Regional Coverage Grid',
    description:
      'Interactive 5-region × 6-type matrix. Click any cell to see which bodies operate there.',
    icon: Grid3x3,
    frame: {
      shows:
        'Which kinds of body the module lists as operating in each of five regions, for each body type in the grid.',
      limits:
        'The grid is a hand-kept summary with no date on each cell. A cell with no body listed is not a finding that none operates there.',
      withYourTools:
        'For your own region, list the standards, certification and regulatory bodies whose outputs your product must meet, using your compliance team’s register, and compare that list with the grid cell.',
    },
  },
  {
    id: 'scenario-challenge',
    title: 'Step 5: Scenario Challenge',
    description:
      '5 scored workplace scenarios. Select the right body type, organization, and standard. Detailed explanations included.',
    icon: Lightbulb,
    frame: {
      shows:
        'Whether you can match five workplace situations to the right body type, organization and standard, scored against the module’s answers.',
      limits:
        'The scenarios are short and fictional, and the score counts matches with the module’s own key. It does not test judgment in a real procurement, audit or product decision.',
      withYourTools:
        'Take one real question from your team, such as a customer compliance request or a tender clause, write down the body type, organization and standard it names, and check each against its source.',
    },
  },
]

/**
 * Workshop step bodies with module-level lifted state, so a step restores its
 * prior answers when you navigate away and back (only one step renders at a
 * time). Keyed by configKey in the shell, so a Reset remounts this wrapper and
 * clears every slice — matching the golden master's `setConfigKey` + cleared
 * lifted state.
 */
const StandardsBodiesWorkshopSteps: FC<{ index: number }> = ({ index }) => {
  const [classifierResults, setClassifierResults] = useState<ClassifyResult[]>([])
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null)
  const [chainAnswers, setChainAnswers] = useState<ChainAnswers>({})
  const [gridSelection, setGridSelection] = useState<GridSelection | null>(null)
  const [scenarioAnswers, setScenarioAnswers] = useState<ScenarioAnswer[]>([])

  switch (index) {
    case 0:
      return <BodyClassifier results={classifierResults} onResultsChange={setClassifierResults} />
    case 1:
      return <OrganizationExplorer selectedOrgId={selectedOrgId} onOrgSelect={setSelectedOrgId} />
    case 2:
      return <StandardsCertChain answers={chainAnswers} onAnswersChange={setChainAnswers} />
    case 3:
      return <CoverageGrid selection={gridSelection} onSelect={setGridSelection} />
    case 4:
      return <ScenarioChallenge answers={scenarioAnswers} onAnswersChange={setScenarioAnswers} />
    default:
      return null
  }
}

export const StandardsBodiesModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Understand who creates PQC standards, who certifies products, and who mandates compliance — worldwide and by region."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<LegalForceDecisionVisual />} />}
    exercises={(api) => <StandardsBodiesExercises onNavigateToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => (
      <StandardsBodiesWorkshopSteps key={`steps-${configKey}`} index={index} />
    )}
  />
)
