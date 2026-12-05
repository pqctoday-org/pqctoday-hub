// SPDX-License-Identifier: AGPL-3.0-only
import type { ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'ai-crypto-attacks',
  whyThisMatters:
    "AI is already speeding up secret theft and bug discovery in cryptographic libraries, open-weight models trail the frontier by only months, and AI has begun to contribute to mathematical and quantum cryptanalysis. NIST's post-quantum standards remain unbroken, so keep migrating: choose higher security levels, stay crypto-agile and patch fast.",
  learnSections: [
    { id: 'two-threats', label: 'Two Threats That Now Interact' },
    { id: 'keys-in-software', label: 'Keys & Secrets in Software' },
    { id: 'finding-flaws', label: 'Finding Flaws in Crypto Code' },
    { id: 'side-channels', label: 'AI-Enhanced Side Channels' },
    { id: 'kms-hsm-attacks', label: 'KMS, HSM & Key-Policy Attacks' },
    { id: 'ai-cryptanalysis', label: 'AI Cryptanalysis & Its Limits' },
    { id: 'defences', label: 'Defences & Verification' },
    { id: 'takeaways', label: 'Takeaways & Executive Verdict' },
  ],
  workshopSteps: [
    { id: 'secret-hunt', label: 'Secret Hunt (CI & Repo Hygiene)' },
    { id: 'key-policy-review', label: 'KMS & HSM Key-Policy Review' },
    { id: 'trace-learning', label: 'Synthetic Trace Learning Lab' },
    { id: 'claim-sorter', label: 'Claim & Rubric Sorter' },
    { id: 'defence-planner', label: 'Layered Defence Planner' },
  ],
  startHere: {
    step: 'secret-hunt',
    text: 'Open Secret Hunt (CI & Repo Hygiene), inspect the sample repository files using EXAMPLE_FAKE_ tokens, run pattern-based rules to see what simple regexes miss, and apply the remediation control for each leak class.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.AICryptoAttacksModule })),
}

export default manifest
