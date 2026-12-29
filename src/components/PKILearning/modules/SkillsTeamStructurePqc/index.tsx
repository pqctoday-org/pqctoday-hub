// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Calculator, Award } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { TeamSizingCalculator } from './components/TeamSizingCalculator'
import { CryptoChampionBuilder } from './components/CryptoChampionBuilder'
import { SkillsTeamStructureExercises } from './SkillsTeamStructureExercises'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'team-sizing',
    title: 'Step 1: Team Sizing Calculator',
    description:
      'Convert your cryptographic estate size into a program FTE estimate: one delivery FTE per 500 instances, plus coordination roles this site adds on top.',
    icon: Calculator,
    frame: {
      shows:
        'The program FTE total for an estate of cryptographic instances: one delivery FTE per 500 instances in the first two years or per 1,000 in production, plus coordination roles that this site adds on top.',
      limits:
        'The framework ratios are planning references, not measured staffing requirements. The delivery and coordination split, fractional defaults and role weights are the Hub’s own teaching assumptions.',
      withYourTools:
        'Count one instance for each record in your cryptographic inventory, keeping one counting rule. Enter that number in the calculator and compare the FTE total with the staff your program actually has.',
    },
  },
  {
    id: 'crypto-champions',
    title: 'Step 2: Crypto Champion Roster',
    description:
      'Assign one crypto champion per platform team and track their four readiness commitments.',
    icon: Award,
    frame: {
      shows:
        'Which of the six platform areas have a named crypto champion, how many of the four readiness commitments each champion has ticked, and the lists of unstaffed platforms and incomplete readiness.',
      limits:
        'The six platform areas are fixed in the module’s data file. The page checks only that a name is entered and that the boxes are ticked; it cannot confirm that any training, briefing or sign-off took place.',
      withYourTools:
        'Practice with sample names for the six fixed platform areas, then decide which of the four commitments your own program would need a record for, such as an attendance list or a design-review sign-off, and keep your live roster in your own program-management system.',
    },
  },
]

export const SkillsTeamStructureModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Skills & Team Structure"
    description="Staff a post-quantum migration program: the core roles, an estate-driven sizing heuristic, build/borrow/buy sourcing, the four training levels, and the Crypto Champion Program."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => <SkillsTeamStructureExercises onNavigateToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <TeamSizingCalculator key={`team-sizing-${configKey}`} />
        case 1:
          return <CryptoChampionBuilder key={`crypto-champions-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
