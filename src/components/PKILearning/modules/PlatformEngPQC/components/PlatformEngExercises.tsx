// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Play, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import { PIPELINE_STAGES } from '../data/pipelineStagesData'
import { assessProtectionWindows, describeWindowCounts } from '../utils/protectionWindows'

export interface WorkshopConfig {
  step: number
}

interface ExercisesProps {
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

export const PlatformEngExercises: React.FC<ExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const timelineFindings = [2030, 2035]
    .map((year) => {
      const result = assessProtectionWindows(PIPELINE_STAGES, year)
      return `${year}: confidentiality — ${describeWindowCounts(result.confidentiality)}; authenticity — ${describeWindowCounts(result.authenticity)}. ${result.assets.length} vulnerable assets; ${result.notModeled} have no modeled window.`
    })
    .join(' ')
  const scenarios: Scenario[] = [
    {
      id: 'hndl-exposure-audit',
      title: '1. HNDL Exposure Audit — Identify your highest-risk pipeline stage',
      description:
        'In the Pipeline Crypto Inventory (Step 1), filter by HNDL Exposure: High and Migration Priority: Critical. Review the three assets in the Build stage. Which single asset poses the greatest harvest-now-decrypt-later risk and why?',
      badge: 'Inventory',
      badgeColor: 'bg-status-error/20 text-status-error border-status-error/50',
      observe:
        'The Vault mTLS session (build-vault-mtls) is the highest-risk asset. It uses ECDH P-256 key exchange, has an exposure window of 10+ years (secrets fetched by the pipeline may remain sensitive long after the session ends), and is classified as HNDL: High. An adversary recording Vault mTLS traffic today can decrypt every secret the pipeline fetched post-CRQC. The PQC replacement is X25519MLKEM768 hybrid TLS 1.3 (RFC 10024).',
      config: { step: 0 },
    },
    {
      id: 'crqc-countdown',
      title: '2. CRQC Countdown — Compare confidentiality and authenticity windows',
      description:
        'In the Quantum Threat Timeline (Step 2), select the illustrative 2030 scenario, then 2035. Compare the confidentiality and authenticity window counts for the 2026 sample cohort. Inspect the Runtime stage: why does its 1-hour SVID window not replace the separately stated 10+year payload window? Return to All Stages before comparing the findings below.',
      badge: 'Timeline',
      badgeColor: 'bg-status-warning/20 text-status-warning border-status-warning/50',
      observe: `${timelineFindings} Open bounds and ranges can leave an answer indeterminate. Signature/credential authenticity is distinct from recorded-payload confidentiality (HNDL). A window ending by the horizon does not protect newly issued classical credentials. These are explicit fictional planning inputs, not a forecast or a production migration result.`,
      config: { step: 1 },
    },
    {
      id: 'signing-tool-comparison',
      title: '3. Signing Tool Comparison — Choose the right migration path for container signing',
      description:
        "In the Container Signing Migration (Step 3), enter Compare mode and select Notation and cosign. Compare their PQC Readiness status and estimated PQC year. What does each tool's documentation let you conclude about ML-DSA support?",
      badge: 'Signing',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The Notary Project specifies JWS and COSE signature envelopes, and its listed algorithms are RSA-PSS and ECDSA. RFC 10073 now standardizes Composite ML-DSA for X.509/PKIX, but that does not establish Notation or AWS Signer plugin support. For Cosign, current releases still do not document ML-DSA signing or verification, while the Sigstore algorithm registry marks ML-DSA experimental. Sigstore’s October 2026 proposal targets a separate PQC public instance for mid-2027; this is not current tool support. Docker says the Notary v1 service is scheduled to shut down on December 8, 2026. Check each product’s current documentation before choosing a migration path.',
      config: { step: 2 },
    },
    {
      id: 'policy-enforcement-design',
      title: '4. Policy Design — Audit the pinned ML-DSA cert-manager OPA rule',
      description:
        'In the Policy-as-Code Enforcer (Step 4), expand the "Check the Pinned ML-DSA Certificate Profile" OPA rule. Study the Rego v1 code. Then explain: (a) what values spec.privateKey.algorithm and size must satisfy, and (b) how the policy handles spec.signatureAlgorithm.',
      badge: 'Policy',
      badgeColor: 'bg-status-success/20 text-status-success border-status-success/50',
      observe:
        'The policy (CERT_MANAGER_MLDSA_POLICY) checks AdmissionReview inputs for cert-manager.io/v1 Certificate resources and fires a violation unless valid_mldsa_profile holds: (a) spec.privateKey.algorithm == "MLDSA" and size is 44, 65, 87, or omitted/0 (which uses the pinned snapshot’s ML-DSA-44 default), and (b) spec.signatureAlgorithm is absent or empty (explicit signatureAlgorithm values are rejected). Note that this targets an unreleased cert-manager snapshot with MLDSAPrivateKeys=true enabled on both controller and webhook — released v1.21.3 cannot issue it, and a policy pass does not prove certificate issuance without testing the real issuer, Secret, and renewal.',
      config: { step: 3 },
    },
    {
      id: 'capacity-impact',
      title: '5. Capacity Planning — Calculate TLS cert storage growth for a 500-cert cluster',
      description:
        'In the Crypto Posture Monitor (Step 5), navigate to the Capacity Planner tab. Set TLS Certificates in Cluster to 500. Compare the etcd storage consumption between Classical and PQC. What is the storage multiplier and should this affect your migration decision?',
      badge: 'Capacity',
      badgeColor: 'bg-status-info/20 text-status-info border-status-info/50',
      observe:
        "For 500 certificates, the module's illustrative sizes of 3 KB and 14 KB per key-and-certificate pair give about 1.46 MiB and 6.84 MiB, or 4.7×. This is a sample byte estimate, not measured etcd usage. In etcd v3.5, the backend quota starts at 2 GiB unless configured otherwise; the documentation suggests 8 GiB as an upper size for normal environments, not the default. Assess the configured quota, existing objects, retained history and operational headroom before drawing a capacity conclusion. The sample alone does not establish whether storage should change a migration plan. The 12 ms and 28 ms handshake values are also illustrative; test the intended configuration and workload with production tools.",
      config: { step: 4 },
    },
    {
      id: 'migration-rollback',
      title: '6. Rollback Simulation — Navigate the rollback decision tree for a TLS failure',
      description:
        'In the Platform Migration Planner (Step 6), expand the Rollback Decision Tree. Walk through this scenario: clients are reporting TLS handshake failures, the failure is on key exchange (not certificate validation), and affected clients do support TLS 1.3. What is the recommended rollback action?',
      badge: 'Migration',
      badgeColor: 'bg-accent/20 text-accent border-accent/50',
      observe:
        'The decision path leads to: revert ssl-ecdh-curve to X25519:P-256 and file a bug with the client vendor for ML-KEM support. Treat the revert as a temporary policy trade-off back to classical-only key exchange. Test client compatibility.',
      config: { step: 5 },
    },
  ]

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <BookOpen size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">Guided Practice Exercises</h2>
        </div>
        <p className="text-muted-foreground">
          Six exercises map to the six workshop steps. Each exercise gives you a specific task to
          investigate in the interactive tool, then reveals the expected findings. Work through them
          in order — later exercises build on the crypto asset inventory you&apos;ll create in the
          first exercise.
        </p>
      </div>

