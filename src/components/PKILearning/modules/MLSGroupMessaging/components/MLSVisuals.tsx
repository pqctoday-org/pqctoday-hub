// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  ProtocolSequenceDiagram,
  TrustBoundaryMap,
  type ProtocolSequenceActor,
  type ProtocolSequenceMessage,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { CRYPTO_ROUTING, MLS_CIPHERSUITES } from '../data/mlsData'

const hostFallbackRoutes = CRYPTO_ROUTING.filter((route) => !route.hsmResident)
const tokenRoutes = CRYPTO_ROUTING.filter((route) => route.hsmResident)

const HOST_NODES: TrustBoundaryNode[] = [
  {
    id: 'openmls-group-state',
    label: 'OpenMLS Group State & TreeKEM Ratchet Tree',
    sublabel: 'Epoch secrets, GroupContext, member leaf table',
    badge: 'Host process',
    tone: 'neutral',
    detail:
      'OpenMLS maintains the ratchet tree, proposals, Commit framing, and epoch state inside the application process.',
    risk: 'Compromising host process memory exposes active group state and ratchet-tree secrets.',
  },
  {
    id: 'hpke-ratchet-keys',
    label: 'HPKE Ratchet-Tree Private Keys',
    sublabel: 'Stored by OpenMLS as raw key material in host memory',
    badge: 'Raw bytes in host',
    tone: 'warn',
    detail:
      'Only signature keys are created as PKCS#11 token objects in openmls_pqctoday_crypto. HPKE private keys for ratchet-tree nodes remain in OpenMLS host storage.',
    risk: 'Token-backed signing does not isolate HPKE decryption keys from a host memory snapshot.',
  },
  ...hostFallbackRoutes.map((route, idx) => ({
    id: `host-fallback-${idx}`,
    label: route.op,
    sublabel: route.pkcs11Mechanism,
    badge: 'Software fallback',
    tone: 'warn' as const,
    detail: route.notes,
    risk: 'Executes outside the PKCS#11 token boundary in Rust software.',
  })),
]

const TOKEN_NODES: TrustBoundaryNode[] = tokenRoutes.map((route, idx) => {
  const isSignature = route.op.includes('signature') || route.op.includes('sign')
  const isXWing = route.op.includes('X-Wing')
  return {
    id: `token-route-${idx}`,
    label: route.op,
    sublabel: route.pkcs11Mechanism,
    badge: isSignature ? 'Non-extractable object' : isXWing ? 'Direct engine op' : 'PKCS#11 v3.2',
    tone: isSignature ? 'ok' : isXWing ? 'info' : 'neutral',
    detail: route.notes,
    risk: isSignature
      ? 'Ed25519 and P-256 only; ML-DSA signatures are not yet wired. In this sample, softhsmv3 is an in-process software token rather than isolated hardware.'
      : isXWing
        ? 'ML-KEM-768 + X25519 combiner runs in the softhsmv3 Rust engine; not one of the eleven suites in draft-ietf-mls-pq-ciphersuites-09.'
        : 'Runs through softhsmv3 in the same process in this sample; production hardware isolation must be validated separately.',
  }
})

const PROVIDER_ZONES: TrustBoundaryZone[] = [
  {
    id: 'openmls-host',
    label: 'OpenMLS Host Process',
    sublabel: 'Application memory, ratchet-tree private keys, and software fallback',
    badge: `${HOST_NODES.length} host surfaces`,
    kind: 'boundary',
    nodes: HOST_NODES,
  },
  {
    id: 'pkcs11-token',
    label: 'PKCS#11 v3.2 Token Boundary',
    sublabel:
      'openmls_pqctoday_crypto → softhsmv3 · Ed25519/P-256 non-extractable sigs + X-Wing ops',
    badge: `${TOKEN_NODES.length} routed ops`,
    kind: 'protected',
    nodes: TOKEN_NODES,
  },
]

const PCS_ACTORS: ProtocolSequenceActor[] = [
  {
    id: 'attacker',
    label: 'One-Time Snapshot',
    sublabel: 'Copied Bob’s keys once',
    tone: 'critical',
  },
  {
    id: 'bob',
    label: 'Bob (Compromised Leaf)',
    sublabel: 'Group member',
    tone: 'warn',
  },
  {
    id: 'group',
    label: 'Other Group Members',
    sublabel: 'Active MLS epoch',
    tone: 'ok',
  },
]

