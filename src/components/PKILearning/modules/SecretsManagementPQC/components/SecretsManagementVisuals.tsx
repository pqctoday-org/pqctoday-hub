// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProtocolSequenceDiagram,
  TrustBoundaryMap,
  type ProtocolSequenceActor,
  type ProtocolSequenceMessage,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { SECRET_CATEGORIES, VAULT_TRANSIT_SCENARIOS } from '../data/secretsConstants'

const VAULT_DYNAMIC_ACTORS: ProtocolSequenceActor[] = [
  { id: 'pod', label: 'App Pod & tmpfs', sublabel: 'Reads /vault/secrets/', tone: 'info' },
  { id: 'agent', label: 'Vault Agent Sidecar', sublabel: 'Authenticates & renews', tone: 'ok' },
  {
    id: 'vault-db',
    label: 'Vault Server & DB Backend',
    sublabel: 'Leases & revokes DB users',
    tone: 'neutral',
  },
]

function buildDynamicSecretMessages(): ProtocolSequenceMessage[] {
  return [
    {
      id: 'dyn-k8s-auth',
      from: 'agent',
      to: 'vault-db',
      label: 'Authenticate via Kubernetes Service Account JWT',
      sublabel:
        'RS256 or ES256 K8s JWT today (Kubernetes 1.38 adds ML-DSA signing behind a feature gate)',
      badge: 'JWT auth',
      tone: 'warn',
      encrypted: true,
      detail:
        'Vault Agent presents the pod’s projected Service Account JWT over TLS. Protect the Vault API channel with hybrid X25519MLKEM768 TLS where your Vault build and listener support it.',
    },
    {
      id: 'dyn-scoped-token',
      from: 'vault-db',
      to: 'agent',
      label: 'Vault issues scoped token (TTL 24 hours)',
      sublabel: 'Token is bound to the application role and specific database path',
      badge: 'Scoped lease',
      tone: 'info',
      encrypted: true,
      detail:
        'Scoping limits what secret paths the sidecar can request; no static long-lived admin credential sits in the pod spec.',
    },
    {
      id: 'dyn-request-creds',
      from: 'agent',
      to: 'vault-db',
      label: 'Request dynamic DB credentials from database secrets engine',
      sublabel: 'Vault connects to the DB backend (use hybrid ML-KEM TLS where supported)',
      badge: 'On-demand',
      tone: 'info',
      encrypted: true,
      detail:
        'Vault generates a unique temporary database username and password for this lease rather than handing out a shared static password.',
    },
    {
      id: 'dyn-return-creds',
      from: 'vault-db',
      to: 'agent',
      label: 'Dynamic DB credentials generated (TTL 8 hours, unique per lease)',
      sublabel: 'Short lease removes later-reuse risk of the credential itself',
      badge: 'TTL 8 hours',
      tone: 'ok',
      encrypted: true,
      detail:
        'Short-lived dynamic credentials expire long before a CRQC arrives; recorded database traffic still requires hybrid post-quantum TLS key exchange.',
    },
    {
      id: 'dyn-tmpfs-render',
      from: 'agent',
      to: 'pod',
      label: 'Render credentials to /vault/secrets/ in-memory tmpfs',
      sublabel: 'Application reads from shared memory volume — never stored in env vars or etcd',
      badge: 'Memory volume',
      tone: 'ok',
      detail:
        'Direct sidecar rendering avoids writing Kubernetes Secret objects into etcd, unlike External Secrets Operator sync.',
    },
    {
      id: 'dyn-revoke',
      from: 'vault-db',
      to: 'vault-db',
      label: 'Lease expires (or pod shuts down with agent-revoke-on-shutdown)',
      sublabel: 'Vault revokes lease → database user dropped automatically',
      phaseDivider: 'Automatic revocation',
      badge: 'Auto-revoked',
      tone: 'critical',
      detail:
        'Automatic revocation eliminates orphaned static credentials without manual rotation scripts.',
    },
  ]
}