      {scenarios.map((scenario) => (
        <div key={scenario.id} className="glass-panel p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div
              className={`type-small px-2 py-1 rounded border font-bold shrink-0 mt-1 ${scenario.badgeColor}`}
            >
              {scenario.badge}
            </div>
            <h3 className="type-block-title">{scenario.title}</h3>
          </div>

          <p className="text-sm text-muted-foreground">{scenario.description}</p>

          <Expander title="Reveal expected findings" compact>
            <div className="mt-3 p-3 rounded-lg bg-status-success/10 border border-status-success/20">
              <p className="text-xs text-muted-foreground">{scenario.observe}</p>
              {scenario.id === 'capacity-impact' && (
                <a
                  className="text-xs text-primary underline"
                  href="https://etcd.io/docs/v3.5/dev-guide/limit/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  etcd v3.5 system limits — storage quota guidance
                </a>
              )}
            </div>
          </Expander>

          <Button
            variant="ghost"
            onClick={() => {
              if (onSetWorkshopConfig) onSetWorkshopConfig(scenario.config)
              onNavigateToWorkshop()
            }}
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg border border-primary/30 hover:bg-primary/20 transition-colors text-sm font-medium max-md:min-h-touch"
          >
            <Play size={14} />
            Open Step {scenario.config.step + 1}
          </Button>
        </div>
      ))}
    </div>
  )
}