const PCS_MESSAGES: ProtocolSequenceMessage[] = [
  {
    id: 'pcs-compromise',
    from: 'bob',
    to: 'attacker',
    label: 'One-time state snapshot',
    sublabel: 'Attacker copies Bob’s leaf private key and direct-path HPKE keys',
    badge: 'Compromise',
    tone: 'critical',
    encrypted: false,
    detail:
      'Models a one-time memory snapshot of Bob’s MLS ratchet-tree secrets (not persistent device control or signature-key theft).',
  },
  {
    id: 'pcs-ordinary-msg',
    from: 'group',
    to: 'bob',
    label: 'Application message (per-leaf hash ratchet)',
    sublabel: 'Deterministic KDF step from the current epoch encryption secret',
    badge: 'No recovery',
    tone: 'warn',
    encrypted: true,
    warning: 'Hash ratchet adds no fresh randomness — attacker derives the same message key',
    rfcRef: 'RFC 9420 §9.1',
    detail:
      'Ordinary application messages step a one-way hash ratchet for forward secrecy only. Because no fresh asymmetric randomness enters the key schedule, an attacker with the current epoch secret can still decrypt them.',
  },
  {
    id: 'pcs-other-commit',
    from: 'group',
    to: 'bob',
    label: 'Commit sent by another member',
    sublabel: 'New path secrets encrypted to resolution covering Bob’s compromised leaf',
    badge: 'No recovery',
    tone: 'warn',
    encrypted: true,
    warning: 'Encrypted to Bob’s compromised leaf key — passive attacker follows the new epoch',
    rfcRef: 'RFC 9420 §12.4',
    detail:
      'Another member’s Commit rotates that sender’s own direct path, but encrypts the new path secrets to Bob’s still-compromised leaf public key. An attacker observing the Commit decrypts the path secret and stays in the group.',
  },
  {
    id: 'pcs-fresh-commit',
    from: 'bob',
    to: 'group',
    label: 'Commit with fresh leaf HPKE key (or committed Update proposal)',
    sublabel: 'Replaces Bob’s leaf and filtered direct path with fresh randomness',
    phaseDivider: 'Recovery begins in new epoch',
    badge: 'Recovery begins',
    tone: 'ok',
    encrypted: true,
    rfcRef: 'RFC 9420 §16.5',
    detail:
      'Bob generates a fresh leaf HPKE key pair whose private key the snapshot attacker never saw. When the group processes Bob’s Commit with a path (or another member’s Commit applying Bob’s Update proposal), the new commit secret locks out the passive snapshot attacker in the next epoch.',
  },
]

export const MLSProviderBoundaryVisual: FC = () => (
  <TrustBoundaryMap
    title="OpenMLS to PKCS#11 v3.2 Provider Trust Boundary"
    description={`Maps all ${CRYPTO_ROUTING.length} OpenMlsCrypto trait operations in openmls_pqctoday_crypto across host process memory and the softhsmv3 token boundary.`}
    zones={PROVIDER_ZONES}
    crossings={[
      {
        id: 'host-to-token',
        from: 'openmls-host',
        to: 'pkcs11-token',
        label: 'OpenMlsCrypto trait calls (PKCS#11 v3.2 & direct softhsmv3 engine)',
        tone: 'info',
      },
      {
        id: 'token-to-host',
        from: 'pkcs11-token',
        to: 'openmls-host',
        label: 'Opaque HsmKeyHandle & outputs (Ed25519/P-256; ML-DSA not yet wired)',
        tone: 'ok',
      },
    ]}
    note="Sample scope: softhsmv3 is a software PKCS#11 module loaded into the same process, so hardware tamper resistance and host isolation are not demonstrated here. Click any component to inspect its custody boundary."
    source={`MLS module data (CRYPTO_ROUTING, ${MLS_CIPHERSUITES.length} catalogued MLS ciphersuite profiles)`}
  />
)

export const MLSPostCompromiseSequenceVisual: FC = () => (
  <ProtocolSequenceDiagram
    title="Conditional Post-Compromise Recovery in TreeKEM"
    description="Traces why ordinary messages and other members’ Commits do not heal a compromised leaf, and which Commit starts recovery in the next epoch."
    actors={PCS_ACTORS}
    messages={PCS_MESSAGES}
    note={`Applies to RFC 9420 TreeKEM across baseline and post-quantum suites (${MLS_CIPHERSUITES.length} catalogued profiles, including draft-ietf-mls-pq-ciphersuites-09 and draft-ietf-mls-combiner-02 (expired, WGLC revival pending)). Recovery assumes a one-time snapshot; persistent device compromise or stolen signature keys remain out of scope.`}
    source="RFC 9420 §§9.1, 12.4, 16.5"
  />
)
