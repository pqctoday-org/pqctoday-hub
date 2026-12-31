// SPDX-License-Identifier: AGPL-3.0-only
// OWNER: Scaffold
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { ArrowRightLeft, Frame, GitCompareArrows, Globe, ListChecks } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { CertIntroduction } from './components/CertIntroduction'
import { CertExercises } from './components/CertExercises'
import { STEP_COMPONENTS } from './workshop/stepRegistry'
import { SECTION_COMPONENTS } from './components/sectionRegistry'
import { SchemeRoutingDecisionVisual } from './components/SchemeRoutingDecisionVisual'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { ALL_EXERCISES } from './data/allExercises'
import manifest from './manifest'

/**
 * One part per manifest workshop step, SAME ORDER (workshopStepsDrift.test.ts).
 * Path scope and the optional flag live on the manifest; the shell hides
 * off-path steps and labels optional ones.
 */
const PARTS: WorkshopPart[] = [
  {
    id: 'scheme-selector',
    title: 'Which scheme answers the question?',
    description:
      'Match each claim to the scheme whose certificate can answer it: FIPS 140-3, Common Criteria, EUCC or PCI.',
    icon: ListChecks,
    frame: {
      shows:
        "Which of FIPS 140-3, Common Criteria, EUCC and PCI can answer a given customer's question about the fictional Orrin N7 network HSM, and which procurement claims each scheme's record can and cannot support.",
      limits:
        'The product, customers and claims are fictional, and the applicability labels are authored teaching answers, not advice on a real procurement. It never recommends a level, because a level is chosen for a defined boundary from the threat and the environment.',
      withYourTools:
        "Take one claim from a real tender, find the certificate it points to, and check on the scheme's own public list whether that certificate's scope covers the component the claim is about.",
    },
  },
  {
    id: 'boundary-drawer',
    title: 'Draw the certification boundary',
    description:
      'Decide what a certificate covers on the fictional Orrin N7 network HSM: client SDK, network service, appliance, firmware, crypto library and tenant partition.',
    icon: Frame,
    frame: {
      shows:
        'What changes when each Orrin N7 component is placed inside or outside a FIPS module boundary, a CC or EUCC target of evaluation or a PCI device, for the appliance or the cloud offering, and what the resulting record would and would not cover.',
      limits:
        'The Orrin N7 and its components are fictional, and the consequences are authored teaching rules. It is not a certification determination; a lab and the scheme authority settle a real boundary.',
      withYourTools:
        'Open the security policy or security target of a product you rely on, find its boundary description, and list the components you use that sit outside it.',
    },
  },
  {
    id: 'capstone',
    title: 'One product, four markets',
    description:
      'Plan one product for four markets: your path at full depth, the other three schemes at applicability level.',
    icon: Globe,
    frame: {
      shows:
        "A planning artifact set for the fictional Orrin N7 sold into four markets: boundaries, an applicability matrix, your chosen scheme's path at full depth, safe claims and a baseline versus PQC candidate release matrix.",
      limits:
        'The product and its versions are fictional, and the built-in checks are limited heuristics that do not grade every answer. It is practitioner orientation, not laboratory training, so compare your reasoning with the cited references.',
      withYourTools:
        'Export the artifact set and check each safe claim against the certificate and security policy of a real product you use.',
    },
  },
  {
    id: 'change-analyzer',
    title: 'PQC change analyzer',
    description: 'Analyze what adding PQC changes for the product in each scheme.',
    icon: GitCompareArrows,
    frame: {
      shows:
        'For eleven changes to the fictional Orrin N7, such as adding PQC, which kind of review each change is likely to need and which evidence each scheme would look at.',
      limits:
        'It classifies likely affected evidence for a fictional product and is not a certification determination: the lab proposes a route and the authority decides. The EUCC change rules do not carry over to other CC schemes.',
      withYourTools:
        'Before you change a certified product you ship, list each change and ask your lab or scheme authority which route each one would take.',
    },
  },
  {
    id: 'evidence-exchange',
    title: 'Evidence exchange demo',
    description: 'A synthetic teaching demo of electronic certification-evidence exchange.',
    icon: ArrowRightLeft,
    frame: {
      shows:
        'Who stands behind each piece of certification evidence for the fictional Orrin N7 (vendor assertion, automated result, lab attestation or authority decision), and what a mock endpoint bounces when an evidence package is incomplete or inconsistent.',
      limits:
        'The exchange format, endpoint and capability manifest are invented for this exercise and are not a NIST, CC, EUCC or PCI SSC format. The endpoint checks only completeness and consistency, not whether the evidence is enough.',
      withYourTools:
        'For one product you certify or buy, label each item in its evidence package as vendor claim, test output, lab attestation or authority decision.',
    },
  },
]

const stepIndex = (stepId: string): number =>
  (manifest.workshopSteps ?? []).findIndex((s) => s.id === stepId)

export const CryptoProductCertificationModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="What a FIPS 140-3, Common Criteria, EUCC or PCI certificate proves, how to read one, and how to add post-quantum cryptography to a certified product without losing certification."
    learn={(api) => (
      <CertIntroduction
        manifest={manifest}
        sections={SECTION_COMPONENTS}
        onNavigateToWorkshop={() => api.goToWorkshop()}
      />
    )}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<SchemeRoutingDecisionVisual />} />}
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
