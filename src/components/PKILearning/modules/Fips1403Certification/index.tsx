// SPDX-License-Identifier: AGPL-3.0-only
// OWNER: Scaffold
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Link } from 'react-router'
import { Layers, ScrollText } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { CertIntroduction } from '@/components/PKILearning/modules/CryptoProductCertification/components/CertIntroduction'
import { CertExercises } from '@/components/PKILearning/modules/CryptoProductCertification/components/CertExercises'
import { SECTION_COMPONENTS } from './components/sectionRegistry'
import { FipsAttackBoundaryMap } from './components/FipsAttackBoundaryMap'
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
    id: 'fips-level-planner',
    frame: {
      shows:
        'Boundary, target level, entropy architecture, evidence, CMVP route and procurement claim for adding ML-KEM and ML-DSA to the fictional Orrin N7 HSM across four deployments, scored for fit and not for height, followed by a check of whether a fictional software-module record covers a different deployment.',
      limits:
        'The product, the module record and the rubric are fixed teaching content, and the verdicts are planning classifications, not CMVP determinations. The basis is the CMVP Management Manual v2.8 (20 November 2026) and the FIPS 140-3 Implementation Guidance of 3 December 2026.',
      withYourTools:
        "For a module you plan to rely on, open its entry in the CMVP validated modules search, then compare the tested operational environments and the Security Policy's boundary description with your actual deployment.",
    },
    title: 'Level and boundary planner',
    description:
      'Plan the FIPS 140-3 security level and module boundary for the anchor HSM across four deployments, then check whether a module record covers a different one.',
    icon: Layers,
  },
  {
    id: 'fips-algorithm-records',
    frame: {
      shows:
        'Where the same cryptographic operation is listed, or not, on the CAVP algorithm validation and in the Approved Algorithms and function tables of the Security Policy, for two real modules, CMVP certificates #5497 and #5450, answered row by row as Listed or Not listed, plus one question on what an algorithm validation alone shows.',
      limits:
        "The expected answers are transcribed from the two modules' records as of 23 and 24 October 2026, so a later revision of any of those records can differ. The step does not rate either module, does not say whether any module meets a requirement, and says listed, never approved or offered.",
      withYourTools:
        'Open the CAVP validation page and the Security Policy for a module you use, and write down, for the operation you care about, whether each one lists it and with which parameter set.',
    },
    title: 'Read the algorithm records',
    description:
      'Read the records of two real modules for the same operation: the algorithm validation and the Security Policy tables, and what each one lists.',
    icon: ScrollText,
  },
]

const stepIndex = (stepId: string): number =>
  (manifest.workshopSteps ?? []).findIndex((s) => s.id === stepId)

export const Fips1403CertificationModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description={
      <>
        FIPS 140-3 and the CMVP in depth: what a certificate proves, how to read one, and what
        adding post-quantum cryptography changes for a validated module. Start with{' '}
        <Link className="text-primary underline" to="/learn/crypto-product-certification">
          Cryptographic Product Certification: Fundamentals
        </Link>{' '}
        for the fundamentals every scheme shares; PCI PTS HSM is covered in{' '}
        <Link className="text-primary underline" to="/learn/pci-certification">
          PCI Certification
        </Link>
        .
      </>
    }
    learn={(api) => (
      <CertIntroduction
        manifest={manifest}
        sections={SECTION_COMPONENTS}
        onNavigateToWorkshop={() => api.goToWorkshop()}
      />
    )}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<FipsAttackBoundaryMap />} />}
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
