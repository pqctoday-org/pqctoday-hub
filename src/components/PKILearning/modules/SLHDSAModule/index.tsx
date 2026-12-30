// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { KeyRound, Fingerprint, Lock, ArrowLeftRight } from 'lucide-react'
import { SLHDSAIntroduction } from './components/SLHDSAIntroduction'
import { SLHDSAExercises } from './components/SLHDSAExercises'
import { SLHDSALiveDemo } from '../StatefulSignatures/workshop/SLHDSALiveDemo'
import { SLHDSAComparison } from './workshop/SLHDSAComparison'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { SlhDsaSignatureSizeVisual } from './components/SlhDsaSignatureSizeVisual'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'keygen',
    title: 'Step 1: Key Generation & Parameter Explorer',
    description:
      'Generate SLH-DSA key pairs across all 12 FIPS 205 parameter sets. Observe key and signature sizes; the n, h, d, a, k table is on the Learn page under Parameter Sets.',
    icon: KeyRound,
    frame: {
      shows:
        'The twelve FIPS 205 parameter sets, and the key pair the in-browser SoftHSM engine generates for the one you choose, with its public key shown in hex beside that set’s listed key and signature sizes.',
      limits:
        'The engine is a browser WebAssembly build of SoftHSM for teaching, not a FIPS 140-3 validated module, so these keys are for practice only, and each key pair is designed to sign at most 2^64 messages in total and copies of the key count toward that same total (FIPS 205 section 11). The listed size figures are fixed constants, and production keys need your own module’s key-protection and signing-mode policy, checked against ACVP and CMVP evidence.',
      withYourTools:
        'Generate one SLH-DSA key pair on a PKCS#11 token or library your team already uses, and compare the public key length it reports with the size shown here for the same parameter set.',
    },
  },
  {
    id: 'sign-verify',
    title: 'Step 2: Sign & Verify',
    description:
      'Sign messages in Pure SLH-DSA and HashSLH-DSA modes. Verify signatures via PKCS#11 with real WASM-backed crypto.',
    icon: Fingerprint,
    frame: {
      shows:
        'A message signed with the chosen parameter set and pre-hash mode, and the signature checked by the engine’s own verify call, beside the signature size listed for that set.',
      limits:
        'A successful round trip shows that the engine verifies its own output. The demo describes this as a functional check, not a known-answer test, and the separate known-answer panels are the place for vector-based evidence.',
      withYourTools:
        'Sign one file with SLH-DSA in one library, then verify the signature with a second, independent implementation. Agreement between two implementations is stronger evidence than a single round trip.',
    },
  },
  {
    id: 'context-deterministic',
    title: 'Step 3: Context Strings & Deterministic Mode',
    description:
      'Explore context strings in pure and pre-hash signing. Verify with matching and mismatched contexts, then explicitly select deterministic or hedged signing and compare two signatures.',
    icon: Lock,
    frame: {
      shows:
        'How a context string and the deterministic or hedged signing choice change a signature, including a tamper test that flips one byte of a signature and checks the result.',
      limits:
        'The tamper test alters one byte of one signature, so a rejection shows only that case. Deterministic and hedged modes are compared on the single message you enter.',
      withYourTools:
        'Check whether your signing library passes a context string to SLH-DSA and whether it defaults to deterministic or hedged signing, and write that setting into your signing policy.',
    },
  },
  {
    id: 'comparison',
    title: 'Step 4: LMS vs XMSS vs SLH-DSA',
    description:
      'Compare all three hash-based signature schemes side by side: statefulness, signature sizes, signing speed, and deployment considerations.',
    icon: ArrowLeftRight,
    frame: {
      shows:
        'LMS, XMSS and SLH-DSA compared on statefulness, public key and signature sizes, and policy approval, from one fixed table that states its size formulas.',
      limits:
        'The table is written by hand. Its speed cells are qualitative, no timings are measured on this page, and the size rows compare size classes rather than equal security.',
      withYourTools:
        'Find the policy your organization must follow, such as CNSA 2.0 for national security systems, and check which of the three schemes that policy allows before you compare sizes.',
    },
  },
]

export const SLHDSAModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="SLH-DSA: Stateless Hash Signatures (FIPS 205)"
    description={
      <>
        Master FIPS 205 SLH-DSA &mdash; stateless hash-based signatures with no state management
        burden. Covers WOTS+, FORS, hypertree architecture, parameter trade-offs, context strings,
        and deterministic signing.
      </>
    }
    learn={(api) => <SLHDSAIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<SlhDsaSignatureSizeVisual />} />}
    exercises={(api) => (
      <SLHDSAExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <SLHDSALiveDemo key={`slhdsa-keygen-${configKey}`} context="slh-dsa" />
        case 1:
          return <SLHDSALiveDemo key={`slhdsa-sign-${configKey}`} context="slh-dsa" />
        case 2:
          return <SLHDSALiveDemo key={`slhdsa-ctx-${configKey}`} context="slh-dsa" />
        case 3:
          return <SLHDSAComparison key={`slhdsa-cmp-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
