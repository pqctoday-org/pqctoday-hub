// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProtocolSequenceDiagram,
  TrustBoundaryMap,
  type ProtocolSequenceActor,
  type ProtocolSequenceVariant,
  type TrustBoundaryCrossing,
  type TrustBoundaryNode,
  type TrustBoundaryVariant,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { formatBytes } from '@/lib/format/units'
import { AI_PIPELINE_PROFILES } from '../data/aiPipelineData'
import { DELEGATION_CHAIN_TEMPLATES } from '../data/agentAuthData'
import type { AIPipelineProfile, PipelineStageCrypto } from '../data/aiSecurityConstants'

const STAGE_LABEL: Record<PipelineStageCrypto['stage'], string> = {
  ingestion: 'Ingestion',
  preprocessing: 'Preprocessing',
  storage: 'Storage',
  training: 'Training',
  inference: 'Inference',
  output: 'Output',
}

const OP_LABEL: Record<PipelineStageCrypto['operation'], string> = {
  encrypt: 'Encryption',
  sign: 'Signature',
  hash: 'Content Hash',
  'key-wrap': 'Key Wrapping',
  'key-exchange': 'Key Exchange',
  attest: 'TEE Attestation',
}

function stageToNode(profileId: string, stage: PipelineStageCrypto): TrustBoundaryNode {
  const isSign = stage.operation === 'sign'
  const badge = stage.hndlExposure
    ? 'HNDL exposure'
    : isSign
      ? 'Forgery target'
      : stage.quantumVulnerable
        ? 'TEE attestation'
        : 'Hash integrity'
  const tone = stage.hndlExposure
    ? 'critical'
    : isSign
      ? 'info'
      : stage.quantumVulnerable
        ? 'warn'
        : 'ok'

  return {
    id: `${profileId}-${stage.id}`,
    label: `${STAGE_LABEL[stage.stage]}: ${OP_LABEL[stage.operation]}`,
    sublabel: `${stage.classicalAlgorithm} → ${stage.pqcAlgorithm}`,
    badge,
    tone,
    detail: stage.description,
    risk: isSign
      ? `${stage.dataAtRisk}. C2PA 2.5 adds ML-DSA for content provenance; Sigstore marks ML-DSA experimental.`
      : stage.dataAtRisk,
  }
}

function buildProfileVariant(profile: AIPipelineProfile): TrustBoundaryVariant {
  const hndlStages = profile.stages.filter((s) => s.hndlExposure)
  const signStages = profile.stages.filter((s) => !s.hndlExposure && s.operation === 'sign')
  const teeHashStages = profile.stages.filter((s) => !s.hndlExposure && s.operation !== 'sign')

  const hndlZoneId = `${profile.id}-hndl`
  const signZoneId = `${profile.id}-sign`
  const teeHashZoneId = `${profile.id}-tee-hash`

  const zones: TrustBoundaryZone[] = [
    {
      id: hndlZoneId,
      label: 'Confidentiality & HNDL Surfaces',
      sublabel: 'Transit channels and DEK wrapping exposed to harvest-now-decrypt-later',
      badge: `${hndlStages.length} stage${hndlStages.length === 1 ? '' : 's'}`,
      kind: 'untrusted',
      nodes: hndlStages.map((s) => stageToNode(profile.id, s)),
    },
    {
      id: signZoneId,
      label: 'Integrity & Provenance Signatures',
      sublabel: 'Manifest, credential, and checkpoint signatures facing future forgery',
      badge: `${signStages.length} stage${signStages.length === 1 ? '' : 's'}`,
      kind: 'protected',
      nodes: signStages.map((s) => stageToNode(profile.id, s)),
    },
  ]

  if (teeHashStages.length > 0) {
    zones.push({
      id: teeHashZoneId,
      label: 'TEE Attestation & Content Hashing',
      sublabel: 'Hardware enclave verification and SHA-256 deduplication integrity',
      badge: `${teeHashStages.length} stage${teeHashStages.length === 1 ? '' : 's'}`,
      kind: 'boundary',
      nodes: teeHashStages.map((s) => stageToNode(profile.id, s)),
    })
  }

  const crossings: TrustBoundaryCrossing[] = [
    {
      id: `${profile.id}-cross-hndl-sign`,
      from: hndlZoneId,
      to: signZoneId,
      label: 'Protected corpora & outputs bound to signed manifests and checkpoints',
      tone: 'info',
    },
  ]

  if (teeHashStages.length > 0) {
    crossings.push({
      id: `${profile.id}-cross-hndl-tee`,
      from: hndlZoneId,
      to: teeHashZoneId,
      label: 'Confidential workloads enter attested enclaves or hash-verified preprocessing',
      tone: 'warn',
    })
  }

  return {
    id: profile.id,
    label: profile.name,
    summary: `${profile.description} (${profile.stages.length} cryptographic stages partitioned by threat class.)`,
    zones,
    crossings,
  }
}

