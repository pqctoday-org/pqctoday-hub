// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Expander } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

interface MLSExercisesProps {
  onNavigateToWorkshop: (step?: number) => void
}

interface Scenario {
  id: string
  title: string
  step: number
  stepLabel: string
  prompt: string
  selfCheck: string
}

const SCENARIOS: Scenario[] = [
  {
    id: 'treekem-direct-path',
    title: '1. Measure TreeKEM direct-path re-keying as a group grows',
    step: 0,
    stepLabel: 'Open Step 1',
    prompt:
      'In the TreeKEM Ratchet Tree Visualizer, start from Alice and Bob, add members up to 8, trigger an Update, and then remove a member. Count how many nodes re-key on each Commit to inform how you model epoch update cost and post-compromise recovery in large RFC 9420 groups.',
    selfCheck:
      'A Commit with a path re-keys the committer’s leaf and its filtered direct path (nodes with nobody on the other side are skipped), so the count grows with the logarithm of the group size rather than touching every member. In this visualizer Alice commits each Add and Remove. A Commit that only adds members may carry no path, and a removed leaf and the nodes above it are blanked before the committer’s path is refreshed. Remember that this visualizer draws tree positions and path indices only; no real HPKE ciphertexts or Commit messages are produced here, so confirm actual Commit sizes in your MLS library.',
  },
  {
    id: 'hsm-custody-boundary',
    title: '2. Audit which MLS operations run in the token, and which keys stay there',
    step: 1,
    stepLabel: 'Open Step 2',
    prompt:
      'In the OpenMLS ↔ PKCS#11 Provider Architecture table, compare the operations that run in the token with the one marked software fallback, and inspect the HsmKeyHandle wire format. Use this breakdown to define which key-custody guarantees you must ask for when evaluating an MLS library and PKCS#11 v3.2 provider.',
    selfCheck:
      'Long-term signature keys generated with CKA_SENSITIVE=TRUE and CKA_EXTRACTABLE=FALSE are referenced by an opaque handle ("PQTH" header + cka_id) so raw private bytes are not returned over PKCS#11. HPKE private keys are different: OpenMLS stores them as raw bytes, even when the HPKE steps run in the token. HPKE for P-384, P-521 and X448 falls back to software outside the token, and the workshop uses a software token (softhsmv3) in the same process, not a certified hardware module.',
  },
  {
    id: 'mls-crypto-primitives',
    title: '3. Verify ML-DSA-65 tamper rejection and context-bound AEAD',
    step: 2,
    stepLabel: 'Open Step 3',
    prompt:
      'In Live MLS crypto primitives, run the ML-DSA-65 credential signing step, the ML-KEM-768 encapsulation/decapsulation step, and the AES-128-GCM step. Observe how a tampered credential fails verification and a mismatched context fails decryption, and note what this primitive check does not prove about a full MLS session.',
    selfCheck:
      'ML-DSA-65 rejects the modified leaf credential, ML-KEM-768 derives matching shared secrets for both sides, and AES-128-GCM rejects decryption under a different context. These runs use fresh throwaway keys and a stand-in epoch key without full RFC 9420 key-schedule derivation or HPKE framing, so they demonstrate primitive behavior rather than validating a deployed MLS stack.',
  },
  {
    id: 'reinit-preflight-gate',
    title: '4. Gate a post-quantum cipher-suite migration with ReInit preflight',
    step: 3,
    stepLabel: 'Open Step 4',
    prompt:
      'In Check a proposed group reinitialization, keep the target set to the hybrid ML-KEM-768 + X25519 + Ed25519 suite while Bob still holds a classical KeyPackage, then upgrade Bob’s KeyPackage and toggle "Require post-quantum signatures". Use the preflight status to plan a staged RFC 9420 §11.2 ReInit rollout.',
    selfCheck:
      'Reinitialization must hold until every existing member has a KeyPackage for the target suite—after committing ReInit, the old group can no longer send messages. Even when both members support the hybrid Ed25519 suite, enabling "Require post-quantum signatures" blocks it because that suite signs with Ed25519: its post-quantum confidentiality holds only against passive attackers, and its authentication is not post-quantum. In production, verify real KeyPackage signatures, credentials, and lifetimes before committing ReInit.',
  },
]

export const MLSExercises: FC<MLSExercisesProps> = ({ onNavigateToWorkshop }) => (
  <div className="space-y-6 w-full">
    <section className="glass-panel p-6 space-y-2">
      <h2 className="type-section-title">Guided Exercises</h2>
      <p className="text-sm text-muted-foreground">
        Practice reasoning about RFC 9420 TreeKEM scaling, PKCS#11 v3.2 key custody, post-quantum
        MLS primitives, and group reinitialization gates. These scenarios use educational models and
        demo keys and do not validate a production messaging deployment.
      </p>
    </section>

    <div className="space-y-4">
      {SCENARIOS.map((scenario) => (
        <article key={scenario.id} className="glass-panel p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2">
              <h3 className="type-block-title">{scenario.title}</h3>
              <p className="text-sm text-foreground/80">{scenario.prompt}</p>
            </div>
            <ExerciseStepButton
              stepIndex={scenario.step}
              onClick={() => onNavigateToWorkshop(scenario.step)}
            />
          </div>
          <Expander compact title="What to observe & self-check">
            <p className="text-sm text-muted-foreground leading-relaxed">{scenario.selfCheck}</p>
          </Expander>
        </article>
      ))}
    </div>
  </div>
)
