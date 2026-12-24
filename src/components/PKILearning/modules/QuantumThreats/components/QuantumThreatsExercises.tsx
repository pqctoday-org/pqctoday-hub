// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { getCrqcForecast } from '../data/quantumConstants'
import { TagChip, RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
  algorithmA?: string
  algorithmB?: string
  dataLifetime?: number
}

interface QuantumThreatsExercisesProps {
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

export const QuantumThreatsExercises: React.FC<QuantumThreatsExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()
  // The one CRQC expert forecast (ruling R5). `planningYear` — the window's
  // midpoint, rounded down — is the single Z these worked examples need.
  const crqc = getCrqcForecast()

  const scenarios: Scenario[] = [
    {
      id: 'rsa-degradation',
      title: '1. RSA-2048 Under Quantum Attack',
      description:
        "Use the Security Level tool to see how RSA-2048's 112-bit classical security drops to 0-bit quantum security. Compare with RSA-4096 to see that larger keys don't help against Shor's algorithm.",
      badge: "Shor's",
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        "Notice that RSA-2048, RSA-3072, and RSA-4096 all drop to 0-bit quantum security. Key size increases provide no defense against Shor's algorithm.",
      config: { step: 0, algorithmA: 'RSA-2048' },
    },
    {
      id: 'aes-comparison',
      title: '2. AES-128 vs AES-256 Quantum Security',
      description:
        "Compare how Grover's algorithm affects AES-128 (a ~64-bit theoretical bound) versus AES-256 (~128-bit) side by side in the Key Size Analyzer (Step 3). The practical takeaway: prefer AES-256 for long-term confidentiality.",
      badge: "Grover's",
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        "The tool shows AES-128 at a ~64-bit Grover bound and AES-256 at ~128-bit. That bound counts idealized sequential queries; it is not a gate, time or cost estimate. Grover's long serial circuit makes the real attack far costlier than 64 bits suggests: NIST defines security category 1 by AES-128 key search, and its PQC FAQ says AES-128 will remain secure for decades. Authorities still differ (NSA CNSA 2.0 asks national security systems to use 256-bit AES keys), so AES-256 (category 5) is a policy or safety-margin choice for long-term data rather than an automatic rejection of AES-128.",
      config: { step: 2, algorithmA: 'AES-128', algorithmB: 'AES-256' },
    },
    {
      id: 'vuln-matrix',
      title: '3. Vulnerability Matrix: Who Survives?',
      description:
        "Open the full vulnerability matrix to see every algorithm's exposure to Shor's and Grover's attacks. Identify which algorithms are vulnerable in the CRQC model, weakened by an attack, or have no known efficient quantum attack.",
      badge: 'Analysis',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'All asymmetric algorithms based on factoring or discrete logs are marked CRQC-vulnerable because Shor\'s algorithm solves their underlying problem on a sufficiently capable fault-tolerant quantum computer. Symmetric algorithms are "weakened" in the idealized query bound but remain usable; whether to choose larger keys depends on the policy your authority sets. The PQC algorithms are marked as having no known efficient quantum attack on their underlying problems: that is an assumption under continued cryptanalysis, not a proof, and it says nothing about implementation or protocol flaws.',
      config: { step: 1 },
    },
    {
      id: 'hndl-healthcare',
      title: '4. HNDL Risk: Healthcare Records',
      description: `Calculate the HNDL migration deadline for medical records that must remain confidential for 50 years, assuming a 5-year migration time. With the one published expert forecast putting a CRQC in ${crqc.low}–${crqc.high}, when should migration have started?`,
      badge: 'HNDL',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe: `With 50-year data sensitivity, a 5-year migration time, and a CRQC planning scenario set to ${crqc.planningYear} (the midpoint of this site's ${crqc.low}–${crqc.high} planning range), the modeled migration deadline is ${crqc.planningYear - 50 - 5}. This scenario highlights records intercepted today from sessions that rely on vulnerable classical key establishment; it is not an arrival forecast and does not mean every healthcare record is exposed.`,
      config: { step: 3, dataLifetime: 50 },
    },
    {
      id: 'hnfl-root-ca',
      title: '5. HNFL Risk: Root CA Certificate',
      description:
        'A Root CA issued today with a 20-year validity period — calculate when the PKI infrastructure must migrate to PQC signing to avoid HNFL exposure. Assume a 5-year re-issuance time.',
      badge: 'HNFL',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe: `With a CRQC in ${crqc.planningYear} (the midpoint of the ${crqc.low}–${crqc.high} planning range this site uses) and a 5-year re-issuance time, the modeled deadline is ${crqc.planningYear - 5}. This is a scenario based on the site's planning input, not an arrival forecast. After key recovery, an attacker could issue new certificates that appear to chain to this root. Existing certificates do not change; durable issuance-time and archive evidence can help distinguish historical records from later forgeries. Migration to ML-DSA must be planned before the classical key becomes recoverable.`,
      config: { step: 4 },
    },
    {
      id: 'pqc-safe',
      title: '6. PQC Algorithms: Built for Quantum',
      description:
        'Compare ML-KEM-768 and ML-DSA-65 in the Key Size Analyzer. Both are NIST security category 3 parameter sets: check what the tool shows for their classical and quantum security levels, and what a category label does and does not tell you.',
      badge: 'PQC',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        "The tool shows the same bit figure for classical and quantum because no efficient quantum attack on their lattice problems is known (FIPS 203 says ML-KEM is believed to be secure even against adversaries who possess a quantum computer, and FIPS 204 says the same of ML-DSA). That is a belief under continued analysis, not a proof of identical work: the figure comes from the NIST category, which claims the parameter set is at least as hard to break as AES-192 key search and is not a measured attack cost. Shor's algorithm targets factoring and discrete logs, which these schemes do not use, but 'resistant' does not mean 'completely safe': implementation, protocol and key-management failures are separate risks.",
      config: { step: 2, algorithmA: 'ML-KEM-768', algorithmB: 'ML-DSA-65' },
    },
    {
      id: 'ecc-blockchain',
      title: '7. ECC Blockchain Under Quantum Attack',
      description:
        'A Bitcoin transaction is broadcast to the mempool but not yet confirmed. Google Quantum AI (Mar 2026) estimated that breaking secp256k1 ECDLP would require \u22641,200 logical qubits — a circuit-specific estimate that should not be generalized to other curves or interpreted as a machine-readiness date. Use the Security Level tool to compare secp256k1 with RSA-2048 and see why fast-clock CRQCs pose an on-spend threat before PQC migration.',
      badge: "Shor's",
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'Google\u2019s estimate for secp256k1 is \u22641,200 logical qubits — fewer than RSA-2048 (~1,537 per Gidney 2025). A fast-clock CRQC (superconducting) reaching this threshold could derive the private key from an exposed public key within the mempool confirmation window (~10 min for Bitcoin). Migration to PQC signatures is critical for blockchain infrastructure.',
      config: { step: 0, algorithmA: 'ECDSA secp256k1' },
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
          Work through these scenarios to understand how quantum computing threatens current
          cryptography and why PQC algorithms are resistant. Each exercise pre-configures the
          Workshop — click &quot;Open step&quot; to begin.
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
                Take the Quantum Threats quiz to test what you&apos;ve learned.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=quantum-threats')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
