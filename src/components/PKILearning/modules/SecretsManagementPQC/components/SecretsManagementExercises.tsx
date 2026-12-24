// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { TagChip, RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
}

interface SecretsManagementExercisesProps {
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

export const SecretsManagementExercises: React.FC<SecretsManagementExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'hndl-risk-classification',
      title: '1. HNDL Risk Classification',
      description:
        'Select the secret types in your environment and classify them by PQC risk level. The "Select All Critical" shortcut picks the critical ones. Then review the prioritized action list. Identify which secrets have Immediate vs Delayed HNDL exposure and understand why dynamic secrets (TTL ≤ 8h) are the lowest-risk category regardless of algorithm.',
      badge: 'Risk',
      badgeColor: 'bg-status-error/20 text-status-error border-status-error/50',
      observe:
        '3 of the 6 critical-risk secrets have Immediate HNDL exposure — they are usable by an attacker the moment they are decrypted. API keys are Delayed due to token lifetime limits, but remain critical. TLS certificates and code signing keys are critical without HNDL exposure: their risk is forgery and impersonation, and recovering a signing key does not decrypt recorded sessions. The prioritized action list names the step to migrate for each type; ML-KEM-derived wrapping applies only where an asymmetric step exists and the product supports it.',
      config: { step: 0 },
    },
    {
      id: 'vault-transit-pqc',
      title: '2. Vault Transit Algorithm Impact',
      description:
        'Simulate all four Vault transit operations (Symmetric Encryption, Key Wrapping, Sign/Verify, MAC) with PQC algorithms. Compare the size impact of ML-KEM-768 key wrapping vs RSA-OAEP-2048, and ML-DSA-65 vs ECDSA P-256. Observe the API call changes required for each operation.',
      badge: 'Vault',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'ML-KEM-768 key wrapping produces 1,088 B ciphertexts vs 256 B for RSA — a 4.25x increase. ML-DSA-65 signatures are 3,309 B vs 64 B for ECDSA P-256 — a 51.7x increase. AES-256-GCM and HMAC-SHA256 have zero size impact. Symmetric encryption and MAC operations require no algorithm change; only an asymmetric wrapping step needs replacing.',
      config: { step: 1 },
    },
    {
      id: 'rotation-policy-design',
      title: '3. Rotation Policy Design',
      description:
        'Design a complete rotation policy for all 6 secret types. Test edge cases: set API key TTL to 2 years and observe the warning. Set DB credentials to 7 days and compare against the dynamic secrets recommendation. Generate the YAML output and inspect the PQC considerations embedded in each policy.',
      badge: 'Policy',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'An API key TTL above the sample maximum of 180 days is flagged; 180 days itself is within it. DB credentials at 7 days far exceed the recommended 8-hour dynamic TTL. The generated YAML includes the rotation schedule with a shortened PQC note per policy, and a separate OpenBao signing example.',
      config: { step: 2 },
    },
    {
      id: 'cloud-provider-selection',
      title: '4. Cloud Provider PQC Readiness',
      description:
        'Compare all 5 secrets management providers across PQC status, dynamic secrets support, envelope encryption, FIPS mode, and Kubernetes integration. Filter by deployment type (Cloud / On-Prem / Hybrid). Identify which providers support both dynamic secrets and FIPS compliance simultaneously.',
      badge: 'Cloud',
      badgeColor: 'bg-status-warning/20 text-status-warning border-status-warning/50',
      observe:
        'Verify against current provider docs and the workshop comparison: HashiCorp Vault offers native dynamic secrets (DB, AWS, GCP, Azure credential generation) with FIPS 140-3 (Enterprise), and lists ML-DSA, SLH-DSA and hybrid sign/verify key types as Enterprise features in its transit documentation. AWS Secrets Manager surfaces PQC via KMS integration (ML-KEM hybrid TLS and ML-DSA/ML-KEM key specs) but does not generate dynamic secrets natively. GCP Cloud KMS offers ML-DSA, SLH-DSA, and ML-KEM (generally available per Google’s July 2026 announcement), while GCP Secret Manager has no FIPS setting of its own (Google says its services rely on validated modules).',
      config: { step: 3 },
    },
    {
      id: 'pipeline-integration',
      title: '5. Kubernetes & CI/CD Pipeline Integration',
      description:
        'Walk through the four tabs of the Pipeline Integration Lab: Kubernetes (Vault Agent sidecar), GitHub Actions (OIDC), GitLab CI (ID tokens) and the Terraform Vault provider. Identify which integration points eliminate static long-lived secrets vs which require PQC transport or KMS wrapping.',
      badge: 'Pipeline',
      badgeColor: 'bg-status-success/20 text-status-success border-status-success/50',
      observe:
        'Eliminating static CI/CD tokens with OIDC federation removes those long-lived tokens from the HNDL surface. For Kubernetes etcd secrets and Terraform state files that must persist at rest, protection depends on the external KMS provider’s key-wrapping mechanism and TLS transport, not on the orchestrator alone.',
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
          Work through these scenarios to master PQC secrets management: classify secrets by HNDL
          risk, understand Vault transit algorithm impacts, design rotation policies, and select the
          right cloud provider for your compliance requirements. Each exercise pre-configures the
          Workshop &mdash; click &quot;Open step&quot; to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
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
                Take the PQC quiz to reinforce what you&apos;ve learned about secrets management,
                HNDL risk, and Vault transit engine migration.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=secrets-management-pqc')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
