// SPDX-License-Identifier: AGPL-3.0-only
/**
 * File owners while the lesson is built (4.240):
 *   index.tsx, manifest.ts, workshop/*, *.workshop*.test.ts(x), data/workshopData.ts ... workshop lead
 *   components/WebCryptoPQCIntroduction.tsx, data/lessonOutline.ts, data/sourceClaims.ts,
 *   content.ts, rag-summary.md, curious-summary.md ............................ prose
 *   components/WebCryptoPQCExercises.tsx, quiz rows ............................ quiz
 *   poster files .............................................................. poster
 */
import type { FC } from 'react'
import { Gauge, Radar, Scale } from 'lucide-react'
import { WebCryptoPQCIntroduction } from './components/WebCryptoPQCIntroduction'
import { WebCryptoPQCExercises } from './components/WebCryptoPQCExercises'
import { FeatureDetection } from './workshop/FeatureDetection'
import { NativeOrFallback } from './workshop/NativeOrFallback'
import { SizeCheck } from './workshop/SizeCheck'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'feature-detection',
    title: 'Step 1: Check Your Runtime',
    description:
      'Probe your own browser for the post-quantum algorithms of the Modern Algorithms draft and see which it offers natively.',
    icon: Radar,
    frame: {
      shows:
        'Which post-quantum algorithm names of the Modern Algorithms draft the browser you are using right now offers through its own Web Cryptography API, and how each answer was obtained.',
      limits:
        'The answer is for this browser, this version and this device only. A browser can also offer an algorithm behind a flag or in a later release, so an absent name today is not a permanent no.',
      withYourTools:
        'Ship the same check in your app at start-up, before choosing a code path, rather than guessing support from the browser name or version string.',
    },
  },
  {
    id: 'native-or-fallback',
    title: 'Step 2: Native or Fallback, Same Result',
    description:
      'Run ML-KEM-768 and ML-DSA-65 through the native API where it exists and through a JavaScript fallback otherwise, plus SLH-DSA-SHAKE-128f on the fallback, and check every result against published test vectors.',
    icon: Scale,
    frame: {
      shows:
        'Whether the native API and a JavaScript library return exactly the outputs published in the NIST and Wycheproof test vectors for ML-KEM-768 and ML-DSA-65, and the library alone for SLH-DSA-SHAKE-128f, case by case.',
      limits:
        'Matching the vectors shows the outputs are correct. It says nothing about timing side channels, key storage or how well the library is maintained, which need their own review.',
      withYourTools:
        'Run the same vector files in your own test suite against the exact library version you pin, and again whenever you upgrade it.',
    },
  },
  {
    id: 'size-check',
    title: 'Step 3: Size Check',
    description:
      'Compare post-quantum key, ciphertext and signature sizes with the limits web apps run into, such as the cookie size limit.',
    icon: Gauge,
    frame: {
      shows:
        'The size in bytes of each post-quantum key, ciphertext and signature, how long it becomes as base64url text, and whether it fits in one cookie.',
      limits:
        'Cookies are only one limit. Header size limits on proxies and servers, token formats and storage quotas differ between products and are not measured here.',
      withYourTools:
        'Measure your largest real request and response headers after the change, through every proxy and load balancer in the path.',
    },
  },
]

export const WebCryptoPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    description="Post-quantum algorithms in browsers and JavaScript runtimes: the Web Cryptography API, what each runtime supports, native first with a tested fallback, and planning a web PQC change."
    learn={(api) => <WebCryptoPQCIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <WebCryptoPQCExercises onNavigateToWorkshop={(step) => api.goToWorkshop(step ?? 0)} />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <FeatureDetection key={`detect-${configKey}`} />
        case 1:
          return <NativeOrFallback key={`fallback-${configKey}`} />
        case 2:
          return <SizeCheck key={`size-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
