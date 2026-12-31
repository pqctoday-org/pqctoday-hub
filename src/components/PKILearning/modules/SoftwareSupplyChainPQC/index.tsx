// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Users, FileSearch, Scale } from 'lucide-react'
import { SoftwareSupplyChainIntroduction } from './components/SoftwareSupplyChainIntroduction'
import { SoftwareSupplyChainExercises } from './components/SoftwareSupplyChainExercises'
import { VerifierTransitionDecisionTree } from './components/SoftwareSupplyChainVisuals'
import { RolesAndThresholds } from './workshop/RolesAndThresholds'
import { ProvenanceChainCheck } from './workshop/ProvenanceChainCheck'
import { TransitionPlanner } from './workshop/TransitionPlanner'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'roles-and-thresholds',
    title: 'Step 1: Roles and Thresholds',
    description:
      'Set the number of keys and the threshold for each update role (TUF) or choose which Uptane repository an attacker controls, and see which roles the attacker can sign for, with the specification sentence behind each line.',
    icon: Users,
    frame: {
      shows:
        'Whether the key counts and thresholds you set, or the Uptane repository an attacker holds, leave the attacker inside or outside the assumption the standard makes.',
      limits:
        'The only computation is counting keys against a threshold. It does not model key theft, expiry or delegation, does not model a compromised ECU, and does not predict what an attacker would achieve beyond the sentences shown.',
      withYourTools:
        'Open the root.json of a TUF repository you run, count the keyids listed for each role and read its threshold, then compare those numbers with the ones you set here.',
    },
  },
  {
    id: 'provenance-chain-check',
    title: 'Step 2: Provenance Chain Check',
    description:
      "Trace one artifact from build to verification: pick the signature algorithm, see which documents specify it in each ecosystem's encoding, and mark the verification checks the SLSA page lists.",
    icon: FileSearch,
    frame: {
      shows:
        "Which cited documents say something about the signature algorithm you pick in each ecosystem's encoding, and which of the five SLSA verification checks you mark as performed.",
      limits:
        'A missing sentence means this lesson has nothing on that pair, not that none exists. The step rates no algorithm and does not say which one to use.',
      withYourTools:
        'Run the SLSA verifier you use against one artifact you publish, and list which of the five checks it reports as performed.',
    },
  },
  {
    id: 'transition-planner',
    title: 'Step 3: Transition Planner',
    description:
      'Choose a verifier that can or cannot change, a transition option and an algorithm, and see the raw public key and signature sizes from the algorithm registry next to the source line for each option.',
    icon: Scale,
    frame: {
      shows:
        'The raw public-key and signature sizes of the current algorithm and a new one you choose, next to the sourced sentences for the verifier and transition option you pick.',
      limits:
        'The sizes are raw algorithm sizes only: certificates, envelopes, timestamps and log proofs are not counted, the composite profile’s encoding is not counted, and no total is given for an update. Whether and when to change an updatable verifier is a decision this step does not make.',
      withYourTools:
        'Sign a test file with the new algorithm in your signing tool, run wc -c on the signature file it writes, and add the certificate and envelope bytes you need before you size a verifier update.',
    },
  },
]

export const SoftwareSupplyChainPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<VerifierTransitionDecisionTree />} />}
    description="The signature links of a software supply chain read from their documents: a status map, the TUF and Uptane update frameworks, SLSA and in-toto provenance, and changing an algorithm after a verifier has shipped."
    learn={(api) => <SoftwareSupplyChainIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <SoftwareSupplyChainExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <RolesAndThresholds key={`roles-${configKey}`} />
        case 1:
          return <ProvenanceChainCheck key={`prov-${configKey}`} />
        case 2:
          return <TransitionPlanner key={`plan-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
