// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { ShieldCheck, Landmark, FileBadge } from 'lucide-react'
import { GovernmentDefenseIntroduction } from './components/GovernmentDefenseIntroduction'
import { GovernmentDefenseExercises } from './components/GovernmentDefenseExercises'
import { SuiteComparator } from './workshop/SuiteComparator'
import { MandateExplorer } from './workshop/MandateExplorer'
import { FpkiProfilePair } from './workshop/FpkiProfilePair'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { GovDefenseMandateTimelineVisual } from './components/GovernmentDefenseVisuals'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'suite-comparator',
    frame: {
      shows:
        'Five cryptographic purposes, from firmware signing to hashing, with the CNSA 1.0 option beside the CNSA 2.0 option, a count of purposes whose options were replaced against those that kept one, and a short rationale note for each choice.',
      limits:
        'It compares the option text of one authored table, taken from the 2022 NSA advisory and the October 2026 FAQ version 2.2, and is not an algorithm matcher or an eligibility check for a deployed system. A retained option does not mean your deployment needs no change.',
      withYourTools:
        'Run openssl list -kem-algorithms and openssl list -signature-algorithms on your OpenSSL 3.5 or later build, and check that ML-KEM-1024 and ML-DSA-87 appear, then repeat on the library your product ships.',
    },
    title: 'Step 1: CNSA 1.0 → 2.0 Comparator',
    description:
      'Compare the two suites line by line — every public-key purpose is replaced, the symmetric primitives are essentially untouched.',
    icon: ShieldCheck,
  },
  {
    id: 'mandate-explorer',
    frame: {
      shows:
        'For a National Security System, a federal civilian system or a nonfederal system handling CUI, which of seven instruments, from CNSSP 15 and the QCCPA to Executive Order 14412 and NIST SP 800-171 Rev. 3, apply, and which dated milestones, if any, apply to that system type.',
      limits:
        'The three system types and the instrument list are a fixed hand-written mapping, with dates quoted from the sources as the lesson last read them, and it does not classify your system for you. A directed or pending rulemaking, such as the proposed FAR rule, is shown as not yet binding.',
      withYourTools:
        'Write down, for each of your systems, whether it is a National Security System, and for contracts look for CUI clauses and the revision of NIST SP 800-171 that the contract names.',
    },
    title: 'Step 2: Federal Mandate Explorer',
    description:
      'Work out which instruments bind a system — National Security System, federal civilian, or a nonfederal system handling CUI — and whether it has a dated deadline at all.',
    icon: Landmark,
  },
  {
    id: 'fpki-profile-pair',
    frame: {
      shows:
        'Two Federal PKI Common Policy certificate profiles side by side, the published RSA, ECDSA and SHA profile and the 21 April 2026 draft that profiles ML-DSA and ML-KEM certificates for CITE testing, each linked to its library record.',
      limits:
        'It is two fixed cards with a status, an algorithm line and a note, and it does not parse or validate a certificate against either profile. The draft status is the one recorded on 21 April 2026 and may have moved since.',
      withYourTools:
        'Inspect a certificate from your own PKI with openssl x509 -in cert.pem -noout -text and compare its signature algorithm and key type with the profile you expect to follow.',
    },
    title: 'Step 3: Federal PKI Profile Pair',
    description:
      'The classical Common Policy certificate profile beside the draft ML-DSA/ML-KEM profile, and why a draft is not something to hold a supplier to.',
    icon: FileBadge,
  },
]

export const GovernmentDefensePQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="CNSA 2.0 and its dated mandates, National Security Systems and CSfC, Federal PKI and the draft post-quantum certificate profile, and the procurement rules that push all of it down the supply chain."
    learn={(api) => (
      <GovernmentDefenseIntroduction onNavigateToWorkshop={() => api.goToWorkshop(1)} />
    )}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<GovDefenseMandateTimelineVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <GovernmentDefenseExercises onNavigateToWorkshop={(step) => api.goToWorkshop(step ?? 0)} />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <SuiteComparator key={`suite-${configKey}`} />
        case 1:
          return <MandateExplorer key={`mandate-${configKey}`} />
        case 2:
          return <FpkiProfilePair key={`fpki-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
