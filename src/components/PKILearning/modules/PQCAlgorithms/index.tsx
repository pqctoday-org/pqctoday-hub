// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Lock, PenLine, Ruler } from 'lucide-react'
import { PQCAlgorithmsIntroduction } from './components/PQCAlgorithmsIntroduction'
import { PQCAlgorithmsExercises } from './components/PQCAlgorithmsExercises'
import { MLKEMRoundTrip } from './workshop/MLKEMRoundTrip'
import { MLDSASignVerify } from './workshop/MLDSASignVerify'
import { SizeComparator } from './workshop/SizeComparator'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'ml-kem-round-trip',
    title: 'Step 1: ML-KEM Round Trip',
    description:
      'Generate an ML-KEM key pair, encapsulate, decapsulate, then change one byte of the ciphertext and decapsulate again, with the sentences from the documents beside each result.',
    icon: Lock,
    frame: {
      shows:
        'A real ML-KEM key pair, encapsulation and decapsulation run by an OpenSSL build inside your browser, and what the receiver gets back when one ciphertext byte is flipped.',
      limits:
        'The keys are throwaway and exist only in this page, so never reuse them for anything real. Flipping one byte at the middle of the ciphertext is a single test, not a survey of every tampering case.',
      withYourTools:
        'Repeat the round trip with your own OpenSSL 3.5 or later using openssl genpkey -algorithm ML-KEM-768, then openssl pkeyutl -encap and -decap, and compare the shared secrets.',
    },
  },
  {
    id: 'ml-dsa-sign-verify',
    title: 'Step 2: ML-DSA Sign and Verify',
    description:
      'Generate an ML-DSA key pair, sign a message in the hedged or deterministic mode with or without a context string, and verify it against the same or a changed message or context.',
    icon: PenLine,
    frame: {
      shows:
        'A real ML-DSA key pair signing a message in OpenSSL running in your browser, and whether verification passes when the message or the context string differs from the one signed.',
      limits:
        'Only the OpenSSL signing options are exercised, with a short typed message and a context string of printable characters. The signing keys never leave this page. Do not reuse them for anything real.',
      withYourTools:
        'Sign a file with your own OpenSSL 3.5 or later using openssl pkeyutl -sign -rawin with an ML-DSA key, then verify it with -verify -rawin and a changed byte to see the failure.',
    },
  },
  {
    id: 'size-comparator',
    title: 'Step 3: Size Comparator',
    description:
      'Compare key, signature and ciphertext sizes across the ML-KEM, ML-DSA, SLH-DSA and LMS parameter sets and two classical entries, with source sentences for ML-KEM, ML-DSA and SLH-DSA.',
    icon: Ruler,
    frame: {
      shows:
        'Key, signature and ciphertext sizes in bytes for the ML-KEM, ML-DSA, SLH-DSA and LMS parameter sets next to RSA-2048 and ECDSA P-256, with document sentences for the ML-KEM, ML-DSA and SLH-DSA sizes.',
      limits:
        "The figures come from the Hub's algorithm registry, not from a run in this step, and no timing is shown. Sizes are one input to a protocol choice, so a bigger signature does not alone rule an algorithm out.",
      withYourTools:
        'Look up the largest signature or ciphertext your protocol, certificate chain or device message can carry today, and compare it with the bars for the parameter set you would pick.',
    },
  },
]

export const PQCAlgorithmsModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="The standardized post-quantum algorithms read from their documents: ML-KEM and ML-DSA in full, hash-based signatures in brief, what named bodies say about choosing, and a workshop that runs ML-KEM and ML-DSA in the browser."
    learn={(api) => <PQCAlgorithmsIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <PQCAlgorithmsExercises onNavigateToWorkshop={(step) => api.goToWorkshop(step ?? 0)} />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <MLKEMRoundTrip key={`kem-${configKey}`} />
        case 1:
          return <MLDSASignVerify key={`dsa-${configKey}`} />
        case 2:
          return <SizeComparator key={`size-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
