// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryNode,
  type TrustBoundaryVariant,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import type { ChipTone } from '@/components/grammar/chipRegistry'
import {
  CLOUD_WORKLOAD_SURFACES,
  CUTOVER_FAILURE_MODES,
  type CloudWorkloadSurface,
  type ControlOwner,
} from '../data/cloudPqcData'

function urgencyTone(urgency: CloudWorkloadSurface['hndlUrgency']): ChipTone {
  if (urgency === 'high') return 'critical'
  if (urgency === 'medium') return 'warn'
  return 'info'
}

function surfaceToNode(surface: CloudWorkloadSurface): TrustBoundaryNode {
  const isStorage = surface.id === 'object-storage'
  return {
    id: surface.id,
    label: isStorage ? 'Object Storage & Archiving Service (Business Service)' : surface.layer,
    sublabel: isStorage ? `Protects: ${surface.protectedAsset}` : surface.serviceExample,
    badge: isStorage ? 'Service ≠ Asset' : `HNDL: ${surface.hndlUrgency}`,
    tone: urgencyTone(surface.hndlUrgency),
    detail: `Protected asset: ${surface.protectedAsset}. Mechanism: ${surface.cryptoMechanism}. Evidence: ${surface.verificationEvidence}`,
    risk: surface.commonMistake,
  }
}

function buildSharedResponsibilityZones(): TrustBoundaryZone[] {
  const byOwner = (owner: ControlOwner) =>
    CLOUD_WORKLOAD_SURFACES.filter((s) => s.owner === owner).map(surfaceToNode)

  return [
    {
      id: 'customer-controlled',
      label: 'Customer-Controlled',
      sublabel: 'Customer configures TLS policies, ingress, and client SDK groups',
      badge: `${byOwner('customer').length} surface`,
      kind: 'protected',
      nodes: byOwner('customer'),
    },
    {
      id: 'shared-configuration',
      label: 'Shared Configuration',
      sublabel:
        'Provider supplies PQC mechanisms; customer selects policies, keys, and checks both legs',
      badge: `${byOwner('shared').length} surfaces`,
      kind: 'boundary',
      nodes: [
        ...byOwner('shared'),
        {
          id: 'protected-long-lived-records',
          label: 'Long-Lived Encrypted Records (Protected Asset)',
          sublabel:
            'Financial, health, and legal archives retained 7–30+ years inside the archiving service',
          badge: 'Protected asset',
          tone: 'warn',
          detail:
            'The records themselves are the protected asset — distinct from the Object Storage & Archiving Service that stores them. AES-256 at rest resists Shor, but upload and retrieval streams still require verified hybrid PQ TLS.',
          risk: 'Treating the records as the service or assuming AES-256 at rest protects records captured in transit over classical TLS.',
        },
      ],
    },
    {
      id: 'provider-controlled',
      label: 'Provider-Controlled',
      sublabel: 'Vendor manages TLS termination, IdP signing keys, and subprocessors',
      badge: `${byOwner('provider').length} surfaces`,
      kind: 'external',
      nodes: byOwner('provider'),
    },
  ]
}

