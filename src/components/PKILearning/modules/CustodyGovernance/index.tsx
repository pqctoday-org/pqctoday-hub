// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Scale } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'
import { CustodyGovernanceIntroduction } from './components/CustodyGovernanceIntroduction'
import { HardwarePolicyDecisionTreeVisual } from './components/CustodyGovernanceVisuals'
import {
  CustodyGovernanceExercises,
  type CustodyGovernanceWorkshopConfig,
} from './components/CustodyGovernanceExercises'
import { RegulationControlMapperWorkshop } from './workshop/RegulationControlMapperWorkshop'

const PARTS: WorkshopPart[] = [
  {
    id: 'regulation-control-mapper',
    title: 'W11: Regulation & Assurance Control Mapper',
    description:
      'Compare custody design presets side by side across jurisdictions with applicability gates, a separate US federal context band, and market-practice insurer and auditor columns.',
    icon: Scale,
    frame: {
      shows:
        'How one custody design is read against the regulatory, insurer and auditor expectations of each selected jurisdiction side by side, and which key-management controls the design does and does not map to.',
      limits:
        'It is a study aid, not legal advice or a compliance verdict: a control with no match reads "no mapped control found", never non-compliant, and a mapped control does not prove compliance or separation of authority. The presets and texts are a fixed set as of 2026-11-21, and the insurer and auditor columns are market practice, not mandates. Pair the map with questions Q1 to Q6 in Section 6 of the lesson.',
      withYourTools:
        "Take your own custody design, pick the jurisdiction that governs you, and check each mapped control against the regulator's published text and the scope boundaries of your auditor's assurance report.",
    },
  },
]

export const CustodyGovernanceModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<HardwarePolicyDecisionTreeVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="How a digital-asset custody design is evaluated, regulated, insured, and audited — six evaluation questions with authority checks, jurisdiction-scoped regulatory control maps, and assurance boundaries."
    learn={(api) => (
      <CustodyGovernanceIntroduction onNavigateToWorkshop={(step) => api.goToWorkshop(step)} />
    )}
    exercises={(api) => (
      <CustodyGovernanceExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const cfg = config as CustodyGovernanceWorkshopConfig | undefined
      switch (index) {
        case 0:
          return (
            <RegulationControlMapperWorkshop
              key={`w11-${configKey}`}
              initialPreset={cfg?.preset}
              initialJurisdictions={cfg?.jurisdictions}
            />
          )
        default:
          return null
      }
    }}
  />
)
