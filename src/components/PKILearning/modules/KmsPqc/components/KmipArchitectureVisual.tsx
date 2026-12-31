// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const KmipArchitectureVisual: FC = () => (
  <TrustBoundaryMap
    title="Multi-Cloud PQC Key Architecture: KMIP Orchestrator & Provider Adapters"
    description="KMIP provides a vendor-neutral key protocol for KMIP-capable HSMs and vaults, while hyperscaler KMS services require provider-specific API adapters behind a unified policy plane. Click any component to inspect its role."
    zones={[
      {
        id: 'workloads',
        label: '1. Calling Workloads',
        sublabel: 'Apps, services, edge',
        kind: 'untrusted',
        nodes: [
          {
            id: 'apps',
            label: 'Applications & Microservices',
            badge: 'REST / gRPC',
            tone: 'info',
            detail: 'Request envelope wrapping, signing, and key rotation via one internal API.',
            risk: 'Authenticate workloads with short-lived identities and least-privilege key scopes.',
          },
          {
            id: 'iot',
            label: 'IoT / Edge Gateways',
            badge: 'Scoped tokens',
            tone: 'neutral',
            detail: 'Consume wrapped DEKs or short-lived certificates from the orchestrator.',
          },
        ],
      },
      {
        id: 'orchestrator',
        label: '2. Enterprise KMS Orchestrator',
        sublabel: 'Unified policy & translation',
        kind: 'boundary',
        nodes: [
          {
            id: 'policy',
            label: 'Central Policy & Rotation Engine',
            badge: 'KMIP + Adapters',
            tone: 'ok',
            detail:
              'Enforces PQC algorithm policy (ML-KEM / ML-DSA), key lifetimes, separation of duties, and centralized audit trails across clouds.',
            risk: 'Cloud providers do not natively expose KMIP; adapter plugins translate policy into AWS, GCP, and Azure KMS APIs.',
          },
        ],
      },
      {
        id: 'backends',
        label: '3. Cryptographic Backends',
        sublabel: 'Key custody & hardware roots',
        kind: 'protected',
        nodes: [
          {
            id: 'cloud-kms',
            label: 'AWS KMS / GCP KMS / Azure Key Vault',
            badge: 'Provider APIs',
            tone: 'info',
            sublabel: 'BYOK / HYOK / EKM',
            detail:
              'Check each cloud region and endpoint for FIPS 140-3 PQC validation scope and hybrid TLS support.',
          },
          {
            id: 'onprem-hsm',
            label: 'On-Premises HSMs (KMIP / PKCS#11 v3.2)',
            badge: 'Native KMIP',
            tone: 'ok',
            sublabel: 'Hardware root of trust',
            detail:
              'Holds root KEKs and non-exportable signing keys inside tamper-resistant boundaries.',
          },
        ],
      },
    ]}
    flows={[
      {
        id: 'f-kmip-1',
        fromLabel: 'Workloads',
        toLabel: 'Orchestrator',
        label: 'REST / gRPC (uniform caller API)',
        tone: 'info',
      },
      {
        id: 'f-kmip-2',
        fromLabel: 'Orchestrator',
        toLabel: 'Backends',
        label: 'Native KMIP (HSMs) + Cloud SDK Adapters (AWS / GCP / Azure)',
        tone: 'ok',
      },
    ]}
    source="OASIS KMIP, PKCS#11 v3.2, Cloud KMS Provider Documentation"
  />
)
