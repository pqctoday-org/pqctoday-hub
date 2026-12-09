// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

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
      'Each Add, Remove, or Update only re-keys nodes along the direct path from the affected leaf to the root—growing logarithmically with group size rather than touching every member. Remember that this visualizer draws tree positions and path indices only; no real HPKE ciphertexts or Commit messages are produced here, so confirm actual Commit sizes in your MLS library.',
  },
  {
    id: 'hsm-custody-boundary',
    title: '2. Audit which MLS operations stay inside HSM custody',
    step: 1,
    stepLabel: 'Open Step 2',
    prompt:
      'In the OpenMLS ↔ PKCS#11 Provider Architecture table, compare the operations marked HSM-resident against those still marked Phase 2.1, and inspect the HsmKeyHandle wire format. Use this breakdown to define which key-custody guarantees you must ask for when evaluating an MLS library and PKCS#11 v3.2 provider.',
    selfCheck:
      'Long-term signature keys generated with CKA_SENSITIVE=TRUE and CKA_EXTRACTABLE=FALSE are referenced by an opaque handle ("PQTH" header + cka_id) so raw private bytes are not returned over PKCS#11. However, operations marked Phase 2.1 are not yet HSM-resident, and the workshop uses a software token (softhsmv3) in the same process—not a certified hardware module.',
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
      'Reinitialization must hold until every existing member has a KeyPackage for the target suite—after committing ReInit, the old group can no longer send messages. Even when both members support the hybrid Ed25519 suite, enabling "Require post-quantum signatures" blocks it because Ed25519 only protects confidentiality against passive attacks, not post-quantum authentication. In production, verify real KeyPackage signatures, credentials, and lifetimes before committing ReInit.',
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
            <Button
              type="button"
              variant="gradient"
              onClick={() => onNavigateToWorkshop(scenario.step)}
              className="flex items-center gap-2 shrink-0 max-md:min-h-touch"
            >
              <Play size={14} fill="currentColor" aria-hidden="true" /> {scenario.stepLabel}
            </Button>
          </div>
          <Expander compact title="What to observe & self-check">
            <p className="text-sm text-muted-foreground leading-relaxed">{scenario.selfCheck}</p>
          </Expander>
        </article>
      ))}
    </div>
  </div>
)
