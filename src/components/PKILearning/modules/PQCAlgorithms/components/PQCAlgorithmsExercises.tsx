// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

interface PQCAlgorithmsExercisesProps {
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
    id: 'mlkem-implicit-rejection',
    title: '1. Observe ML-KEM implicit rejection on a tampered ciphertext',
    step: 0,
    stepLabel: 'Open Step 1',
    prompt:
      'In Step 1 (ML-KEM Round Trip), pick ML-KEM-768, generate a key pair, encapsulate, and decapsulate to confirm matching shared secrets. Then alter one byte of the ciphertext and decapsulate again. Use the result to decide how your protocol layer must detect key mismatch instead of expecting a decapsulation error.',
    selfCheck:
      'Per FIPS 203, ML-KEM decapsulation uses implicit rejection: when the ciphertext is modified, it still returns a 32-byte pseudorandom value rather than throwing an error, and that value does not match the sender’s shared secret. Higher-level protocols (such as TLS or HPKE) must therefore authenticate the handshake or AEAD-protected traffic so a mismatched secret fails closed. Flipping one byte is a single demonstration, not a complete tampering test suite.',
  },
  {
    id: 'mldsa-modes-and-context',
    title: '2. Test ML-DSA hedged vs deterministic signing and context strings',
    step: 1,
    stepLabel: 'Open Step 2',
    prompt:
      'In Step 2 (ML-DSA Sign and Verify), generate an ML-DSA-65 key pair and sign the same message twice in hedged mode, then switch to deterministic mode and sign twice again. Next, add a context string, sign, and verify against a modified message or a different context string to inform your signing policy and domain-separation design.',
    selfCheck:
      'In hedged mode (the FIPS 204 default), signing the same message twice produces different valid signatures because fresh randomness is mixed in to harden against side-channel and fault attacks; deterministic mode reproduces identical bytes. Verification fails whenever either the message or the context string differs from what was signed, showing how context strings prevent cross-protocol signature replay. Never reuse throwaway workshop keys outside this page.',
  },
  {
    id: 'protocol-size-budgets',
    title: '3. Check protocol size budgets across ML-KEM and ML-DSA parameter sets',
    step: 2,
    stepLabel: 'Open Step 3',
    prompt:
      'In Step 3 (Size Comparator), toggle the bar view across Public key, Private key, and Signature / Ciphertext bytes for ML-KEM-512/768/1024, ML-DSA-44/65/87, RSA-2048, and ECDSA P-256, and read the primary-source sentences below the table. Compare these byte counts against your protocol’s packet, handshake, or certificate-chain limits to choose a parameter set.',
    selfCheck:
      'ML-KEM and ML-DSA keys, ciphertexts, and signatures are an order of magnitude larger than ECDSA P-256 (for example, ML-DSA-65 signatures are 3,309 bytes vs 64 bytes raw ECDSA, and ML-KEM-768 ciphertexts are 1,088 bytes). This table reports registry byte sizes without timing measurements; a larger object does not automatically disqualify an algorithm, but it tells you where MTU fragmentation, certificate-chain limits, or storage budgets need testing in your own stack.',
  },
]

export const PQCAlgorithmsExercises: FC<PQCAlgorithmsExercisesProps> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-6 w-full">
    <section className="glass-panel p-6 space-y-2">
      <h2 className="type-section-title">Guided Exercises</h2>
      <p className="text-sm text-muted-foreground">
        Practice evaluating FIPS 203 (ML-KEM) and FIPS 204 (ML-DSA) behaviors and size trade-offs
        directly in the browser OpenSSL workshop. These exercises inform algorithm selection and
        protocol design using throwaway keys and do not validate a production implementation.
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
