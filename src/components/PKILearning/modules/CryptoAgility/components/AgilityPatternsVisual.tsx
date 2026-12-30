// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const AgilityPatternsVisual: FC = () => (
  <TrustBoundaryMap
    title="Three Macro-Patterns of Crypto Agility & What Still Leaks Across"
    description="Switch between Provider API, Service Mesh / Sidecar Proxy, and Externalized Crypto Service (KMS) to compare trust boundaries, algorithm-swap blast radius, and residual changes."
    variantLabel="Agility macro-pattern"
    variants={[
      {
        id: 'provider',
        label: '1. Provider / Library API',
        summary:
          'Application code calls a stable envelope API (JCA, OpenSSL EVP, Windows CNG) while the underlying provider swaps classical for PQC algorithms via configuration.',
        zones: [
          {
            id: 'app',
            label: 'Application Process',
            kind: 'boundary',
            nodes: [
              {
                id: 'app-code',
                label: 'App Code (EVP / JCA / CNG)',
                badge: 'Algorithm-agnostic',
                tone: 'info',
                detail:
                  'Avoids hardcoded RSA_* / EC_* calls; requests named algorithms from configuration.',
                risk: 'Still affected by larger PQC key/signature buffers, certificate sizes, and stored-data formats.',
              },
            ],
          },
          {
            id: 'provider-layer',
            label: 'Pluggable Crypto Provider',
            kind: 'protected',
            nodes: [
              {
                id: 'prov',
                label: 'OpenSSL 3.5+ / Bouncy Castle / KSP',
                badge: 'Config-swappable',
                tone: 'ok',
                detail: 'Swaps implementations per application without rewriting business logic.',
                risk: 'Must be updated and verified per runtime fleet (each app links its own provider version).',
              },
            ],
          },
          {
            id: 'hw',
            label: 'Optional Token / HSM',
            kind: 'external',
            nodes: [
              {
                id: 'pkcs11',
                label: 'PKCS#11 v3.2 / Hardware Boundary',
                sublabel: 'Opaque key handles',
                tone: 'neutral',
                detail: 'Protects private keys in hardware when backed by an HSM or TPM.',
              },
            ],
          },
        ],
        flows: [
          {
            id: 'f-prov',
            fromLabel: 'App Code',
            toLabel: 'Provider',
            label: 'Algorithm selected by config, not hardcoded',
            tone: 'info',
          },
        ],
      },
      {
        id: 'mesh',
        label: '2. Service Mesh / Sidecar Proxy',
        summary:
          'Data-in-transit mTLS is offloaded to an infrastructure proxy (Envoy / Istio), enabling fleet-wide hybrid PQC rollout without modifying application code.',
        zones: [
          {
            id: 'pod-app',
            label: 'Application Container',
            kind: 'boundary',
            nodes: [
              {
                id: 'plain-app',
                label: 'App (Loopback Plaintext)',
                badge: 'Zero crypto code',
                tone: 'ok',
                detail: 'Talks over pod-local loopback to its sidecar proxy.',
                risk: 'Only covers transport (mTLS); does not migrate app-level JWT signing, DB column encryption, or code signing.',
              },
            ],
          },
          {
            id: 'sidecar',
            label: 'Sidecar Proxy (Envoy / Istio)',
            kind: 'protected',
            nodes: [
              {
                id: 'envoy',
                label: 'TLS 1.3 Hybrid Terminator',
                badge: 'Central policy',
                tone: 'info',
                sublabel: 'X25519MLKEM768 + automated cert rotation',
                detail:
                  'Upgrading the sidecar image rolls out hybrid PQC across hundreds of microservices simultaneously.',
                risk: 'Adds proxy hop latency and memory footprint for larger PQC handshakes and certificates.',
              },
            ],
          },
          {
            id: 'net',
            label: 'Cluster / External Network',
            kind: 'untrusted',
            nodes: [
              {
                id: 'wire',
                label: 'PQC-Protected Network Wire',
                badge: 'HNDL defended',
                tone: 'ok',
                detail: 'All inter-service traffic crosses the network under hybrid TLS 1.3.',
              },
            ],
          },
        ],
      },
      {
        id: 'service',
        label: '3. Externalized Crypto Service / KMS',
        summary:
          'Signing, wrapping, and key lifecycle run in a central KMS or crypto microservice behind a versioned API, isolating hardware and compliance updates from callers.',
        zones: [
          {
            id: 'callers',
            label: 'Distributed Callers',
            kind: 'untrusted',
            nodes: [
              {
                id: 'ms',
                label: 'Apps / CI Runners / Workloads',
                badge: 'API clients',
                tone: 'info',
                detail: 'Send sign/wrap requests over authenticated REST, gRPC, or KMIP.',
                risk: 'Caller IAM tokens and key policies become the primary attack surface.',
              },
            ],
          },
          {
            id: 'crypto-svc',
            label: 'Central Crypto / KMS Plane',
            kind: 'protected',
            nodes: [
              {
                id: 'kms-api',
                label: 'Policy Engine + Versioned Envelope',
                badge: 'Single upgrade point',
                tone: 'ok',
                detail:
                  'Centralizes algorithm policy, audit logs, key rotation, and hybrid wrapping formats.',
                risk: 'Network round-trip latency and availability dependency; unsuitable for ultra-low-latency per-packet ops.',
              },
            ],
          },
          {
            id: 'hsm-back',
            label: 'Certified HSM Backend',
            kind: 'protected',
            nodes: [
              {
                id: 'hsm-root',
                label: 'FIPS 140-3 Hardware Root',
                sublabel: 'ML-KEM / ML-DSA keys stay inside',
                tone: 'ok',
                detail: 'Private keys never leave the hardware security boundary.',
              },
            ],
          },
        ],
      },
    ]}
    source="NIST CSWP 39-upd1 (Considerations for Achieving Crypto Agility)"
  />
)
