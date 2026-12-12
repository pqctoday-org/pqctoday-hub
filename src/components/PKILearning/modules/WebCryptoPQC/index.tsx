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
  },
  {
    id: 'native-or-fallback',
    title: 'Step 2: Native or Fallback, Same Result',
    description:
      'Run ML-KEM-768 and ML-DSA-65 through the native API where it exists and through a JavaScript fallback otherwise, and check both against published test vectors.',
    icon: Scale,
  },
  {
    id: 'size-check',
    title: 'Step 3: Size Check',
    description:
      'Compare post-quantum key, ciphertext and signature sizes with the limits web apps run into, such as the cookie size limit.',
    icon: Gauge,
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
