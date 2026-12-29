// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo } from 'react'
import { CheckCircle, Circle, AlertTriangle, ArrowRight } from 'lucide-react'
import { PIPELINE_STAGES } from '../data/pipelineStagesData'
import { PRIORITY_COLORS } from '../data/platformEngConstants'
import { Button } from '@/components/ui/button'
import { AccordionGroup, Expander } from '@/components/grammar'

// ── Migration phase data ──────────────────────────────────────────────────────

interface MigrationPhase {
  id: string
  phase: number
  title: string
  description: string
  durationWeeks: number
  dependencies: string[]
  stageIds: string[]
  actions: string[]
  rollbackNote: string
  crqcUrgency: 'critical' | 'high' | 'medium' | 'low'
}

const MIGRATION_PHASES: MigrationPhase[] = [
  {
    id: 'phase-0',
    phase: 0,
    title: 'Inventory & Baseline',
    description:
      'Inventory certificate algorithms from a documented source; the x509-certificate-exporter expiry metrics do not carry the key algorithm. Build a CBOM across all pipeline stages. Document every classical crypto asset, its exposure window, and HNDL risk score.',
    durationWeeks: 2,
    dependencies: [],
    stageIds: ['source', 'build', 'sign', 'registry', 'deploy', 'runtime'],
    actions: [
      'Deploy x509-certificate-exporter to all namespaces',
      'Enable Vault audit log shipping to SIEM',
      'Build a CBOM from image scans (for example Syft), certificate checks and observed handshakes',
      'Document crypto asset register (all 16 assets)',
      'Set Kyverno/OPA policies to Audit mode',
    ],
    rollbackNote: 'No production changes — inventory only. Zero rollback risk.',
    crqcUrgency: 'medium',
  },
  {
    id: 'phase-1',
    phase: 1,
    title: 'Root CA Migration',
    description:
      'Provision ML-DSA-65 root CA in Vault PKI or EJBCA. Issue an ML-DSA-65 intermediate CA under it. All new cert issuance uses the ML-DSA intermediate.',
    durationWeeks: 4,
    dependencies: ['phase-0'],
    stageIds: ['deploy', 'runtime'],
    actions: [
      'Generate ML-DSA-65 root CA key (offline HSM)',
      'Create an ML-DSA intermediate CA (in an issuer that supports ML-DSA, for example Vault PKI or EJBCA)',
      'Update ClusterIssuer to use the ML-DSA intermediate (needs an issuer that signs with ML-DSA; the cert-manager 1.22 CA issuer does so as an alpha feature)',
      'Verify certificate chain validation in test namespace',
      'Begin issuing certificates signed by the ML-DSA intermediate once every client of each certificate can verify ML-DSA',
    ],
    rollbackNote:
      'Keep ECDSA root CA active in parallel for 90 days. The server sends the ECDSA chain to clients that do not offer ML-DSA. Remove ECDSA root only after 0% ECDSA-only client traffic confirmed.',
    crqcUrgency: 'critical',
  },
  {
    id: 'phase-2',
    phase: 2,
    title: 'TLS Key Exchange (X25519MLKEM768)',
    description:
      'Migrate ingress, Vault mTLS, and service mesh to X25519MLKEM768 hybrid key exchange (ML-KEM-768 + X25519). This directly addresses HNDL: sessions that use the hybrid group stay protected even if recorded.',
    durationWeeks: 3,
    dependencies: ['phase-0'],
    stageIds: ['build', 'deploy', 'runtime'],
    actions: [
      'Use an ingress controller whose TLS library supports X25519MLKEM768, for example OpenSSL 3.5+ or Go 1.24+ (the community ingress-nginx controller was retired in March 2026)',
      'Set the group list X25519MLKEM768:X25519:P-256 in your controller (in ingress-nginx Helm values the key is ssl-ecdh-curve)',
      'Enable X25519MLKEM768 on Vault API TLS listener',
      'On Istio 1.27 to 1.31 set the pqc COMPLIANCE_POLICY (1.32 and later use X25519MLKEM768 by default); Linkerd 2.19+ uses X25519MLKEM768 by default',
      'Check the negotiated key-exchange group with curl -v --curves X25519MLKEM768 https://<your-host>',
    ],
    rollbackNote:
      'A fallback to X25519 exists only because the Helm values above also list X25519 and P-256 after X25519MLKEM768, so the server can pick a group the client offers. That is a configuration choice and a policy trade-off, not an automatic property of the hybrid: the larger hybrid key share changes the ClientHello, so test with your own clients, proxies and load balancers before and after the change. This phase concerns key exchange (confidentiality); certificate signatures are a separate risk handled in later phases. Rollback: revert Helm values ssl-ecdh-curve to X25519:P-256, which returns every session to classical-only key exchange.',
    crqcUrgency: 'critical',
  },
  {
    id: 'phase-3',
    phase: 3,
    title: 'Artifact Signing (ML-DSA, once your signing tool supports it)',
    description:
      'Migrate container image signing from ECDSA cosign to ML-DSA-65 once your chosen signing tool documents ML-DSA support. Re-sign existing artifacts in production registry. Update verification policies.',
    durationWeeks: 6,
    dependencies: ['phase-1'],
    stageIds: ['sign', 'registry'],
    actions: [
      'Generate ML-DSA-65 signing key (in an HSM or KMS that supports ML-DSA)',
      'Update CI pipelines to sign images with ML-DSA',
      'Re-sign all production image tags (registry migration script)',
      'Update Kyverno image verification policy to require ML-DSA, once Kyverno and the signing tool support it',
      'Publish ML-DSA public key to internal keyserver',
    ],
    rollbackNote:
      'Keep ECDSA cosign signatures on all images during transition (dual-sign). Verification policy accepts either ECDSA or ML-DSA until cut-over date. Remove ECDSA sigs 90 days post cut-over.',
    crqcUrgency: 'high',
  },
  {
    id: 'phase-4',
    phase: 4,
    title: 'Source Control & CI Identity',
    description:
      'Rotate Git commit signing keys to post-quantum OpenPGP keys (composite ML-DSA-65+Ed25519 per RFC 9980) where your OpenPGP tool supports it. Migrate CI/CD OIDC token signing to ML-DSA-65 JWT profile. Update deploy keys once a post-quantum SSH specification is standardized.',
    durationWeeks: 4,
    dependencies: ['phase-1'],
    stageIds: ['source', 'build'],
    actions: [
      'Generate post-quantum OpenPGP Git commit signing keys (composite ML-DSA-65+Ed25519 per RFC 9980) where your OpenPGP tool supports it',
      'Distribute new signing keys via keyserver with old key cross-signature',
      'Migrate CI OIDC signing to ML-DSA-65 JWTs (RFC 9964) when your OIDC provider supports it',
      'Pilot OpenSSH 10.6 ssh-mldsa44-ed25519 hybrid signatures where both peers and policy support them; confirm the SSHM draft status before making this a fleet standard',
      'Update allowed_signers and SSHD configuration',
    ],
    rollbackNote:
      'A Git commit carries one signature, so keep the old public keys trusted for old commits and sign new commits with the new key. If verification fails, go back to the old signing key. Remove old keys from allowed_signers only when nothing needs to verify old SSH-signed commits.',
    crqcUrgency: 'high',
  },
  {
    id: 'phase-5',
    phase: 5,
    title: 'Policy Enforcement & Cut-Over',
    description:
      'Switch all Kyverno/OPA policies from Audit to Deny. Remove ECDSA fallback certs from issuer chains. Terminate remaining classical TLS-only connections.',
    durationWeeks: 2,
    dependencies: ['phase-1', 'phase-2', 'phase-3', 'phase-4'],
    stageIds: ['source', 'build', 'sign', 'registry', 'deploy', 'runtime'],
    actions: [
      'Set validationActions: [Deny] on all Kyverno policies',
      'Remove ECDSA root CA from trust bundle',
      'Set ssl-ecdh-curve to X25519MLKEM768 only (no X25519 fallback)',
      'Change the TLS-groups policy pattern to the same value before enforcing it, or it rejects the new setting',
      'Archive ECDSA signing keys (retain for audit, disable for signing)',
      'Run post-migration CBOM scan — verify 0 ECDSA/RSA findings',
    ],
    rollbackNote:
      'CAUTION: After this phase, rollback requires re-adding ECDSA fallback trust and is disruptive. Ensure 100% client compatibility is confirmed in phase 3-4 before proceeding.',
    crqcUrgency: 'medium',
  },
]

