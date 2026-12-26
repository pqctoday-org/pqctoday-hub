// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { useEmbeddedLearn } from '../../../embeddedLearnContext'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
}

interface KmsPqcExercisesProps {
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

export const KmsPqcExercises: React.FC<KmsPqcExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()
  const embeddedLearn = useEmbeddedLearn()

  const scenarios: Scenario[] = [
    {
      id: 'key-hierarchy-design',
      title: '1. Key Hierarchy Design',
      description:
        'Design a 3-level PQC key hierarchy for a multi-cloud enterprise. Select algorithm modes (Classical, Hybrid, or PQC-only) for each level — Root KEK, Zone KEK, and DEK — and observe how key material sizes and storage requirements change.',
      badge: 'Hierarchy',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'Switching from Classical to PQC-only at the Root KEK level increases the public key from 512 B (RSA-4096) to 1,568 B (ML-KEM-1024). The tree visualization shows how mode choices cascade through the hierarchy.',
      config: { step: 0 },
    },
    {
      id: 'envelope-encryption',
      title: '2. Envelope Encryption Walkthrough',
      description:
        'Step through the 5-step ML-KEM envelope encryption flow side-by-side with classical RSA-OAEP. Observe the HKDF step this demo adds and compare artifact sizes at each stage.',
      badge: 'Encryption',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'RSA-OAEP wraps the DEK in one step. ML-KEM encapsulation uses an encapsulation key and private randomness to generate a ciphertext and a shared secret key.',
      config: { step: 1 },
    },
    {
      id: 'hybrid-pqc-wrapping',
      title: '3. Hybrid vs PQC-Only Wrapping',
      description:
        'Compare four hybrid combiner modes: X25519+ML-KEM-768, ECDH P-256+ML-KEM-768, ECDH P-384+ML-KEM-1024, and X-Wing. Examine the combiner formula, wire overhead, and recommended use case for each, and note how a KMS key-wrap combiner differs from a TLS hybrid group.',
      badge: 'Hybrid',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        "X-Wing (offered by Google Cloud KMS) has the same 1,120 B of key-establishment ciphertext as X25519+ML-KEM-768 (those two fields only, not a complete envelope) but provides the single-construction hybrid KEM defined in draft-connolly-cfrg-xwing-kem-11. Whether a hybrid counts as FIPS-approved depends on the module's validated algorithms and the current CMVP implementation guidance; check both and the module's Security Policy.",
      config: { step: 2 },
    },
    {
      id: 'provider-api-mapping',
      title: '4. Provider API Mapping',
      description:
        'Map the same PQC key wrapping operation across three cloud KMS providers (AWS KMS, Google Cloud KMS, Azure Key Vault). See how each provider exposes PQC capabilities through their API and CLI.',
      badge: 'Multi-Cloud',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        "As of December 2026: AWS KMS supports ML-DSA signing (ML-DSA-44/65/87) and, since 26 October 2026, ML-KEM key-establishment keys, with keys and signature operations in FIPS 140-3 Level 3 validated HSMs (AWS KMS Developer Guide). AWS states this, but the HSM certificate (CMVP #4884) lists no ML-DSA or ML-KEM algorithm. Google Cloud KMS signing has been generally available since 16 July 2026. For key encapsulation the sources differ: Google's 28 July 2026 announcement says ML-KEM is generally available, while the Cloud KMS release notes list ML-KEM and X-Wing as Preview since 23 September 2025. Check each provider's current documentation, Azure Key Vault included, for the latest.",
      config: { step: 2 },
    },
    {
      id: 'compliance-rotation',
      title: '5. Compliance-Driven Rotation',
      description:
        'Plan a key rotation schedule for 500 keys and certificates (400 quantum-vulnerable RSA and ECDSA ones plus 100 AES-256 data keys) against CNSA 2.0 FAQ version 2.2 (2027/2030/2031), and provider-specific rotation capabilities. Compare raw key-material sizes across three migration phases: they are the same in every phase, and bandwidth is not assessed.',
      badge: 'Compliance',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'CNSA 2.0 category guidance puts software/firmware signing and traditional networking at 2030; current FAQ version 2.2 mandates CNSA 2.0 algorithms for NSS by 2031 unless otherwise noted. The storage impact multiplier ranges from 1.0x (AES-256 DEKs) to 30.0x (ECDSA → ML-DSA-65 code signing keys).',
      config: { step: 3 },
    },
    {
      id: 'kmip-cross-provider-sync',
      title: '6. KMIP Cross-Provider Sync & Lifecycle',
      description:
        'Open the KMIP Protocol Explorer (Step 5) to compare KMIP v3.0 draft PQC enumerations against native provider APIs (such as OpenBao Transit). Inspect Re-key vs. Re-key Key Pair lifecycle semantics and walk through the migration-readiness checklist.',
      badge: 'KMIP',
      badgeColor: 'bg-accent/20 text-accent border-accent/50',
      observe:
        'KMIP 2.1 is the OASIS Standard while KMIP v3.0 (Committee Specification Draft 02) adds PQC key types; verify whether each production KMS exposes a native KMIP endpoint or requires provider-specific HTTP/CLI APIs, and keep signing keys (ML-DSA) separate from encapsulation keys (ML-KEM).',
      config: { step: 4 },
    },
    {
      id: 'aws-kms-policy-guardrails',
      title: '7. AWS KMS IAM Policy Guardrails',
      description:
        'Open the AWS Policy Lab (Step 6) to author and evaluate a sample IAM policy restricting kms:CreateKey to approved PQC key specs and usages, and check how hybrid post-quantum TLS to the KMS endpoint is enforced.',
      badge: 'Policy',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'Every Allow statement on kms:CreateKey must constrain kms:KeySpec and kms:KeyUsage explicitly so classical keys cannot slip through an unguarded path. Hybrid post-quantum TLS to KMS is controlled by the client SDK/TLS configuration and verified in CloudTrail (tlsDetails.keyExchange), not by a key policy.',
      config: { step: 5 },
    },
    {
      id: 'partner-hsm-to-aws-kms',
      title: '8. Partner HSM to AWS KMS: Which Path Is Quantum-Safe?',
      description:
        'A partner HSM must deliver an AES key to AWS KMS. Compare the import path, an ML-KEM exchange with Decapsulate, and a hybrid secret combined in the application, then ask what stays classical on each path. Compare Google Cloud KMS quantum-safe import, which uses HPKE.',
      badge: 'Key exchange',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'AWS KMS imports key material under an RSA wrapping key (RSA_2048, RSA_3072 or RSA_4096), or an SM2 wrapping key in the China Regions, and cannot import key material into ML-DSA or ML-KEM KMS keys. The import wrap therefore stays classical even though the API call can ride hybrid post-quantum TLS. An ML-KEM exchange is quantum-safe, but AWS KMS Decapsulate returns the 32 B ML-KEM shared secret in plaintext to the calling application, so deriving a wrapping key and wrapping the AES key happen outside the HSM. Google Cloud KMS quantum-safe key import has been generally available since 17 December 2026 and covers software-protected keys only.',
      config: { step: 6 },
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
          Work through these scenarios to master PQC key management patterns, envelope encryption,
          hybrid wrapping, and compliance-driven rotation planning. Each exercise opens the relevant
          Workshop step with a guided scenario &mdash; click &quot;Open step&quot; to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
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

      {!embeddedLearn && (
        <div className="glass-panel p-6 border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen size={24} className="text-primary" />
              <div>
                <h3 className="type-block-title">Test Your Knowledge</h3>
                <p className="text-sm text-muted-foreground">
                  Take the PQC quiz to test what you&apos;ve learned about KMS and PQC key
                  management.
                </p>
              </div>
            </div>
            <RoleButton
              emphasis="secondary"
              onClick={() => navigate('/learn/quiz?category=kms-pqc')}
              className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
            >
              Take Quiz <ArrowRight size={14} />
            </RoleButton>
          </div>
        </div>
      )}
    </div>
  )
}
