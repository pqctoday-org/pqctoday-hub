// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { TagChip, RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
  paramId?: string
}

interface StatefulSigsExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopConfig?: (config: WorkshopConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  config: WorkshopConfig
}

export const StatefulSigsExercises: React.FC<StatefulSigsExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'lms-param-tradeoffs',
      title: '1. LMS Parameter Trade-offs',
      description:
        'Start with H5/W8 (smallest signatures, fewest keys), then switch to H20/W4. Observe how tree height controls signing capacity while the Winternitz parameter controls the signature size vs signing speed trade-off.',
      badge: 'LMS',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'Per RFC 8554, H5/W8 produces only 32 signatures at ~1.3 KB each. H20/W4 produces over 1 million signatures at ~2.8 KB each (RFC 8554 sizes). The public key stays the same size as you change H and W (56 B for these SHA-256 sets); it changes only with the hash output length.',
      config: { step: 0, paramId: 'lms-h5-w8' },
    },
    {
      id: 'xmss-vs-lms',
      title: '2. XMSS vs LMS Comparison',
      description:
        'Select XMSS-SHA2_10 and compare its signature size, key sizes, and security properties against LMS H10/W4. Understand why different regulatory bodies prefer different schemes.',
      badge: 'XMSS',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'At the same tree height (H=10), XMSS and LMS produce comparably-sized signatures (the exact order depends on the Winternitz parameter). In the current version of XMSS, the security analysis uses the random oracle only for randomized hashing and bitmasks, while LMS uses it to a greater degree.',
      config: { step: 1, paramId: 'xmss-sha2-10' },
    },
    {
      id: 'multi-tree-scaling',
      title: '3. Multi-Tree Scaling (HSS / XMSS^MT)',
      description:
        'In the XMSS step, switch Structure to XMSS^MT and pick 60/6. See how chaining sub-trees enables effectively unlimited signing capacity while keeping individual trees manageable — and note the keygen time.',
      badge: 'Multi-Tree',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'XMSS^MT-SHA2_60/6 provides 2^60 signatures (over 10^18) by chaining 6 layers of 10-level trees. Increasing the number of layers reduces key generation time exponentially and signing time linearly, at the cost of a linear increase in signature size.',
      config: { step: 1, paramId: 'xmssmt-sha2-60-6' },
    },
    {
      id: 'state-exhaustion',
      title: '4. Key Exhaustion Simulation',
      description:
        'Use the State Management simulator with H5 (32 signatures). Sign messages until the key is exhausted. Observe the warning thresholds at 80% usage and the catastrophic exhaustion message.',
      badge: 'State',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'At 80% capacity (26/32 signatures), a rotation warning appears. At 32/32, the key is permanently exhausted. In production, you must rotate BEFORE exhaustion. There is no way to "refill" a stateful key.',
      config: { step: 2 },
    },
    {
      id: 'state-loss-attack',
      title: '5. Rolling Back State',
      description:
        'Sign several messages, then click "Simulate State Loss". The simulator asks the HSM to take the key back to an earlier signature, the way a restored backup or a cloned key would, and prints the PKCS#11 reply to each attempt. Then sign again and read the leaf numbers in the log.',
      badge: 'Attack',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'The HSM engine refuses all three attempts (counter write, state read-out, key copy), so the counter does not move and the next signature uses the next leaf. This is how this emulator answers, not proof that any certified module does. A signer that keeps its state in an ordinary file would reuse the rolled-back leaves, and two signatures on different messages from one one-time key make forgery computationally feasible (SP 800-208 §1.2). That is why §8.1 requires that the cryptographic module not allow private keying material to be exported.',
      config: { step: 2 },
    },
    {
      id: 'slh-dsa-stateless-tradeoff',
      title: '6. Stateful LMS/XMSS vs Stateless SLH-DSA',
      description:
        'Open the SLH-DSA Live Demo, generate a key pair and sign a message, then compare the signature size, statefulness, and CNSA 2.0 status against LMS and ML-DSA.',
      badge: 'Comparison',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'SLH-DSA (FIPS 205) eliminates per-key state management, making it safe for distributed or serverless signers, but signatures are much larger (7,856–49,856 B) and NSA CNSA 2.0 FAQ v2.2 states SLH-DSA is not approved for any NSS use (where single-tree LMS/XMSS or ML-DSA-87 is required).',
      config: { step: 3 },
    },
    {
      id: 'threshold-signing-quorum',
      title: '7. Distributed Threshold Signing (t-of-n)',
      description:
        'Run the Threshold Signing simulator to distribute key control across t-of-n trustees using the Haystack coalition construction. Test signing with a valid quorum and observe what happens when fewer than t trustees participate.',
      badge: 'Threshold',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'Threshold signing prevents any single compromised trustee or operator from issuing a valid firmware signature alone, while still requiring careful coordination so no underlying one-time signing leaf is ever reused.',
      config: { step: 4 },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetWorkshopConfig?.(scenario.config)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these scenarios to understand stateful hash-based signatures, parameter
          trade-offs, and the critical importance of state management. Each exercise pre-configures
          the Workshop &mdash; click &quot;Load &amp; Run&quot; to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <TagChip
                    className={`px-2 py-0.5 rounded border font-bold ${scenario.badgeColor}`}
                  >
                    {scenario.badge}
                  </TagChip>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <ExerciseStepButton
                stepIndex={scenario.config.step ?? 0}
                prefills={Object.keys(scenario.config).some((k) => k !== 'step' && k !== 'part')}
                onClick={() => handleLoadAndRun(scenario)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Quiz Link */}
      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to test what you&apos;ve learned about stateful signatures.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=stateful-signatures')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
