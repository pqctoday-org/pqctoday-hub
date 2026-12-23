// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { ModelId } from '../data/models'
import { RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface SimulationConfig {
  step: number
  model?: ModelId
}

interface AccelerationExercisesProps {
  onNavigateToSimulate: () => void
  onSetSimulationConfig?: (config: SimulationConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  config: SimulationConfig
}

const SCENARIOS: Scenario[] = [
  {
    id: 'bus-vs-car',
    title: '1. Which Measured GPU Batch Wins?',
    description:
      'Open the GPU model and change the measured key-generation batch from 256 to 4,096 and 65,536. Compare throughput against the all-core CPU.',
    badge: 'Models',
    badgeColor: 'bg-primary/20 text-primary border-primary/50',
    observe:
      'The retained Metal ML-DSA-65 key-generation study gives GPU/CPU throughput ratios of 0.54× at 256, 5.87× at 4,096 and 9.27× at 65,536. The CPU wins the first batch and the GPU the other two. These are not single-signature latency results; an operation can contain parallel work.',
    config: { step: 0, model: 'gpu' },
  },
  {
    id: 'npu-mismatch',
    title: '2. Kernel Support, Cost or Representation?',
    description:
      'Open the NPU model, compare the three failure categories, then run “Recompose the 23-bit example”. Check the byte limbs and the modular result.',
    badge: 'Models',
    badgeColor: 'bg-primary/20 text-primary border-primary/50',
    observe:
      'Keeping only one byte loses the value, but three base-256 limbs reconstruct 8,380,416 exactly; nine byte-pair products give (q − 1)² mod q = 1. This establishes representation correctness, not a supported or fast NPU kernel. Missing operators, data movement and arithmetic costs require separate checks.',
    config: { step: 0, model: 'npu' },
  },
  {
    id: 'montgomery-by-hand',
    title: '3. Check Montgomery Reduction by Hand',
    description:
      'In “Building blocks”, follow the decimal example 4321 → 5000 → 50 with N = 97 and R = 100. Verify that 50 × 100 ≡ 4321 (mod 97).',
    badge: 'Blocks',
    badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
    observe:
      '50 × 100 = 5000 = 51 × 97 + 53, and 4321 = 44 × 97 + 53 — the same remainder. The only “division” was dropping two zeros, which in binary is a free shift.',
    config: { step: 1 },
  },
  {
    id: 'sha2-vs-shake',
    title: '4. Same Scheme, Opposite Winner',
    description:
      'In “Our measurements”, compare SLH-DSA-SHA2-128s with SLH-DSA-SHAKE-128s on each platform, then look at each platform’s instruction badges.',
    badge: 'Measured',
    badgeColor: 'bg-success/20 text-success border-success/50',
    observe:
      'In the dated 27 September 2026 four-worker comparison, the i.MX 95 A55 CPU signs SHA2-128s at 10.87/s and SHAKE-128s at 0.94/s: about 11.6× the throughput. The KV260 SHAKE result (13.0/s) uses its FPGA, while its SHA-2 result (5.09/s) uses its CPU; that reversal is not an A53 CPU-only comparison. Choose an allowed variant using the actual implementation, operation and measured path on your target.',
    config: { step: 2 },
  },
  {
    id: 'software-beat-fpga',
    title: '5. When Software Beat Our FPGA',
    description:
      'In “Our measurements”, read the “Same boards, two days later” table, then compare the KV260’s new ML-DSA-65 figure with the +29% FPGA result in step 4.',
    badge: 'Measured',
    badgeColor: 'bg-success/20 text-success border-success/50',
    observe:
      'NEON assembly on the A53 alone reached about five times the older engine’s FPGA-assisted ML-DSA rate (about three times that of the later FPGA path). Meanwhile the FPGA made the KV260 13× faster than the i.MX 95 on SLH-DSA-SHAKE-128s. Accelerate the workload that is actually stuck.',
    config: { step: 2 },
  },
  {
    id: 'timing-closure',
    title: '6. Close Timing at 250 MHz',
    description:
      'In “FPGA limits”, move the clock slider from 200 to 260 MHz and watch where the clock period crosses the 4-lane engine’s critical path.',
    badge: 'FPGA',
    badgeColor: 'bg-warning/20 text-warning border-warning/50',
    observe:
      'At 250 MHz the period is 4.000 ns and our routed path was 4.010 ns — 10 picoseconds too long. Shipping at 240 MHz (4.167 ns) cost 4% throughput; the alternative was a redesign.',
    config: { step: 3 },
  },
  {
    id: 'break-even',
    title: '7. Can Any Batch Pay Back the Trip?',
    description:
      'In “Offload, sharing and batching”, keep our measured costs and move the batch slider to 500. Then lower the per-job cost below 12 µs.',
    badge: 'Offload',
    badgeColor: 'bg-warning/20 text-warning border-warning/50',
    observe:
      'At 58.7 µs per job the accelerator is slower than the A53 for every batch size — the fixed cost can never be earned back. Only when the per-job cost drops below the CPU’s does a break-even batch size appear.',
    config: { step: 4 },
  },
  {
    id: 'hybrid-is-a-measurement',
    title: '8. Read a Hybrid Result Correctly',
    description:
      'In “Our measurements”, choose Hybrid, then compare ML-DSA-65 + ECDSA P-256 with its pure ML-DSA and ECDSA controls on Ventuno Q and AI X1 Pro.',
    badge: 'Measured',
    badgeColor: 'bg-success/20 text-success border-success/50',
    observe:
      'The hybrid rows are direct OASIS PKCS#11 v3.3 working-draft HSM operations (extending ratified PKCS#11 v3.2): component secrets are combined inside the HSM. Do not add separate classical and PQC TPS values, and use one-worker versus whole-platform views to see the measured scaling.',
    config: { step: 2 },
  },
]

export const AccelerationExercises: React.FC<AccelerationExercisesProps> = ({
  onNavigateToSimulate,
  onSetSimulationConfig,
}) => {
  const navigate = useNavigate()

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetSimulationConfig?.(scenario.config)
    onNavigateToSimulate()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Each exercise opens the right Workshop step. Predict the answer first, then check it
          against the diagram or our measurements.
        </p>
      </div>

      <div className="space-y-4">
        {SCENARIOS.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <span
                    className={`type-small px-2 py-0.5 rounded border font-bold ${scenario.badgeColor}`}
                  >
                    {scenario.badge}
                  </span>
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

      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to test what you&apos;ve learned about PQC hardware acceleration.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=pqc-hw-acceleration')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
