// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { TagChip, RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface SimulationConfig {
  step: number
  highlightAlgorithm?: string
}

interface DNSSECExercisesProps {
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
  productionCheck: string
  config: SimulationConfig
}

export const DNSSECExercises: React.FC<DNSSECExercisesProps> = ({
  onNavigateToSimulate,
  onSetSimulationConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'signature-sizes',
      title: '1. Compare Signature Sizes Against the DNS UDP Ceiling',
      description:
        'Step through RSA-2048, ECDSA P-256, Ed25519, ML-DSA-44, and SLH-DSA-SHA2-128s signature sizes against DNS’s practical ~1,232 B UDP response limit.',
      badge: 'Sizes',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'ML-DSA-44 (2,420 B) alone exceeds the UDP ceiling by roughly 2x; SLH-DSA-SHA2-128s (7,856 B) exceeds it by more than 6x. Every classical algorithm shown fits comfortably under it.',
      productionCheck:
        'Decision & evidence: Test DNS-over-TCP (port 53/TCP) fallback, EDNS0 buffer sizes, and firewall/load-balancer fragmentation policies on your recursive and authoritative DNS paths before enabling larger DNSSEC responses.',
      config: { step: 0, highlightAlgorithm: 'ML-DSA-44' },
    },
    {
      id: 'validation-chain',
      title: '2. Walk the PQ Validation Chain',
      description:
        'Step through the root → TLD → domain DS/DNSKEY/RRSIG trust chain and see exactly where algorithm 18 sits today versus where it would need to sit for full deployment.',
      badge: 'Chain',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'Of the three levels this simplified illustration shows, only the test zone (valid.mldsa44.dnstest.dev) uses algorithm 18. The other two, the .dev TLD and the DNS root, still use classical keys, so the chain of trust as a whole is not yet post-quantum.',
      productionCheck:
        'Decision & evidence: Verify separately whether your recursive resolvers validate algorithm 18, whether your authoritative DNS provider can sign with it, and whether your registrar and parent TLD accept algorithm-18 DS records.',
      config: { step: 1 },
    },
    {
      id: 'roadmap',
      title: '3. Track the Deployment Roadmap',
      description:
        "Review Cloudflare's own roadmap from resolver validation through authoritative signing and registrar DS support, and see how it compares to the DNS root's separate rollovers.",
      badge: 'Roadmap',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        "Cloudflare's own company-wide PQ security target is 2027 (accelerated from 2029 in December 2026; not a DNSSEC-specific date); ICANN's separate February 2026 proposal for the next root algorithm rollover is classical, with ECDSA key generation in 2027 and RSA key decommissioning in 2030, but on 21 December 2026 ICANN said it is reassessing both the choice of algorithm and the timing. The RSA-to-RSA rollover to KSK-2024 began in October 2026. Verisign's December 2023 comments describe a possible later PQ rollover in the mid-2030s, not an ICANN plan or forecast.",
      productionCheck:
        'Decision & evidence: Plan DNSSEC PQC migration around real ecosystem dependencies (IETF standardization, authoritative signer support, registrar DS publishing, and root/TLD rollovers) rather than treating resolver validation alone as end-to-end PQ DNSSEC.',
      config: { step: 2 },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetSimulationConfig?.(scenario.config)
    onNavigateToSimulate()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these scenarios to see exactly why DNSSEC’s PQC transition is constrained by
          message size, and where the real Cloudflare deployment sits in the bigger migration
          picture. Each exercise pre-configures the Workshop &mdash; click the &quot;Open step&quot;
          button on a card to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <TagChip className={`px-2 py-0.5 rounded border ${scenario.badgeColor}`}>
                    {scenario.badge}
                  </TagChip>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground mb-1">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
                <p className="text-xs text-muted-foreground">
                  <strong>{scenario.productionCheck.split(':')[0]}:</strong>
                  {scenario.productionCheck.slice(scenario.productionCheck.indexOf(':') + 1)}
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
                Take the PQC quiz to test what you&apos;ve learned about DNSSEC and post-quantum
                signatures.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=dnssec-pqc')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
