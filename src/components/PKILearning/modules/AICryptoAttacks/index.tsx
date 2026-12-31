// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Search, KeyRound, Activity, ListChecks, Shield } from 'lucide-react'
import { AICryptoAttacksIntroduction } from './components/AICryptoAttacksIntroduction'
import { AICryptoAttacksExercises } from './components/AICryptoAttacksExercises'
import { SecretHunt } from './workshop/SecretHunt'
import { KeyPolicyReview } from './workshop/KeyPolicyReview'
import { TraceLearning } from './workshop/TraceLearning'
import { ClaimSorter } from './workshop/ClaimSorter'
import { DefencePlanner } from './workshop/DefencePlanner'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { AICryptoAttackSurfaceDiagram } from './components/AICryptoAttackSurfaceDiagram'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'secret-hunt',
    title: 'Step 1: Secret Hunt (CI & Repo Hygiene)',
    description:
      'Inspect a Hub-made sample repository with EXAMPLE_FAKE_ placeholders, run pattern rules, see which leaks evade simple regexes, and apply defensive remediations.',
    icon: Search,
    frame: {
      shows:
        'Why simple pattern rules catch a token in a config file and a Bearer header in an application log but miss secrets in git history, a crash dump and a CI configuration, and which control closes each gap.',
      limits:
        'The repository is a small made-up sample with EXAMPLE_FAKE_ placeholders, and the "scan" is a fixed flag per file, not a run of a real secret scanner. Applying a control only marks it done in the page.',
      withYourTools:
        'Run your secret scanner over one repository with its full git history, and note which hits come only from old commits, logs or build output rather than the current files.',
    },
  },
  {
    id: 'key-policy-review',
    title: 'Step 2: KMS & HSM Key-Policy Review',
    description:
      'Audit PKCS #11 v3.2 templates and cloud Managed HSM policies for wrap-export and IAM-separation gaps without generating API call sequences or exporting keys.',
    icon: KeyRound,
    frame: {
      shows:
        'How to read PKCS #11 v3.2 key attributes and cloud Managed HSM policies for settings that let a compromised session export, wrap or change a key, using four sample templates.',
      limits:
        'It checks static policy attributes and IAM separation only. It makes no PKCS #11 calls, never exports a key, and treats AI-automated API search as hypothesized, unlike classical model checking such as Tookan.',
      withYourTools:
        "Dump the attributes of one production key with your HSM's PKCS #11 tool (for example pkcs11-tool --list-objects --login) and check sensitive, extractable and wrap-with-trusted against the template you expect.",
    },
  },
  {
    id: 'trace-learning',
    title: 'Step 3: Synthetic Trace Learning Lab',
    description:
      'Vary synthetic clock jitter, masking order, and trace count on in-page generated waves to see why physical access and attack-based evaluation matter.',
    icon: Activity,
    frame: {
      shows:
        'How clock jitter, masking order and trace count move a fixed-window template score and a shift-tolerant score on made-up waveforms, while real trace capture still needs physical or co-located access.',
      limits:
        'Every curve is generated in the page from synthetic Gaussian pulses and pseudorandom noise. There is no real device trace, no ChipWhisperer or STM32 setting and no trained model, so the percentages are illustrative only.',
      withYourTools:
        'Ask your device vendor or lab for its side-channel evaluation report, and check which masking order, trace counts and attack types it covers.',
    },
  },
  {
    id: 'claim-sorter',
    title: 'Step 4: Claim & Rubric Sorter',
    description:
      'Classify 17 statements about AI and cryptography into demonstrated, reported, or hypothesized and full, reduced, conceptual or synthesis scope, revealing the primary source and rubric.',
    icon: ListChecks,
    frame: {
      shows:
        'How to rate 17 statements about AI and cryptography by evidence maturity (demonstrated, reported, hypothesized) and by target scope (full, reduced, conceptual, synthesis), then check each against its primary source.',
      limits:
        "The expected answers follow this lesson's own rubric as of 5 December 2026. Newer papers can change a rating, and a correct answer here is not a judgment on the underlying research.",
      withYourTools:
        'Take one vendor or press claim about AI breaking cryptography, find the primary paper, and write down whether it attacks the full parameter set or a reduced variant.',
    },
  },
  {
    id: 'defence-planner',
    title: 'Step 5: Layered Defense Planner',
    description:
      'Select controls per layer for a wallet backend, cloud KMS app, or embedded firmware signer and inspect residual risk boundaries.',
    icon: Shield,
    frame: {
      shows:
        'How layered controls reduce the AI-era risks of three sample systems (a wallet signing backend, a cloud KMS service and an embedded firmware signer) and which residual risks each choice leaves.',
      limits:
        'The systems, the priority controls and the residual-risk text are a fixed teaching sample. The coverage count shows which priority controls you selected, not how well they work in your environment.',
      withYourTools:
        'List the controls you already run for one of your systems against the layers shown, and write down the residual risk you would accept for each gap.',
    },
  },
]

export const AICryptoAttacksModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Evidence-bounded assessment of AI threats across software secret leakage, cryptographic implementation flaws, side-channel trace learning, KMS/HSM policy, and mathematical cryptanalysis as of 2026-12-05."
    learn={(api) => <AICryptoAttacksIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<AICryptoAttackSurfaceDiagram />} />}
    exercises={(api) => (
      <AICryptoAttacksExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <SecretHunt key={`secret-hunt-${configKey}`} />
        case 1:
          return <KeyPolicyReview key={`key-policy-${configKey}`} />
        case 2:
          return <TraceLearning key={`trace-learning-${configKey}`} />
        case 3:
          return <ClaimSorter key={`claim-sorter-${configKey}`} />
        case 4:
          return <DefencePlanner key={`defense-planner-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