function buildSecretsEnvelopeZones(): TrustBoundaryZone[] {
  const dekCategory = SECRET_CATEGORIES.find((c) => c.id === 'encryption-keys')
  const keyWrapScenario = VAULT_TRANSIT_SCENARIOS.find((s) => s.id === 'key-wrapping')
  const symScenario = VAULT_TRANSIT_SCENARIOS.find((s) => s.id === 'symmetric-encrypt')

  return [
    {
      id: 'boundary-sym-kek',
      label: 'Symmetric KMS KEK (AES-256)',
      sublabel: 'AWS Secrets Manager & GCP CMEK symmetric envelope keys',
      badge: 'Already resistant',
      kind: 'protected',
      nodes: [
        {
          id: 'node-sym-kek',
          label: 'Symmetric AES-256 KEK → AES-256-GCM DEK',
          sublabel: symScenario?.classicalMechanism ?? 'AES-256-GCM',
          badge: 'No ML-KEM needed',
          tone: 'ok',
          detail:
            'Shor’s algorithm does not break a symmetric AES-256 KEK. AWS Secrets Manager supports only symmetric encryption KMS keys (secrets are not ML-KEM-encrypted at rest), and GCP CMEK uses symmetric AES-256 Cloud KMS keys.',
          risk: 'Keep key length, IAM access policies, and KMS API transport TLS in view instead of assuming an ML-KEM seal or KEK swap is required.',
        },
      ],
    },
    {
      id: 'boundary-asym-kem',
      label: 'Asymmetric DEK Wrap & App-Side KEM Envelope',
      sublabel: 'RSA-OAEP / ECDH-ES replacement boundary',
      badge: 'Migrate asymmetric step',
      kind: 'boundary',
      nodes: [
        {
          id: 'node-asym-wrap',
          label: 'Asymmetric Key Transport (RSA-OAEP / ECDH-ES)',
          sublabel: keyWrapScenario?.classicalMechanism ?? 'RSA-OAEP-2048',
          badge: 'Quantum-vulnerable',
          tone: 'critical',
          detail:
            dekCategory?.atRestRisk ??
            'DEKs wrapped with RSA-OAEP or ECDH-ES are exposed to offline CRQC decryption if a vault backup is harvested.',
          risk: 'Replace only the asymmetric wrapping step with a KEM-derived wrapping key where the product or application profile supports it.',
        },
        {
          id: 'node-app-kem',
          label: 'App-Side ML-KEM + HKDF + AEAD Envelope',
          sublabel: `${keyWrapScenario?.pqcMechanism ?? 'ML-KEM-768'} → HKDF-SHA256 → AES-256-GCM`,
          badge: 'App-side profile',
          tone: 'info',
          detail:
            'ML-KEM establishes a shared secret rather than encrypting chosen DEK bytes directly; HKDF derives the symmetric key and AEAD seals the payload. Vault KV stores the envelope as opaque data (Vault transit documents no ML-KEM key type).',
        },
      ],
    },
    {
      id: 'boundary-api-tls',
      label: 'API Transport TLS 1.3',
      sublabel: 'Client/Pod ↔ Vault or Cloud KMS / Secrets Manager API',
      badge: 'RFC 10024 · Not HPKE',
      kind: 'external',
      nodes: [
        {
          id: 'node-tls-hybrid',
          label: 'Hybrid TLS 1.3 (X25519MLKEM768)',
          sublabel: 'RFC 10024 NamedGroup 0x11EC (not HPKE RFC 9180)',
          badge: 'Stops transit HNDL',
          tone: 'ok',
          detail:
            'Protects recorded API calls carrying plaintext DEKs or retrieved credentials against harvest-now-decrypt-later. Separate transport key exchange from server certificate authentication.',
          risk: 'Recovering a server certificate’s RSA/ECDSA signing key later enables impersonation, not decryption of recorded TLS 1.3 sessions.',
        },
      ],
    },
    {
      id: 'boundary-k8s-delivery',
      label: 'Kubernetes Secret Delivery',
      sublabel: 'ESO etcd sync vs Vault Agent / CSI memory volume',
      badge: 'Check etcd scope',
      kind: 'boundary',
      nodes: [
        {
          id: 'node-eso-etcd',
          label: 'External Secrets Operator (ESO) Sync',
          sublabel: 'Creates Kubernetes Secret objects stored in etcd',
          badge: 'Lives in etcd',
          tone: 'warn',
          detail:
            'ESO fetches secrets from an external vault and creates Kubernetes Secret objects stored in etcd like any other Secret; enable kube-apiserver KMS v2 encryption-at-rest and RBAC.',
          risk: 'Check your KMS v2 plugin’s documented key types before claiming post-quantum encryption for etcd.',
        },
        {
          id: 'node-agent-csi',
          label: 'Vault Agent Sidecar / Secrets Store CSI Driver',
          sublabel: 'Mounts secrets into pod memory volumes (tmpfs)',
          badge: 'Direct delivery',
          tone: 'info',
          detail:
            'Vault Agent Injector renders secrets into a pod-scoped shared memory volume, and the CSI Driver mounts them directly as a volume (unless Kubernetes Secret sync is explicitly turned on).',
        },
      ],
    },
  ]
}

export const VaultDynamicSecretSequence: FC = () => {
  const messages = useMemo(() => buildDynamicSecretMessages(), [])
  return (
    <ProtocolSequenceDiagram
      title="Dynamic Secret Lease & Automatic Revocation Flow (Vault)"
      description="Traces how Vault Agent authenticates via a Kubernetes Service Account JWT, fetches unique 8-hour database credentials into pod tmpfs, and lets Vault revoke the DB user automatically."
      actors={VAULT_DYNAMIC_ACTORS}
      messages={messages}
      note="Dynamic TTLs remove later-reuse risk of the issued credential itself, while recorded database and Vault API traffic still requires hybrid post-quantum TLS key exchange."
      source="HashiCorp Vault Database Secrets Engine & Kubernetes Agent Injector pattern"
    />
  )
}

export const SecretsEnvelopeBoundaryMap: FC = () => {
  const zones = useMemo(() => buildSecretsEnvelopeZones(), [])
  return (
    <TrustBoundaryMap
      title="Secrets Encryption, Transport, and Kubernetes Delivery Boundaries"
      description="Evaluate each cryptographic boundary separately: symmetric KMS KEKs, asymmetric DEK wraps, hybrid TLS 1.3 API transport (RFC 10024), and Kubernetes delivery into etcd vs pod memory."
      zones={zones}
      crossings={[
        {
          id: 'cross-tls-to-kms',
          from: 'boundary-api-tls',
          to: 'boundary-sym-kek',
          label: 'KMS / Secrets Manager API call over X25519MLKEM768 TLS 1.3',
          tone: 'info',
        },
        {
          id: 'cross-vault-to-k8s',
          from: 'boundary-asym-kem',
          to: 'boundary-k8s-delivery',
          label: 'Secret retrieval into ESO etcd Secret vs Vault Agent tmpfs',
          tone: 'warn',
        },
      ]}
      note="Click any node to inspect what Shor’s algorithm affects and which boundary actually needs a post-quantum upgrade."
      source="SecretsManagementPQC module data (SECRET_CATEGORIES, VAULT_TRANSIT_SCENARIOS), RFC 9846, RFC 10024"
    />
  )
}
