// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { useEffect, useMemo, type FC } from 'react'
import { Dice5, BarChart3, ShieldCheck, Workflow, Combine, Microscope } from 'lucide-react'
import { EntropyIntroduction } from './components/EntropyIntroduction'
import { Sp80090PipelineMap } from './components/Sp80090PipelineMap'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { EntropyExercises } from './components/EntropyExercises'
import { RandomGenerationDemo } from './workshop/RandomGenerationDemo'
import { EntropyTestingDemo } from './workshop/EntropyTestingDemo'
import { ESVWalkthroughDemo } from './workshop/ESVWalkthroughDemo'
import { DrbgArchitectureDemo } from './workshop/DrbgArchitectureDemo'
import { SourceCombiningDemo } from './workshop/SourceCombiningDemo'
import { EntropyEvidenceLab } from './workshop/evidenceLab/EntropyEvidenceLab'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { useActiveLearnPathId } from '@/components/PKILearning/common/useLearnPath'
import { isInLearnPath } from '@/components/PKILearning/manifest/learnPathScope'
import {
  ModuleWorkshopNextContext,
  type ModuleWorkshopNext,
} from '@/components/Playground/contexts/WorkshopNavigationContext'
import manifest from './manifest'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useModuleStore } from '@/store/useModuleStore'
import { defaultEntropyLearnPath } from './learnPath'

// Titles carry no "Step N:" prefix: the stepper numbers the steps on the learner's path, and a path
// that hides a step (general practitioner: no ESV; certification engineer: no Random Byte
// Generation) would otherwise show a chip "1" over a title that says "Step 2".
const PARTS: WorkshopPart[] = [
  {
    id: 'random-generation',
    frame: {
      shows:
        "Byte-for-byte output from the browser's Web Crypto generator, the OpenSSL WebAssembly build, Math.random() and a timestamp-seeded linear congruential generator, run through the same visual checks and SP 800-90B health tests, plus a recovery of the LCG seed from four output bytes.",
      limits:
        'The four generators are the only sources, and the health tests are defined for raw noise-source samples, so here they only describe generator output. A buffer that looks random says nothing about whether the seed behind it was unpredictable.',
      withYourTools:
        "Draw 32 random bytes with openssl rand -hex 32, then read the language runtime's documentation for the generator your application calls and check that it draws from the operating system's CSPRNG and not from a seeded general-purpose generator.",
    },
    title: 'Random Byte Generation',
    description: 'Generate and compare random bytes from Web Crypto API and OpenSSL WASM.',
    icon: Dice5,
  },
  {
    id: 'entropy-testing',
    frame: {
      shows:
        'Visual checks and the SP 800-90B repetition-count and adaptive-proportion health tests, each reported as its own group on a 64 or 1,024 byte built-in buffer (random, or one of three deliberately bad patterns) or on hex you paste, with a SHA-256 and HMAC known-answer group beside them.',
      limits:
        'The buffers are far below the 1,000,000 sequential samples SP 800-90B needs for an entropy estimate, so no estimate is computed and the tests only catch gross failure. The known-answer checks show that a hash or HMAC matches its known-answer vectors and say nothing about entropy. On a phone the bit-matrix cells are too small to tap; use the Flip 5%, 10% and 25% buttons instead.',
      withYourTools:
        'Capture a raw, unconditioned dump from your noise source and run the NIST SP 800-90B EntropyAssessment tool (ea_non_iid, or ea_iid if you can justify the IID track) on it, then compare its min-entropy figure with the value your design assumes.',
    },
    title: 'Entropy Testing',
    description:
      'Visual checks, SP 800-90B health tests and primitive self-checks, shown as separate groups with their sample-size limits.',
    icon: BarChart3,
  },
  {
    id: 'esv-walkthrough',
    frame: {
      shows:
        'The five artifacts an accredited lab assembles for a NIST Entropy Source Validation submission, from source description to conditioning component, and the four stages from ESV Server submission to an Entropy Validation Certificate.',
      limits:
        'Nothing is submitted or computed: the source type, operating conditions, 0.97 bits/sample estimate and the hex preview are made-up example values, and the stages follow the NIST ESV page as retrieved on 24 September 2026. No review duration is shown because NIST does not publish one.',
      withYourTools:
        'Search the CMVP entropy validation list for the entropy certificate behind the module you rely on, and check that its version and operational environment match what you deploy.',
    },
    title: 'ESV Validation',
    description: 'Walk through the CMVP Entropy Source Validation process.',
    icon: ShieldCheck,
  },
  {
    id: 'drbg-state-machine',
    frame: {
      shows:
        'A working SP 800-90A Rev. 1 HMAC_DRBG over SHA-256 (instantiate, generate, reseed, with the Key, V and reseed counter visible), checked byte for byte against 16 pinned NIST ACVP and CAVP vectors and against bit-flipped copies that must fail.',
      limits:
        "The entropy input and nonce come from the browser's random generator as a stand-in for a validated source, and the reseed interval is cut to 10 so the limit is reachable (the standard allows 2^48). Passing the vectors is not a CAVP/ACVP validation and says nothing about the quality of any seed.",
      withYourTools:
        'List the random generators your OpenSSL build offers with openssl list -random-generators, then run the NIST CAVP HMAC_DRBG test vectors against the DRBG your application actually uses.',
    },
    title: 'DRBG State Machine',
    description:
      'Instantiate, generate and reseed an SP 800-90A HMAC_DRBG, and check it against NIST known-answer vectors.',
    icon: Workflow,
  },
  {
    id: 'source-combining',
    frame: {
      shows:
        'Two raw sources health-tested before any conditioning, assembled by concatenation, XOR, hash or HMAC, conditioned through the SoftHSMv3 WebAssembly module, and then judged against stated assumptions that can end in not enough evidence or an unsafe construction.',
      limits:
        'Both sources are browser random bytes standing in for hardware noise, with a declared entropy per sample that is an assumption and not a measurement. The final HKDF expansion is not an SP 800-90A DRBG, nothing here is an SP 800-90C construction, and the best outcome is only consistent with the stated assumptions.',
      withYourTools:
        "In your platform's entropy-source documentation, confirm that health tests run on the raw samples before the conditioning step, and note what the system does when one of two sources reports a failure.",
    },
    title: 'Combining Sources',
    description:
      'Health-test raw source samples before conditioning, then judge a combined construction from stated assumptions.',
    icon: Combine,
  },
  {
    id: 'entropy-evidence-lab',
    frame: {
      shows:
        'The NIST SP 800-90B estimators, compiled to WebAssembly, run on saved recordings from a KV260 board, an i.MX95 board and two Mac setups, on a getrandom() contrast file and on six synthetic failure and teaching cases, with the restart test, the most conservative estimate and the health-test cutoffs it implies.',
      limits:
        'Each device dataset is one stored recording under one condition, analyzed in the browser; nothing is collected live, and the contrast and synthetic sets are processed or generated bytes, not a noise source. A tool run is not an ESV submission, a lab analysis or a certificate.',
      withYourTools:
        'Record at least a million raw samples and a 1,000 by 1,000 restart set from your own noise source, then run ea_non_iid and ea_restart from the NIST SP800-90B_EntropyAssessment repository and take the lowest estimate.',
    },
    title: 'Entropy Evidence Lab (SP 800-90B)',
    description:
      'Run the NIST SP 800-90B estimators on real device recordings, a DRBG-output contrast set and synthetic failures — and conclude only what the evidence supports.',
    icon: Microscope,
  },
]