// ── Rollback Decision Tree ────────────────────────────────────────────────────

interface RollbackNode {
  id: string
  question: string
  yesId?: string
  noId?: string
  action?: string
  severity?: 'critical' | 'warning' | 'ok'
}

const ROLLBACK_TREE: Record<string, RollbackNode> = {
  start: {
    id: 'start',
    question: 'Are clients reporting TLS handshake failures?',
    yesId: 'tls-fail',
    noId: 'sig-fail',
  },
  'tls-fail': {
    id: 'tls-fail',
    question: 'Is the failure on key exchange (ML-KEM), not certificate validation?',
    yesId: 'kem-fail',
    noId: 'cert-fail',
  },
  'kem-fail': {
    id: 'kem-fail',
    question: 'Do affected clients support TLS 1.3 at all?',
    yesId: 'kem-revert',
    noId: 'client-old',
  },
  'kem-revert': {
    id: 'kem-revert',
    action:
      'Revert ssl-ecdh-curve to X25519:P-256 (or the group list your clients support). This is a temporary policy trade-off: sessions fall back to classical-only key exchange and lose hybrid protection, so record which clients are affected, test compatibility again after the change, and file a bug with the client vendor for ML-KEM support. It affects key exchange only; certificate signatures are a separate matter.',
    severity: 'warning',
    question: '',
  },
  'client-old': {
    id: 'client-old',
    action:
      'Client does not support TLS 1.3 — this is a pre-existing issue unrelated to PQC migration. Upgrade client or add TLS 1.2 exception for legacy endpoint.',
    severity: 'critical',
    question: '',
  },
  'cert-fail': {
    id: 'cert-fail',
    question: 'Is the cert signed by the new ML-DSA intermediate CA?',
    yesId: 'hybrid-fail',
    noId: 'wrong-issuer',
  },
  'hybrid-fail': {
    id: 'hybrid-fail',
    action:
      'Client cannot validate an X.509 certificate chain signed with ML-DSA. Check the client TLS library version. If you keep a classical certificate chain for affected clients until they can upgrade, treat it as a documented, time-limited exception with its own forgery risk, separate from the key-exchange decision.',
    severity: 'warning',
    question: '',
  },
  'wrong-issuer': {
    id: 'wrong-issuer',
    action:
      'Certificate was not re-issued by the new CA. Trigger a renewal with the cert-manager CLI, cmctl renew {name} -n {namespace}, then confirm the new certificate with cmctl status certificate {name} -n {namespace} and check its issuer and signature algorithm.',
    severity: 'ok',
    question: '',
  },
  'sig-fail': {
    id: 'sig-fail',
    question: 'Are image pull/admission policies blocking pods?',
    yesId: 'policy-block',
    noId: 'no-issue',
  },
  'policy-block': {
    id: 'policy-block',
    question: 'Is the failure "no valid signature" (rather than "wrong algorithm")?',
    yesId: 'no-sig',
    noId: 'wrong-algo',
  },
  'no-sig': {
    id: 'no-sig',
    action:
      'Image was not re-signed with ML-DSA. Run the dual-sign script to add ML-DSA signature alongside existing ECDSA sig. Policy should accept both during transition.',
    severity: 'warning',
    question: '',
  },
  'wrong-algo': {
    id: 'wrong-algo',
    action:
      'The policy denies requests and its algorithm check is too strict. Switch the Kyverno policy to Audit temporarily: kubectl patch imagevalidatingpolicy require-pqc-image-signature --type=merge -p \'{"spec":{"validationActions":["Audit"]}}\'',
    severity: 'warning',
    question: '',
  },
  'no-issue': {
    id: 'no-issue',
    action:
      'No active failures detected. Compare certificate algorithms from a documented inventory source with policy; the x509-certificate-exporter expiry metrics do not carry the key algorithm, so a missing algorithm stays Unknown.',
    severity: 'ok',
    question: '',
  },
}