function buildCutoverBoundaryZones(): TrustBoundaryZone[] {
  const byId = (id: string) => CUTOVER_FAILURE_MODES.find((m) => m.id === id)
  const middlebox = byId('middlebox-truncation')
  const edgeOrigin = byId('edge-origin-mismatch')
  const rsaByok = byId('rsa-byok-constraint')
  const fipsHist = byId('fips-140-2-historical')

  return [
    {
      id: 'edge-ingress-zone',
      label: 'Client & Edge Inspection Path',
      sublabel: 'Multi-segment X25519MLKEM768 ClientHello traversal',
      badge: 'RFC 10024 · 0x11EC',
      kind: 'external',
      nodes: [
        {
          id: 'cutover-middlebox',
          label: middlebox?.title ?? 'Middlebox ClientHello Truncation',
          sublabel: middlebox?.layer ?? 'Edge / WAF / Enterprise Proxy',
          badge: 'High severity',
          tone: 'critical',
          detail: middlebox?.mitigation ?? 'Run canary probes across inline WAF/proxy paths.',
          risk: middlebox?.rootCause,
        },
      ],
    },
    {
      id: 'cdn-origin-zone',
      label: 'CDN-to-Origin TLS Boundary',
      sublabel: 'Independent outer and inner TLS negotiation legs',
      badge: 'Verify both legs',
      kind: 'boundary',
      nodes: [
        {
          id: 'cutover-edge-origin',
          label: edgeOrigin?.title ?? 'Edge-Leg Hybrid vs. Origin-Leg Classical Mismatch',
          sublabel: edgeOrigin?.layer ?? 'CDN → Origin Load Balancer',
          badge: 'High severity',
          tone: 'critical',
          detail: edgeOrigin?.mitigation ?? 'Record edge and origin legs separately in CBOM.',
          risk: edgeOrigin?.rootCause,
        },
      ],
    },
    {
      id: 'kms-byok-zone',
      label: 'Cloud KMS, BYOK & CMVP Boundary',
      sublabel: 'Key import wrapping and active FIPS 140-3 module validation',
      badge: 'KMS / HSM',
      kind: 'protected',
      nodes: [
        {
          id: 'cutover-rsa-byok',
          label: rsaByok?.title ?? 'RSA-Only BYOK Import Boundary',
          sublabel: rsaByok?.layer ?? 'On-Prem HSM → Cloud KMS',
          badge: 'Medium severity',
          tone: 'warn',
          detail: rsaByok?.mitigation ?? 'Document TLS transport separately from RSA BYOK wrap.',
          risk: rsaByok?.rootCause,
        },
        {
          id: 'cutover-fips-hist',
          label: fipsHist?.title ?? 'FIPS 140-2 Historical Transition',
          sublabel: fipsHist?.layer ?? 'Cloud KMS / HSM Compliance',
          badge: 'Sept 2026 shift',
          tone: 'warn',
          detail: fipsHist?.mitigation ?? 'Map endpoints to active FIPS 140-3 CMVP certificates.',
          risk: fipsHist?.rootCause,
        },
      ],
    },
  ]
}

function buildCloudBoundaryVariants(): TrustBoundaryVariant[] {
  return [
    {
      id: 'shared-responsibility',
      label: 'Shared-Responsibility Surfaces',
      summary:
        'Splits cloud PQC controls across Customer-Controlled, Shared Configuration, and Provider-Controlled boundaries, keeping the Object Storage & Archiving Service distinct from the long-lived encrypted records it protects.',
      zones: buildSharedResponsibilityZones(),
      crossings: [
        {
          id: 'cross-edge-origin',
          from: 'customer-controlled',
          to: 'shared-configuration',
          label: 'Client SDK / API Gateway → Edge & KMS (TLS 1.3 X25519MLKEM768)',
          tone: 'info',
        },
        {
          id: 'cross-saas-evidence',
          from: 'shared-configuration',
          to: 'provider-controlled',
          label: 'Federation tokens, BYOK boundaries & SaaS evidence requests',
          tone: 'warn',
        },
      ],
    },
    {
      id: 'cutover-boundaries',
      label: 'Edge-to-Origin TLS & BYOK Cutover Boundaries',
      summary:
        'Maps the four primary cloud PQC cutover failure boundaries: multi-segment ClientHello middleboxes, independent CDN-to-origin TLS legs, classical RSA BYOK import wrapping, and Historical FIPS 140-2 certificates.',
      zones: buildCutoverBoundaryZones(),
      crossings: [
        {
          id: 'cross-ch-split',
          from: 'edge-ingress-zone',
          to: 'cdn-origin-zone',
          label: 'ClientHello (~1,216 B key_share) → Edge TLS termination',
          tone: 'warn',
        },
        {
          id: 'cross-origin-kms',
          from: 'cdn-origin-zone',
          to: 'kms-byok-zone',
          label: 'Origin leg & KMS API calls (verify tlsDetails.keyExchange + BYOK wrap)',
          tone: 'info',
        },
      ],
    },
  ]
}

