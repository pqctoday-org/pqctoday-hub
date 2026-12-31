// SPDX-License-Identifier: AGPL-3.0-only
// OWNER: Scaffold
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { FileSearch, Scale } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { CertIntroduction } from '@/components/PKILearning/modules/CryptoProductCertification/components/CertIntroduction'
import { CertExercises } from '@/components/PKILearning/modules/CryptoProductCertification/components/CertExercises'
import { SECTION_COMPONENTS } from './components/sectionRegistry'
import { CcEuccRecognitionLadder } from './components/CcEuccRecognitionLadder'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { STEP_COMPONENTS } from './workshop/stepRegistry'
import { ALL_EXERCISES } from './data/allExercises'
import manifest from './manifest'

/**
 * One part per manifest workshop step, SAME ORDER (workshopStepsDrift.test.ts).
 * Path scope lives on the manifest; the shell hides off-path steps.
 */
const PARTS: WorkshopPart[] = [
  {
    id: 'cc-claim-decoder',
    title: 'Decode the certificate claim',
    description:
      'Decode a Common Criteria claim: the EAL, each named augmentation, and what the claim does and does not cover.',
    icon: FileSearch,
    frame: {
      shows:
        "Three real certificate records, two HSM listings that both read EAL4+ and one EUCC certificate, decoded into the full claim, the record's scope and the claims it does and does not support.",
      limits:
        'The three records are a fixed set checked on 24 September 2026 against the official certificate and report, with the CC:2022 baseline checked on 16 October 2026. Later maintenance, withdrawals or new certificates are not reflected, and this is practitioner orientation, not laboratory training.',
      withYourTools:
        'Open the certificate and certification report of a product you buy, write out its EAL with every augmentation component, and check its scope, scheme and Protection Profile against what your procurement text claims.',
    },
  },
  {
    id: 'eidas-trace',
    title: 'Regulation-to-certificate trace',
    description:
      'Distinguish eIDAS obligations from the selected EUCC evidence route and Protection Profile in each scenario.',
    icon: Scale,
    frame: {
      shows:
        'Two scenarios, remote qualified signing at an EU trust service provider and a signatory-held card, traced from the eIDAS regulation down to the certificate, separating legal obligations from the certification evidence.',
      limits:
        'The products are fictional, and both scenarios assume the manufacturer or buyer selected an EUCC route, which eIDAS does not make universal. The trace does not decide QSCD status or qualified trust-service status, and its references are dated 24 September 2026.',
      withYourTools:
        "Write the same layer trace for one of your own products: the regulation article, service or product, scheme and level, Protection Profile and certificate number, then check each against the issuing body's published certificate list.",
    },
  },
]

const stepIndex = (stepId: string): number =>
  (manifest.workshopSteps ?? []).findIndex((s) => s.id === stepId)

export const CcEuccCertificationModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Common Criteria, EUCC and eIDAS in depth, with distinct roles: CC supplies evaluation criteria; EUCC is an EU scheme using CC; eIDAS supplies separate legal requirements for applicable trust services and devices. Choose the CC, EUCC or eIDAS path below."
    learn={(api) => (
      <CertIntroduction
        manifest={manifest}
        sections={SECTION_COMPONENTS}
        onNavigateToWorkshop={() => api.goToWorkshop()}
      />
    )}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<CcEuccRecognitionLadder />} />}
    exercises={(api) => (
      <CertExercises
        exercises={ALL_EXERCISES}
        hasPaths={Boolean(manifest.learnPaths?.length)}
        onOpenStep={(stepId, config) => {
          const index = stepIndex(stepId)
          if (index >= 0) api.openWorkshopStep(index, config)
        }}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const id = PARTS.at(index)?.id
      const Step = id ? STEP_COMPONENTS.get(id) : undefined
      return Step ? <Step key={`${id}-${configKey}`} config={config} /> : null
    }}
  />
)