// ── Main component ────────────────────────────────────────────────────────────

export const PlatformMigrationPlanner: React.FC = () => {
  const [completedPhases, setCompletedPhases] = useState<Set<string>>(new Set())
  const [expandedPhase, setExpandedPhase] = useState<string | null>('phase-0')
  const [showRollback, setShowRollback] = useState(false)
  const [rollbackNode, setRollbackNode] = useState<string>('start')

  const togglePhaseComplete = (id: string) => {
    setCompletedPhases((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const progress = useMemo(
    () => Math.round((completedPhases.size / MIGRATION_PHASES.length) * 100),
    [completedPhases]
  )

  const stageLabel = (id: string) => PIPELINE_STAGES.find((s) => s.id === id)?.label ?? id

  const currentNode = ROLLBACK_TREE[rollbackNode]

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-2">Platform Migration Planner</h3>
        <p className="text-sm text-muted-foreground">
          Six-phase migration runway covering the entire software delivery pipeline — from crypto
          asset inventory through root CA replacement, TLS key exchange, artifact signing, and
          policy enforcement cut-over. Includes a rollback decision tree for TLS and admission
          failures.
        </p>
      </div>

      {/* Progress */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground font-medium">Migration Progress</span>
          <span className="font-bold text-foreground">{progress}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>
            {completedPhases.size} of {MIGRATION_PHASES.length} phases complete
          </span>
          <span>
            ~
            {MIGRATION_PHASES.filter((p) => !completedPhases.has(p.id)).reduce(
              (acc, p) => acc + p.durationWeeks,
              0
            )}{' '}
            weeks remaining
          </span>
        </div>
      </div>

      {/* Phase cards */}
      <AccordionGroup
        title="Migration phases"
        hideTitle
        mountClosed={false}
        openId={expandedPhase}
        onOpenChange={setExpandedPhase}
        items={MIGRATION_PHASES.map((phase) => {
          const isComplete = completedPhases.has(phase.id)
          const depsComplete = phase.dependencies.every((dep) => completedPhases.has(dep))
          const isLocked = !depsComplete && !isComplete

          return {
            id: phase.id,
            disabled: isLocked,
            actions: (
              <Button
                variant="ghost"
                onClick={() => !isLocked && togglePhaseComplete(phase.id)}
                disabled={isLocked}
                aria-label={`Mark ${phase.title} ${isComplete ? 'not complete' : 'complete'}`}
                aria-pressed={isComplete}
                className="shrink-0 max-md:min-h-touch max-md:min-w-touch"
              >
                {isComplete ? (
                  <CheckCircle size={20} className="text-status-success" aria-hidden="true" />
                ) : (
                  <Circle
                    size={20}
                    className={isLocked ? 'text-muted-foreground' : 'text-primary'}
                    aria-hidden="true"
                  />
                )}
              </Button>
            ),
            title: (
              <span className="block">
                <span className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground">
                    Phase {phase.phase}
                  </span>
                  <span className="text-sm font-bold text-foreground">{phase.title}</span>
                  <span
                    className={`type-small px-1.5 py-0.5 rounded border font-bold ${PRIORITY_COLORS[phase.crqcUrgency]}`}
                  >
                    {phase.crqcUrgency.toUpperCase()}
                  </span>
                  <span className="type-small text-muted-foreground">~{phase.durationWeeks}w</span>
                  {isLocked && (
                    <span className="type-small px-1.5 py-0.5 rounded bg-muted border border-border text-muted-foreground font-bold">
                      Locked
                    </span>
                  )}
                </span>
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {phase.description}
                </span>
              </span>
            ),
            content: (
              <div className="space-y-4">
                {/* Affected pipeline stages */}
                <div>
                  <span className="text-xs font-bold text-muted-foreground">
                    Affected Pipeline Stages
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {phase.stageIds.map((sid) => (
                      <span
                        key={sid}
                        className="type-small px-1.5 py-0.5 rounded bg-primary/10 border border-primary/30 text-primary font-medium"
                      >
                        {stageLabel(sid)}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action checklist */}
                <div>
                  <span className="text-xs font-bold text-muted-foreground">Actions</span>
                  <ul className="mt-2 space-y-1.5">
                    {phase.actions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <ArrowRight size={12} className="text-primary shrink-0 mt-0.5" />
                        <span className="text-foreground">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Rollback note */}
                <div className="bg-status-warning/10 rounded-lg p-3 border border-status-warning/20">
                  <div className="flex items-center gap-1 mb-1">
                    <AlertTriangle size={12} className="text-status-warning" />
                    <span className="text-xs font-bold text-foreground">Rollback Strategy</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{phase.rollbackNote}</p>
                </div>

                {/* Dependencies */}
                {phase.dependencies.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium">Requires:</span>
                    {phase.dependencies.map((dep) => {
                      const depPhase = MIGRATION_PHASES.find((p) => p.id === dep)
                      return (
                        <span
                          key={dep}
                          className={`px-1.5 py-0.5 rounded border type-small font-bold ${
                            completedPhases.has(dep)
                              ? 'bg-status-success/10 text-status-success border-status-success/30'
                              : 'bg-status-error/10 text-status-error border-status-error/30'
                          }`}
                        >
                          Phase {depPhase?.phase}: {depPhase?.title}
                        </span>
                      )
                    })}
                  </div>
                )}
              </div>
            ),
          }
        })}
      />

      {/* Rollback Decision Tree */}
      <div className="rounded-2xl border border-border bg-card px-4">
        <Expander
          open={showRollback}
          onOpenChange={(open) => {
            setShowRollback(open)
            setRollbackNode('start')
          }}
          title={
            <span className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-status-warning" />
              <span>Rollback Decision Tree</span>
            </span>
          }
        >
          {showRollback && (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">
                Use this decision tree when a post-migration incident occurs. Follow the questions
                to identify the root cause and the correct rollback action.
              </p>

              <div className="space-y-4">
                {currentNode && (
                  <>
                    {currentNode.question ? (
                      <>
                        <p className="text-sm font-medium text-foreground">
                          {currentNode.question}
                        </p>
                        <div className="flex gap-3">
                          {currentNode.yesId && (
                            <Button
                              variant="ghost"
                              onClick={() => setRollbackNode(currentNode.yesId!)}
                              className="flex-1 py-2 rounded-lg text-xs font-bold border bg-status-error/10 text-status-error border-status-error/30 hover:bg-status-error/20 transition-colors max-md:min-h-touch"
                            >
                              Yes
                            </Button>
                          )}
                          {currentNode.noId && (
                            <Button
                              variant="ghost"
                              onClick={() => setRollbackNode(currentNode.noId!)}
                              className="flex-1 py-2 rounded-lg text-xs font-bold border bg-muted text-foreground border-border hover:border-primary/50 transition-colors max-md:min-h-touch"
                            >
                              No
                            </Button>
                          )}
                        </div>
                      </>
                    ) : (
                      <div
                        className={`rounded-lg p-3 border ${
                          currentNode.severity === 'critical'
                            ? 'bg-status-error/10 border-status-error/20'
                            : currentNode.severity === 'warning'
                              ? 'bg-status-warning/10 border-status-warning/20'
                              : 'bg-status-success/10 border-status-success/20'
                        }`}
                      >
                        <p className="text-xs text-foreground">{currentNode.action}</p>
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      onClick={() => setRollbackNode('start')}
                      className="text-xs text-primary underline underline-offset-2 hover:opacity-80 max-md:min-h-touch"
                    >
                      Start over
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </Expander>
      </div>

      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <p className="text-xs text-muted-foreground">
          <strong>Timeline guidance:</strong> Phase 2 (TLS key exchange) addresses HNDL exposure;
          Phase 1 (root CA) addresses future forgery. Start both first, side by side, regardless of
          CRQC timeline uncertainty. Phases 3–5 can run over a longer period, but begin planning
          them alongside Phase 1 to avoid a bottleneck at the artifact signing step.
        </p>
      </div>
    </div>
  )
}
