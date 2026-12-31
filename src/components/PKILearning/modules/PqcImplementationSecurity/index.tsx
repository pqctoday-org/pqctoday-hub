// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Timer, ShieldAlert, Cpu, ClipboardCheck } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { ImplSecurityIntroduction } from './components/ImplSecurityIntroduction'
import { ImplSecurityDecisionTreeVisual } from './components/ImplSecurityVisuals'
import { ImplSecurityExercises } from './components/ImplSecurityExercises'
import { TimingLeakInspector } from './workshop/TimingLeakInspector'
import { FoRejectionLab } from './workshop/FoRejectionLab'
import { MaskingCostExplorer } from './workshop/MaskingCostExplorer'
import { TvlaEvidenceScope } from './workshop/TvlaEvidenceScope'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'timing-leak-lab',
    title: 'Step 1: Timing Leak Inspector',
    description:
      'Compare vulnerable vs. constant-time ML-KEM and ML-DSA snippets covering KyberSlash division timing, norm-check branches, early-exit memcmp, and cache indexing.',
    icon: Timer,
    frame: {
      shows:
        'Four code patterns in ML-KEM and ML-DSA that leak secrets through timing or cache access, each beside a constant-time fix, the reason it leaks and the tools that would catch it in a compiled binary.',
      limits:
        'The snippets are short teaching excerpts, not code from a real library, and nothing here is timed or measured. A clean result from one compiler and one processor does not carry over to another build.',
      withYourTools:
        'Disassemble the shipped binary of a library you use, for example with objdump -d, and search the secret-handling functions for division instructions, then run a statistical timing test on the same build.',
    },
  },
  {
    id: 'fo-rejection-audit',
    title: 'Step 2: FO Implicit Rejection Lab',
    description:
      'Step through valid vs. 1-bit tampered ML-KEM.Decaps traces to verify constant-time K̄ = J(z || c) selection and expose broken error-oracle anti-patterns.',
    icon: ShieldAlert,
    frame: {
      shows:
        'A five-stage trace of ML-KEM decapsulation for a valid ciphertext, a ciphertext with one flipped bit, and a broken version that exits early, showing which key and status each one returns.',
      limits:
        "This is a scripted walkthrough with fixed text and shortened example key values, not a run of a real ML-KEM implementation. It cannot show real timing, so the constant-time claims come from the lesson's description.",
      withYourTools:
        'With OpenSSL 3.5 or later, flip one bit of a saved ML-KEM ciphertext, decapsulate it with openssl pkeyutl -decap, and confirm the call still succeeds and returns a 32-byte secret that differs from the original.',
    },
  },
  {
    id: 'masking-budget',
    title: 'Step 3: Masking & Fault Cost Explorer',
    description:
      'Explore illustrative order-of-magnitude cycle, RAM, and randomness trade-offs across masking orders and fault countermeasures for ML-KEM, ML-DSA, NTT, and Keccak.',
    icon: Cpu,
    frame: {
      shows:
        'How the choice of masking order and fault countermeasure changes the relative cycle cost, memory and fresh randomness for ML-KEM-768, ML-DSA-65, the number theoretic transform and Keccak.',
      limits:
        'The multipliers and fault add-ons are example figures chosen for teaching, not taken from a study or a benchmark of any product. Real costs shift widely with hardware acceleration.',
      withYourTools:
        "Ask your hardware or library vendor for the masking order, the measured cycle and RAM cost, and the fault countermeasures of the exact part you use, then compare their numbers with this explorer's ranges.",
    },
  },
  {
    id: 'tvla-evidence-scope',
    title: 'Step 4: TVLA & Certification Evidence Scope',
    description:
      'Scope TVLA, FIPS 140-3 non-invasive mitigation, and EUCC AVA_VAN.3 to AVA_VAN.5 evidence using Yes/No/Unknown triage where unanswered items never mean low exposure.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'A checklist of six evidence areas for a fictional PQC module, from constant-time audit to TVLA scope, FIPS 140-3 non-invasive mitigation and EUCC vulnerability analysis, scored Yes, No or Unknown.',
      limits:
        'The six items and the verdict are a scoping aid for a made-up module, and no lab data is read or checked. Finishing every item does not certify anything, and Unknown never counts as low exposure.',
      withYourTools:
        "For a module you rely on, request the accredited lab's TVLA report and its certificate scope, then mark each checklist area Yes only where you hold a document that names the firmware and hardware revision.",
    },
  },
]

export const PqcImplementationSecurityModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Identify and mitigate timing, cache, power/EM, and fault-injection side channels across ML-KEM, ML-DSA, and SLH-DSA, and scope verifiable TVLA, FIPS 140-3, and EUCC evaluation evidence."
    learn={(api) => <ImplSecurityIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<ImplSecurityDecisionTreeVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <ImplSecurityExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <TimingLeakInspector key={`timing-${configKey}`} />
        case 1:
          return <FoRejectionLab key={`fo-${configKey}`} />
        case 2:
          return <MaskingCostExplorer key={`masking-${configKey}`} />
        case 3:
          return <TvlaEvidenceScope key={`tvla-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
