// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { PIPELINE_STAGES } from '../data/pipelineStagesData'
import { POLICY_RULES } from '../data/policyRulesData'

const CONTAINER_SIGNING_ASSET_IDS = new Set([
  'sign-image-key',
  'sign-sbom',
  'sign-provenance',
  'reg-manifest-sig',
])

function buildPipelineBoundaryZones(): {
  zones: TrustBoundaryZone[]
  totalAssets: number
} {
  const flattened = PIPELINE_STAGES.flatMap((stage) =>
    stage.cryptoAssets.map((asset) => ({ stageLabel: stage.label, asset }))
  )

  const hndlNodes: TrustBoundaryNode[] = flattened
    .filter(({ asset }) => asset.type === 'tls-session')
    .map(({ stageLabel, asset }) => ({
      id: `pe-hndl-${asset.id}`,
      label: asset.name,
      sublabel: `${stageLabel} · ${asset.keySize} → ${asset.pqcReplacement}`,
      badge: `HNDL: ${asset.hndlRisk}`,
      tone: asset.hndlRisk === 'high' ? 'critical' : 'warn',
      detail: asset.notes,
      risk: `Exposure window: ${asset.exposureWindow}. Upgrade TLS key exchange to X25519MLKEM768 first.`,
    }))

  const controlPlaneNodes: TrustBoundaryNode[] = flattened
    .filter(({ asset }) => asset.type === 'certificate' || asset.type === 'token')
    .map(({ stageLabel, asset }) => ({
      id: `pe-cp-${asset.id}`,
      label: asset.name,
      sublabel: `${stageLabel} · ${asset.keySize} → ${asset.pqcReplacement}`,
      badge: asset.type === 'token' ? 'OIDC token' : 'Control-plane cert',
      tone: 'info',
      detail: asset.notes,
      risk: `Exposure window: ${asset.exposureWindow}.`,
    }))

  const signingNodes: TrustBoundaryNode[] = flattened
    .filter(({ asset }) => asset.type === 'signing-key')
    .map(({ stageLabel, asset }) => ({
      id: `pe-sig-${asset.id}`,
      label: asset.name,
      sublabel: `${stageLabel} · ${asset.keySize} → ${asset.pqcReplacement}`,
      badge: 'Forgery risk',
      tone: 'warn',
      detail: asset.notes,
      risk: CONTAINER_SIGNING_ASSET_IDS.has(asset.id)
        ? `Exposure window: ${asset.exposureWindow}. Cosign/Sigstore marks ML-DSA experimental and Notation ML-DSA support remains unconfirmed; verify tool releases before enforcing admission denial.`
        : `Exposure window: ${asset.exposureWindow}.`,
    }))

  const symmetricNodes: TrustBoundaryNode[] = flattened
    .filter(({ asset }) => !asset.quantumVulnerable)
    .map(({ stageLabel, asset }) => ({
      id: `pe-sym-${asset.id}`,
      label: asset.name,
      sublabel: `${stageLabel} · ${asset.keySize}`,
      badge: 'Symmetric MAC',
      tone: 'ok',
      detail: asset.notes,
      risk: 'Not broken by Shor’s algorithm; verify secret entropy, storage controls, and tag truncation policy.',
    }))

  const zones: TrustBoundaryZone[] = [
    {
      id: 'pe-zone-hndl',
      label: 'High-HNDL Pipeline Transport Channels',
      sublabel: 'Vault mTLS, registry auth TLS, and service mesh mTLS → X25519MLKEM768',
      badge: `${hndlNodes.length} transport assets`,
      kind: 'untrusted',
      nodes: hndlNodes,
    },
    {
      id: 'pe-zone-control-plane',
      label: 'Control-Plane Certificates & OIDC Tokens',
      sublabel: 'CI/CD OIDC JWTs, registry/apiserver/webhook TLS certs, and cert-manager',
      badge: `${controlPlaneNodes.length} identity assets`,
      kind: 'boundary',
      nodes: controlPlaneNodes,
    },
    {
      id: 'pe-zone-signing',
      label: 'Long-Lived Code, Image & Provenance Signatures',
      sublabel: 'Git commits, SSH deploy keys, OCI images, SBOMs, SLSA & Helm charts',
      badge: `${signingNodes.length} signature assets`,
      kind: 'boundary',
      nodes: signingNodes,
    },
    {
      id: 'pe-zone-symmetric',
      label: 'Symmetric Webhook Secrets',
      sublabel: 'HMAC-SHA-256 webhook authentication',
      badge: `${symmetricNodes.length} symmetric asset${symmetricNodes.length === 1 ? '' : 's'}`,
      kind: 'protected',
      nodes: symmetricNodes,
    },
  ]

  return { zones, totalAssets: flattened.length }
}

