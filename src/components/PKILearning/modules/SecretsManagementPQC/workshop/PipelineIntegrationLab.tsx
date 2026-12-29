// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { CheckCircle, AlertCircle, GitBranch } from 'lucide-react'
import { GITLAB_VAULT_SAMPLE_SETUP, PIPELINE_INTEGRATION_PATTERNS } from '../data/secretsConstants'
import { Button } from '@/components/ui/button'
import { TagChip } from '@/components/grammar'

type TabId = string

export const PipelineIntegrationLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>(PIPELINE_INTEGRATION_PATTERNS[0].id)

  const pattern = PIPELINE_INTEGRATION_PATTERNS.find((p) => p.id === activeTab)!

  return (
    <div className="space-y-6">
      {/* Tab navigation */}
      <div className="flex flex-wrap gap-2">
        {PIPELINE_INTEGRATION_PATTERNS.map((p) => (
          <Button
            variant="ghost"
            key={p.id}
            onClick={() => setActiveTab(p.id)}
            className={`max-md:min-h-touch px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
              activeTab === p.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border text-muted-foreground hover:bg-muted'
            }`}
          >
            {p.tool}
          </Button>
        ))}
      </div>

      {/* Pattern content */}
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h3 className="type-block-title">{pattern.tool}</h3>
            <p className="text-sm text-muted-foreground">{pattern.pattern}</p>
          </div>
          {pattern.pqcReady ? (
            <TagChip className="flex items-center gap-1.5 text-status-success bg-status-success/10 border border-status-success/30 px-3 py-1.5 rounded-lg shrink-0">
              <CheckCircle size={13} />
              PQC Ready
            </TagChip>
          ) : (
            <TagChip className="flex items-center gap-1.5 text-status-warning bg-status-warning/10 border border-status-warning/30 px-3 py-1.5 rounded-lg shrink-0">
              <AlertCircle size={13} />
              PQC Pending
            </TagChip>
          )}
        </div>

        {/* Secret injection */}
        <div className="p-4">
          <div className="type-block-title mb-2">Secret Injection Method</div>
          <p className="text-xs text-muted-foreground">{pattern.secretInjection}</p>
        </div>

        {/* Recommendation */}
        <div className="p-4">
          <div className="flex items-start gap-2">
            <GitBranch size={15} className="text-primary shrink-0 mt-0.5" />
            <div>
              <div className="type-block-title text-primary mb-1">PQC Recommendation</div>
              <p className="text-xs text-muted-foreground">{pattern.recommendation}</p>
            </div>
          </div>
        </div>

        {pattern.id === 'gitlab-ci-tokens' && (
          <div>
            <div className="type-block-title mb-2">Disposable Vault Fixture Setup</div>
            <p className="text-xs text-muted-foreground mb-2">
              This template shows the GitLab issuer/discovery configuration. Run with the fictional
              fixture’s administrator token and an existing KV-v2 mount at secret/. The sample uses
              project 42, the configured GitLab issuer and Vault audience, and a read-only
              secret/data/db policy. Use your own tool configuration and test both allowed and
              denied claims and paths before deployment.
            </p>
            <div className="bg-muted font-mono text-xs rounded-lg p-4 overflow-x-auto border border-border whitespace-pre text-foreground/90 max-h-[400px] overflow-y-auto">
              {GITLAB_VAULT_SAMPLE_SETUP}
            </div>
          </div>
        )}

        {/* Code snippet */}
        <div>
          <div className="type-block-title mb-2">Implementation Example</div>
          <div className="bg-muted font-mono text-xs rounded-lg p-4 overflow-x-auto border border-border whitespace-pre text-foreground/90 max-h-[400px] overflow-y-auto">
            {pattern.codeSnippet}
          </div>
        </div>

        {/* PQC status details */}
        <div className="p-4">
          <div className="type-block-title mb-3">PQC Migration Status</div>
          <div className="space-y-2">
            {[
              {
                label: 'Token Signing Algorithm',
                status:
                  pattern.id === 'kubernetes-vault-agent'
                    ? 'RS256 or ES256 (Kubernetes SA JWTs); Kubernetes 1.38 adds ML-DSA signing behind a feature gate'
                    : pattern.id === 'github-actions-oidc'
                      ? "RS256 (GitHub's OIDC JWTs) → ML-DSA (GitHub roadmap TBD)"
                      : pattern.id === 'gitlab-ci-tokens'
                        ? 'RS256 (GitLab ID tokens); evaluate provider and Vault support before a PQC transition'
                        : 'RS256 (HCP Terraform workload identity token, used for Vault-backed dynamic credentials). The Vault token returned is not a public-key signature.',
                isSafe: false,
              },
              {
                label: 'TLS Channel Security',
                status:
                  'TLS 1.3 uses hybrid ML-KEM (X25519MLKEM768) only when both ends support it. Check each connection.',
                isSafe: false,
              },
              {
                label: 'Secret Encryption at Rest',
                status:
                  'Vault encrypts its storage with AES-256-GCM. No ML-KEM seal is documented; check how your seal protects the root key.',
                isSafe: false,
              },
              {
                label: 'Identity Attestation',
                status:
                  pattern.id === 'kubernetes-vault-agent'
                    ? 'Kubernetes SA JWT + Vault K8s auth → SPIFFE/SPIRE with ML-DSA X.509-SVID (recommended long-term)'
                    : 'OIDC JWT federation → ML-DSA signed OIDC tokens (provider roadmap dependent)',
                isSafe: false,
              },
            ].map(({ label, status, isSafe }) => (
              <div key={label} className="flex items-start gap-2">
                {isSafe ? (
                  <CheckCircle size={12} className="text-status-success shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={12} className="text-status-warning shrink-0 mt-0.5" />
                )}
                <div className="type-small text-muted-foreground">
                  <strong className="text-foreground">{label}:</strong> {status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
