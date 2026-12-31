// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Clock, GitCompareArrows, KeyRound } from 'lucide-react'
import { TrustServicesIntroduction } from './components/TrustServicesIntroduction'
import { TrustServicesExercises } from './components/TrustServicesExercises'
import { TrustServicesLtvTimelineVisual } from './components/TrustServicesVisuals'
import { SignatureLongevityCalculator } from './workshop/SignatureLongevityCalculator'
import { SupersessionExplorer } from './workshop/SupersessionExplorer'
import { HybridSuitePicker } from './workshop/HybridSuitePicker'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'longevity-calculator',
    title: 'Step 1: Signature Longevity Calculator',
    description:
      'Set how long a signature must remain evaluable and see which degradation stages fall inside that window, then practice choosing a renewal year in a sample archive.',
    icon: Clock,
    frame: {
      shows:
        'For the retention period you set, which long-term validation stages fall inside the window of an assumed RSA-3072 or ECDSA P-256 signature, and whether the renewal year you choose meets the sample archive deadlines.',
      limits:
        'The algorithm, policy cutoff and stage windows are the module’s illustrative assumptions, not dates for your algorithm or certificates, and the archive dates belong to a fictional example. A retention period does not show that a signature stays valid, so the result is arithmetic over assumptions, not a policy determination.',
      withYourTools:
        'For an archived RFC 3161 timestamp response, run openssl ts -reply -in token.tsr -text (add -token_in for a bare timestamp token) to read its timestamp time and the hash algorithm in its message imprint, then compare that hash algorithm with the renewal deadline your archive policy sets.',
    },
  },
  {
    id: 'supersession-explorer',
    title: 'Step 2: Standards Supersession Explorer',
    description:
      'The same ETSI standard before and after it added post-quantum algorithms — crypto agility shown in the documents themselves.',
    icon: GitCompareArrows,
    frame: {
      shows:
        'The older and newer edition of each ETSI pair in the module data, with the summary the module gives for each edition.',
      limits:
        'The pairs cover two standard families and the editions the module chose, and the summaries are short, not full algorithm lists. The page does not show which edition a given product or trust service provider implements.',
      withYourTools:
        'Find the edition your trust service provider cites in its certificate policy or practice statement, and check its algorithm list against the current ETSI edition before you accept the provider claims.',
    },
  },
  {
    id: 'hybrid-suite-picker',
    title: 'Step 3: Hybrid Suite Picker',
    description:
      'The hybrid combinations ETSI recommends (TS 119 312 V2.2.1 Table 3.3), and why the PQC partner depends on the classical component and the use case.',
    icon: KeyRound,
    frame: {
      shows:
        'The hybrid signature pairs ETSI lists for each use case, filtered to the one you pick, and the rule that both signatures must verify before a result is accepted.',
      limits:
        'The pairs are the module transcription of that table, and the picker tests no signature or product. The rule governs acceptance; it does not say how a particular library combines the two signatures.',
      withYourTools:
        'Run openssl x509 -in signing-cert.pem -noout -text on one of your signing certificates, read its public key algorithm and size, and find the matching classical row in the table before you choose a PQC partner.',
    },
  },
]

export const TrustServicesPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<TrustServicesLtvTimelineVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="Qualified signatures, timestamping and proof of existence, long-term validation and re-timestamping, trust service provider conformity, and the ETSI cryptographic suites that gained post-quantum modes in June 2026."
    learn={(api) => <TrustServicesIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <TrustServicesExercises onNavigateToWorkshop={(step) => api.goToWorkshop(step ?? 0)} />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <SignatureLongevityCalculator key={`longevity-${configKey}`} />
        case 1:
          return <SupersessionExplorer key={`supersession-${configKey}`} />
        case 2:
          return <HybridSuitePicker key={`hybrid-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