function buildPlatformEvidenceRungs(): ClaimLadderRung[] {
  const staticRuleCount = POLICY_RULES.filter(
    (r) => r.id === 'opa-cert-algo' || r.id === 'kyverno-tls-cipher' || r.id === 'opa-helm-sig'
  ).length
  const provenanceRule = POLICY_RULES.find((r) => r.id === 'opa-slsa-level')

  return [
    {
      id: 'pe-rung-exporter',
      rungNumber: 1,
      label: 'Exporter Readiness / Expiry Metric',
      badge: 'Lifecycle signal only',
      tone: 'warn',
      proves:
        'Whether a certificate object is marked ready or approaching expiry inside the monitored namespace.',
      doesNotProve:
        'Which public-key algorithm or key-exchange group is in use; missing algorithm labels stay Unknown rather than compliant.',
      checkHow:
        'Inspect the exporter schema and verify that algorithm identity is exported separately from certificate readiness and expiry.',
    },
    {
      id: 'pe-rung-iac',
      rungNumber: 2,
      label: 'Static IaC / ConfigMap Policy Match',
      badge: `${staticRuleCount} declarative checks`,
      tone: 'info',
      proves:
        'That submitted manifests, Certificate specs, or controller ConfigMaps declare the intended algorithm or ssl-ecdh-curve list at admission time.',
      doesNotProve:
        'That the issuer actually minted an ML-DSA certificate or that a running proxy negotiated X25519MLKEM768 on live connections.',
      checkHow:
        'Run policies in Audit mode first, inspect PolicyReports, and follow up with runtime verification against the deployed controller build.',
    },
    {
      id: 'pe-rung-provenance',
      rungNumber: 3,
      label: 'Signed Build Provenance Verification',
      badge: 'Cryptographic binding',
      tone: 'info',
      proves:
        provenanceRule?.description ??
        'Cryptographic signature verification of the in-toto statement, SLSA provenance predicate, and artifact digest against a trusted signer.',
      doesNotProve:
        'Unverified Deployment annotations do not prove provenance, and an ECDSA-signed attestation does not establish post-quantum signing.',
      checkHow:
        'Verify the signed bundle and artifact digest cryptographically with your verifier rather than trusting pod or deployment annotations.',
    },
    {
      id: 'pe-rung-runtime',
      rungNumber: 4,
      label: 'Observed Runtime TLS Handshake Telemetry',
      badge: 'Live negotiation evidence',
      tone: 'ok',
      proves:
        'Which cipher suite, negotiated key-exchange group (such as X25519MLKEM768), and peer certificate were actually used on observed connections.',
      doesNotProve:
        'Coverage of unmonitored clusters, sidecars, or bypassed paths where handshake fields were not collected (missing data remains Unknown).',
      checkHow:
        'Capture negotiated groups from your ingress/mesh telemetry or probe with openssl s_client -brief, and confirm collection coverage across namespaces.',
    },
  ]
}

export const CicdPipelineBoundaryMap: FC = () => {
  const { zones, totalAssets } = useMemo(() => buildPipelineBoundaryZones(), [])
  return (
    <TrustBoundaryMap
      title="CI/CD Pipeline Cryptographic Threat Boundaries"
      description={`Groups all ${totalAssets} sample pipeline assets across ${PIPELINE_STAGES.length} delivery stages into transport HNDL channels, control-plane identities, long-lived artifact signatures, and symmetric secrets.`}
      zones={zones}
      crossings={[
        {
          id: 'pe-cross-webhook-cp',
          from: 'pe-zone-symmetric',
          to: 'pe-zone-control-plane',
          label: 'HMAC-verified repository webhooks trigger CI builds & OIDC token issuance',
          tone: 'ok',
        },
        {
          id: 'pe-cross-cp-hndl',
          from: 'pe-zone-control-plane',
          to: 'pe-zone-hndl',
          label:
            'Control-plane certs & OIDC tokens authenticate Vault, registry & mesh TLS sessions',
          tone: 'info',
        },
        {
          id: 'pe-cross-hndl-sig',
          from: 'pe-zone-hndl',
          to: 'pe-zone-signing',
          label: 'Pipeline TLS channels carry signed commits, OCI images, SBOMs & SLSA provenance',
          tone: 'warn',
        },
      ]}
      note="Stages and assets reflect this module’s teaching sample. Confirm actual algorithms in your own cluster with certificate inspection and live handshake checks."
      source="PlatformEngPQC PIPELINE_STAGES"
    />
  )
}

export const PlatformEvidenceLadderVisual: FC = () => {
  const rungs = useMemo(() => buildPlatformEvidenceRungs(), [])
  return (
    <ClaimScopeLadder
      title="Platform Posture & Policy Evidence Ladder"
      description="Separates readiness metrics and declarative IaC matches from verified build provenance and observed runtime TLS handshakes."
      rungs={rungs}
      defaultSelectedId="pe-rung-runtime"
      note="Treat missing algorithm fields or uncollected telemetry as Unknown rather than as proof of either PQC adoption or a downgrade."
      source={`PlatformEngPQC POLICY_RULES (${POLICY_RULES.length} sample policies) & monitoring capability requirements`}
    />
  )
}
