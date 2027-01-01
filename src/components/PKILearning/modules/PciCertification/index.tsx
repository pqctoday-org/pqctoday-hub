// SPDX-License-Identifier: AGPL-3.0-only
// OWNER: Scaffold
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { CertIntroduction } from '@/components/PKILearning/modules/CryptoProductCertification/components/CertIntroduction'
import { CertExercises } from '@/components/PKILearning/modules/CryptoProductCertification/components/CertExercises'
import { SECTION_COMPONENTS } from './components/sectionRegistry'
import { PciStackBoundaryVisual } from './components/PciCertificationVisuals'
import { STEP_COMPONENTS } from './workshop/stepRegistry'
import { ALL_EXERCISES } from './data/allExercises'
import rawManifest from './manifest'
import rawFundamentalsManifest from '@/components/PKILearning/modules/CryptoProductCertification/manifest'
import rawFips140Manifest from '@/components/PKILearning/modules/Fips1403Certification/manifest'
import { resolveManifest } from '@/components/PKILearning/manifest/resolve'

const manifest = resolveManifest(rawManifest)
const fundamentalsManifest = resolveManifest(rawFundamentalsManifest)
const fips140Manifest = resolveManifest(rawFips140Manifest)

/**
 * One part per manifest workshop step, SAME ORDER (workshopStepsDrift.test.ts).
 */
const PARTS: WorkshopPart[] = [
  {
    id: 'pci-evidence-review',
    title: 'Payment HSM evidence review',
    description:
      'Review a payment HSM’s evidence: PTS listing, Security Policy, FIPS certificate and KMO/PIN assessment scope.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'How a payment HSM’s evidence splits across documents: three real PCI PTS listings read field by field, then a fictional evidence packet where you judge each claim and name the document that settles it.',
      limits:
        'The listings are a snapshot captured on 24 September 2026 and can change, so the live listing is the one that counts. The packet and numbers such as FICT-0007 are fictional, and each payment brand decides who must validate and which evidence counts. Reading evidence here is practice, not an assessment.',
      withYourTools:
        'Open the PCI SSC listing for your own payment HSM and compare its approval number, version and expiry date with the model and firmware you run.',
    },
  },
]

const stepIndex = (stepId: string): number =>
  (manifest.workshopSteps ?? []).findIndex((s) => s.id === stepId)

export const PciCertificationModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<PciStackBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description={`PCI PTS HSM and the payment operating stack in depth: what a device approval proves, how to read it, and what adding post-quantum cryptography changes for a payment HSM. Start with ${fundamentalsManifest.title} for what every scheme shares; FIPS 140-3 is covered in ${fips140Manifest.title}.`}
    learn={(api) => (
      <CertIntroduction
        manifest={manifest}
        sections={SECTION_COMPONENTS}
        onNavigateToWorkshop={() => api.goToWorkshop()}
      />
    )}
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