export const EntropyModule: FC = () => {
  const persona = usePersonaStore((state) => state.selectedPersona)
  const activePath = useModuleStore((state) => state.modules[manifest.id]?.activeLearnPath)
  const setActiveLearnPath = useModuleStore((state) => state.setActiveLearnPath)

  // The steps shown on the active path, in the stepper's order (ModuleShell applies the same rule).
  const activePathId = useActiveLearnPathId(manifest.id, manifest)
  const visibleSteps = useMemo(() => {
    const byId = new Map((manifest.workshopSteps ?? []).map((st) => [st.id, st]))
    const onPath = PARTS.map((_, i) => i).filter((i) =>
      isInLearnPath(byId.get(PARTS.at(i)?.id ?? ''), activePathId)
    )
    return onPath.length > 0 ? onPath : PARTS.map((_, i) => i)
  }, [activePathId])

  useEffect(() => {
    if (!persona || activePath) return
    const path = defaultEntropyLearnPath(persona)
    if (path) setActiveLearnPath(manifest.id, path)
  }, [activePath, persona, setActiveLearnPath])

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      description="Entropy sources, SP 800-90A DRBGs, SP 800-90B entropy-source validation and SP 800-90C RBG constructions — why output tests are not entropy estimates, why a QRNG is judged by the same rules, and what random inputs ML-KEM, ML-DSA and SLH-DSA require."
      learn={(api) => <EntropyIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
      visual={<ModuleVisualTab moduleId={manifest.id} diagram={<Sp80090PipelineMap />} />}
      exercises={(api) => (
        <EntropyExercises
          onNavigateToWorkshop={api.goToWorkshop}
          onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
        />
      )}
      workshopParts={PARTS}
      renderWorkshopStep={(index, configKey, config, goToStep) => {
        const c = config as
          { sampleType?: 'good' | 'bad-zeros' | 'bad-pattern' | 'bad-increment' } | undefined
        // The "next in sequence" card each step ends with names the next step on THIS path (and
        // opens it), and is dropped on the last one.
        const nextIndex = visibleSteps[visibleSteps.indexOf(index) + 1]
        const nextPart = nextIndex === undefined ? undefined : PARTS.at(nextIndex)
        const next: ModuleWorkshopNext | null =
          nextIndex === undefined || !nextPart
            ? null
            : {
                name: nextPart.title,
                description: nextPart.description,
                open: () => goToStep(nextIndex),
              }
        const step = (() => {
          switch (index) {
            case 0:
              return <RandomGenerationDemo key={`rng-${configKey}`} />
            case 1:
              return (
                <EntropyTestingDemo key={`test-${configKey}`} initialSampleType={c?.sampleType} />
              )
            case 2:
              return <ESVWalkthroughDemo key={`esv-${configKey}`} />
            case 3:
              return <DrbgArchitectureDemo key={`drbg-${configKey}`} />
            case 4:
              return <SourceCombiningDemo key={`combine-${configKey}`} />
            case 5:
              return <EntropyEvidenceLab key={`evidence-${configKey}`} />
            default:
              return null
          }
        })()
        return step ? (
          <ModuleWorkshopNextContext.Provider value={next}>
            {step}
          </ModuleWorkshopNextContext.Provider>
        ) : null
      }}
    />
  )
}