function buildCloudEvidenceRungs(): ClaimLadderRung[] {
  return [
    {
      id: 'rung-marketing',
      rungNumber: 1,
      label: 'Vendor Marketing / Unanswered Questionnaire',
      badge: 'Unverified gap',
      tone: 'critical',
      proves:
        'Only that a vendor published a general quantum-readiness statement or has not yet answered scoped evidence questions.',
      doesNotProve:
        'Does not prove negotiated TLS groups, KMS key types, BYOK coverage of backups/logs, or active FIPS 140-3 module validation. Unanswered items remain Unverified / Evidence Gap — never low risk.',
      checkHow:
        'Log the tenant as Unverified / Evidence Gap in your CBOM and issue scoped technical evidence requests paired with independent endpoint probes.',
    },
    {
      id: 'rung-iac-posture',
      rungNumber: 2,
      label: 'Static IaC / Posture Scan',
      badge: 'Config intent',
      tone: 'warn',
      proves:
        'That Terraform/CloudFormation templates, AWS Config, Azure Policy, or GCP Org Policy declare post-quantum TLS policies and approved KMS key specs in code.',
      doesNotProve:
        'Does not prove that live clients negotiate X25519MLKEM768 over the wire, that CDN-to-origin legs use hybrid groups, or that inline middleboxes pass multi-segment ClientHello packets.',
      checkHow:
        'Inspect exported policy definitions (for example ALB security policy names, GCP SSL policy postQuantumKeyExchange, and IAM kms:KeySpec guardrails), then corroborate with live runtime telemetry.',
    },
    {
      id: 'rung-live-probe',
      rungNumber: 3,
      label: 'Live Endpoint Handshake Probe (0x11EC) & CloudTrail tlsDetails.keyExchange',
      badge: 'Runtime transport',
      tone: 'info',
      proves:
        'That a specific tested endpoint negotiated TLS 1.3 hybrid key exchange X25519MLKEM768 (IANA 0x11EC) at probe time, and that logged AWS KMS API calls used hybrid key exchange in transit.',
      doesNotProve:
        'Does not verify untested origin pools, backend hops, BYOK import wrapping algorithms (AWS/Azure remain RSA), or CMVP module validation of cloud HSMs.',
      checkHow:
        'Run openssl s_client -connect <endpoint>:443 -tls1_3 -groups X25519MLKEM768:X25519 -brief on each public hostname and audit CloudTrail tlsDetails.keyExchange plus origin ALB logs.',
    },
    {
      id: 'rung-cmvp-attestation',
      rungNumber: 4,
      label: 'Active FIPS 140-3 CMVP Cert + Scoped BYOK/Subprocessor Attestation',
      badge: 'Scoped assurance',
      tone: 'ok',
      proves:
        'That named cryptographic modules hold active FIPS 140-3 CMVP certificates (not Historical FIPS 140-2 entries) and that BYOK scope, wrapping mechanics, and critical fourth-party subprocessors are contractually documented.',
      doesNotProve:
        'Does not permanently freeze cloud posture or verify an unlisted algorithm (for example, check the Security Policy rather than assuming every algorithm in FIPS mode is CMVP-approved).',
      checkHow:
        'Cross-check CMVP certificate numbers and Security Policies on NIST CSRC, inspect GetParametersForImport or GCP import-job metadata, and wire continuous multi-account drift alerts.',
    },
  ]
}

export const CloudSharedResponsibilityMap: FC = () => {
  const variants = useMemo(() => buildCloudBoundaryVariants(), [])
  return (
    <TrustBoundaryMap
      title="Cloud PQC Shared-Responsibility & Cutover Trust Boundaries"
      description="Switch views to compare control ownership (separating business services from protected assets) against the four cloud PQC cutover failure boundaries."
      variants={variants}
      variantLabel="Cloud boundary view"
      note="Fictional multi-cloud reference map. Confirm live regional availability, origin-leg TLS policies, and BYOK import constraints directly in your own cloud accounts."
      source="CloudPqc module data (CLOUD_WORKLOAD_SURFACES, CUTOVER_FAILURE_MODES), RFC 9846, RFC 10024"
    />
  )
}

export const CloudEvidenceLadderVisual: FC = () => {
  const rungs = useMemo(() => buildCloudEvidenceRungs(), [])
  return (
    <ClaimScopeLadder
      title="Cloud & SaaS PQC Evidence Scope Ladder"
      description="Select each rung to distinguish unverified vendor claims and static IaC posture scans from live 0x11EC runtime telemetry and scoped CMVP/BYOK attestation."
      rungs={rungs}
      defaultSelectedId="rung-live-probe"
      note="Unknown or unanswered SaaS vendor responses remain Unverified / Evidence Gap — never low exposure."
      source="NIST IR 8547, RFC 10024, FIPS 140-3 CMVP, CloudPqc governance model"
    />
  )
}