function buildAiPipelineVariants(): TrustBoundaryVariant[] {
  return AI_PIPELINE_PROFILES.map(buildProfileVariant)
}

const DELEGATION_ACTORS: ProtocolSequenceActor[] = [
  {
    id: 'principal',
    label: 'Human / Principal',
    sublabel: 'Root delegator',
    tone: 'info',
  },
  {
    id: 'coordinator',
    label: 'Coordinator Agent',
    sublabel: 'Scoped delegation hop',
    tone: 'warn',
  },
  {
    id: 'subagent',
    label: 'Task / Sub-Agent',
    sublabel: 'Downstream delegate',
    tone: 'warn',
  },
  {
    id: 'service',
    label: 'Target Service / API',
    sublabel: 'Relying party',
    tone: 'ok',
  },
]

function mapActorSlot(
  label: string,
  index: number,
  totalLinks: number,
  isDestination: boolean
): string {
  const lower = label.toLowerCase()
  if (lower.includes('user') || lower.includes('manager') || lower.includes('director')) {
    return 'principal'
  }
  if (lower.includes('service') || lower.includes('api')) {
    return 'service'
  }
  if (
    lower.includes('coordinator') ||
    lower.includes('trading bot') ||
    (!isDestination && index === 1 && totalLinks === 2) ||
    (isDestination && index === 0)
  ) {
    return 'coordinator'
  }
  return 'subagent'
}

function buildDelegationVariants(): ProtocolSequenceVariant[] {
  return DELEGATION_CHAIN_TEMPLATES.map((tpl) => {
    const totalClassical = tpl.links.reduce((sum, link) => sum + link.tokenSizeClassical, 0)
    const totalPqc = tpl.links.reduce((sum, link) => sum + link.tokenSizePQC, 0)

    return {
      id: tpl.id,
      label: tpl.name,
      summary: `${tpl.description} Summed credential overhead across ${tpl.links.length} hops: ${formatBytes(totalClassical)} classical → ${formatBytes(totalPqc)} PQC (authored sample sizes).`,
      badge: `${tpl.links.length} hops`,
      badgeTone: 'info',
      messages: tpl.links.map((link, idx) => ({
        id: `${tpl.id}-hop-${idx}`,
        from: mapActorSlot(link.from, idx, tpl.links.length, false),
        to: mapActorSlot(link.to, idx, tpl.links.length, true),
        label: `${link.from} → ${link.to}`,
        sublabel: `${link.credentialType} · Classical ${link.signingAlgorithm} (${formatBytes(link.tokenSizeClassical)}) → PQC ML-DSA (${formatBytes(link.tokenSizePQC)})`,
        bytes: formatBytes(link.tokenSizePQC),
        badge: link.credentialType,
        tone: link.quantumVulnerable ? 'warn' : 'ok',
        rfcRef: link.credentialType === 'jwt-dpop' ? 'RFC 9964' : undefined,
        detail: `Sample token growth on this hop: ${formatBytes(link.tokenSizeClassical)} classical to ${formatBytes(link.tokenSizePQC)} PQC. Check proxy and gateway header size limits when carrying chained ML-DSA tokens.`,
      })),
    }
  })
}

export const AiPipelineBoundaryMap: FC = () => {
  const variants = useMemo(() => buildAiPipelineVariants(), [])
  return (
    <TrustBoundaryMap
      title="AI Data Pipeline Cryptographic Trust Boundaries"
      description={`Switch across all ${variants.length} sample AI pipeline profiles to inspect confidentiality (HNDL), integrity/provenance signing, and TEE/hashing stages.`}
      variants={variants}
      variantLabel="AI pipeline profile"
      note="Teaching sample derived from AI_PIPELINE_PROFILES. Distinguish confidentiality exposure (HNDL) from future signature forgery, and verify tool support (C2PA 2.5 vs experimental Sigstore ML-DSA) before migrating."
      source="AISecurityPQC AI_PIPELINE_PROFILES"
    />
  )
}

export const AgentDelegationSequenceVisual: FC = () => {
  const variants = useMemo(() => buildDelegationVariants(), [])
  return (
    <ProtocolSequenceDiagram
      title="Agent Delegation Chains: Classical vs PQC Token Sizes"
      description="Switch across three sample delegation topologies to inspect how credential sizes accumulate hop by hop from classical ECDSA/RSA to ML-DSA."
      actors={DELEGATION_ACTORS}
      variants={variants}
      variantLabel="Delegation chain"
      note="Token sizes are authored sample figures for comparison (ignoring compression and transport headers). Trace your own agent hops and check gateway header budgets."
      source="AISecurityPQC DELEGATION_CHAIN_TEMPLATES & RFC 9964"
    />
  )
}
