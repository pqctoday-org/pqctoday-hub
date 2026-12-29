// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'web-crypto-pqc',
  whyThisMatters:
    'Web apps reach post-quantum algorithms through the browser or the JavaScript runtime, and each one supports a different set today. This lesson shows what the Web Cryptography API offers, how to use it where it exists and fall back safely where it does not, and how to prove both paths give the same answer.',
  learnSections: [
    { id: 'three-layers-of-pqc-on-the-web', label: 'Three layers of PQC on the web' },
    {
      id: 'web-cryptography-api-and-modern-algorithms',
      label: 'The Web Cryptography API and Modern Algorithms',
    },
    { id: 'what-each-runtime-supports-today', label: 'What each runtime supports today' },
    { id: 'native-first-javascript-fallback', label: 'Native first, JavaScript fallback' },
    { id: 'hybrid-kems-hpke-and-tokens', label: 'Hybrid KEMs, HPKE and tokens in web apps' },
    { id: 'planning-a-web-pqc-change', label: 'Planning a web PQC change' },
  ],
  workshopSteps: [
    { id: 'feature-detection', label: 'Check Your Runtime' },
    { id: 'native-or-fallback', label: 'Native or Fallback, Same Result' },
    { id: 'size-check', label: 'Size Check' },
  ],
  startHere: {
    step: 'feature-detection',
    text: 'Open Check Your Runtime to see which post-quantum algorithms your own browser offers through the Web Cryptography API.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.WebCryptoPQCModule })),
  tabs: withQaTab(),
}

export default manifest
