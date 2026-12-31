// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProtocolSequenceDiagram,
  TrustBoundaryMap,
  type ProtocolSequenceActor,
  type ProtocolSequenceMessage,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { QKD_DEPLOYMENTS } from '../data/qkdDeployments'

function buildBb84Sequence(): {
  actors: ProtocolSequenceActor[]
  messages: ProtocolSequenceMessage[]
} {
  const actors: ProtocolSequenceActor[] = [
    {
      id: 'alice',
      label: 'Alice (Transmitter)',
      sublabel: 'Random bits & bases',
      tone: 'info',
    },
    {
      id: 'channel',
      label: 'Quantum Channel / Eve',
      sublabel: 'Optical fiber or free space',
      tone: 'warn',
    },
    {
      id: 'bob',
      label: 'Bob + Authenticated Classical Channel',
      sublabel: 'Receiver & post-processing',
      tone: 'ok',
    },
  ]

  const messages: ProtocolSequenceMessage[] = [
    {
      id: 'bb84-send',
      from: 'alice',
      to: 'channel',
      label: '1. Photon bit & basis transmission',
      sublabel: 'Random bit encoded in rectilinear (+) or diagonal (×) basis',
      badge: 'Quantum states',
      tone: 'info',
      detail:
        'Alice prepares single photons in two conjugate bases. By the no-cloning theorem, an eavesdropper cannot copy an unknown quantum state without risking disturbance.',
    },
    {
      id: 'bb84-measure',
      from: 'channel',
      to: 'bob',
      label: '2. Random basis measurement',
      sublabel: 'Bob chooses + or × independently; Eve intercepting injects errors',
      badge: 'Measurement',
      tone: 'warn',
      detail:
        'Matching bases yield deterministic bits; mismatched bases yield random results. Any intercept-resend attempt by Eve in the wrong basis introduces detectable bit errors.',
    },
    {
      id: 'bb84-sift',
      from: 'bob',
      to: 'alice',
      label: '3. Authenticated public basis sifting',
      sublabel:
        'Compare bases only (keep ~50% matching positions) over ML-DSA or PSK authenticated channel',
      phaseDivider: 'Authenticated classical post-processing',
      badge: 'ML-DSA / PSK auth',
      tone: 'ok',
      detail:
        'QKD does not authenticate peers on its own. The classical sifting channel must be authenticated with a pre-shared key or post-quantum signatures (such as ML-DSA) to block a man-in-the-middle impersonator.',
    },
    {
      id: 'bb84-qber',
      from: 'alice',
      to: 'bob',
      label: '4. QBER sample check (~11% idealized abort threshold)',
      sublabel: 'Sacrifice random sifted bits to estimate Quantum Bit Error Rate',
      badge: 'Abort > ~11% QBER',
      tone: 'critical',
      warning: 'Excess error rate may reflect eavesdropping or noise — abort and discard key',
      detail:
        'The ~11% figure is the idealized asymptotic threshold; practical finite-key systems enforce lower abort limits before continuing.',
    },
    {
      id: 'bb84-pa',
      from: 'alice',
      to: 'bob',
      label: '5. Error reconciliation & Toeplitz privacy amplification',
      sublabel: 'Correct residual bit errors and compress key to eliminate Eve’s partial knowledge',
      badge: 'Shared QKD secret',
      tone: 'ok',
      detail:
        'Reconciliation leaks parity information that privacy amplification (universal hashing such as Toeplitz extraction) removes by shortening the final shared key.',
    },
  ]

  return { actors, messages }
}

function buildHybridRelayZones(): {
  zones: TrustBoundaryZone[]
  deploymentSummary: string
} {
  const fiberCount = QKD_DEPLOYMENTS.filter((d) => d.technology === 'Fiber').length
  const satelliteCount = QKD_DEPLOYMENTS.filter((d) => d.technology === 'Satellite').length
  const freeSpaceCount = QKD_DEPLOYMENTS.filter((d) => d.technology === 'Free-Space').length
  const hybridCount = QKD_DEPLOYMENTS.filter((d) => d.technology === 'Hybrid').length

  const zones: TrustBoundaryZone[] = [
    {
      id: 'qkd-endpoint',
      label: 'Endpoint A / B Protected Boundary',
      sublabel: 'QKD + ML-KEM intake, HSM wrapping, and hybrid KDF',
      badge: '2 endpoint controls',
      kind: 'protected',
      nodes: [
        {
          id: 'qkd-ep-intake',
          label: 'QKD + ML-KEM-768 Key Combiner',
          sublabel: 'HKDF-Extract(QKD secret || ML-KEM-768 secret)',
          badge: 'Defense in depth',
          tone: 'ok',
          detail:
            'Combines the physical-layer QKD key with an algorithmic ML-KEM-768 shared secret so confidentiality holds as long as either mechanism remains unbroken.',
          risk: 'Using the combined key with AES gives computational security at the AES layer, not one-time-pad information-theoretic security.',
        },
        {
          id: 'qkd-ep-hsm',
          label: 'HSM C_UnwrapKey & SP 800-108 KDF',
          sublabel: 'Tamper-resistant key import, session derivation, and rotation',
          badge: 'PKCS#11 boundary',
          tone: 'info',
          detail:
            'Importing QKD key material under a wrapping key via C_UnwrapKey avoids exposing plaintext key bytes in application memory before NIST SP 800-108 counter-mode session derivation.',
          risk: 'Using C_CreateObject passes raw key bytes through host application memory.',
        },
      ],
    },
    {
      id: 'qkd-quantum-links',
      label: 'Quantum Channel & Relay Exposure',
      sublabel: 'Physical photon transport constraints across fiber, relays, and satellites',
      badge: '3 link architectures',
      kind: 'untrusted',
      nodes: [
        {
          id: 'qkd-link-fiber',
          label: 'Direct Fiber Link (~100–150 km)',
          sublabel: `${fiberCount} catalogued fiber deployments`,
          badge: 'No relay needed',
          tone: 'info',
          detail:
            'Exponential photon attenuation in optical fiber limits commercial single-span links to roughly 100–150 km.',
          risk: 'Requires dedicated dark fiber or carefully engineered co-propagation and specialized single-photon detectors.',
        },
        {
          id: 'qkd-link-relay',
          label: 'Trusted Relay Nodes (Long-Haul Fiber)',
          sublabel: 'Hop-by-hop key decryption and re-encryption',
          badge: 'Plaintext exposure',
          tone: 'critical',
          detail:
            'Extends terrestrial QKD past 150 km by chaining independent links through intermediate relay stations.',
          risk: 'A compromised trusted relay exposes every QKD key passing through it in plaintext — breaking end-to-end physical security unless combined with independent end-to-end PQC.',
        },
        {
          id: 'qkd-link-sat',
          label: 'Entanglement-Based Satellite Link',
          sublabel: `${satelliteCount} satellite, ${freeSpaceCount} free-space + ${hybridCount} hybrid catalogued programs`,
          badge: 'No key on satellite',
          tone: 'ok',
          detail:
            'Distributes entangled photon pairs to two ground stations so the secret arises only upon ground measurement, avoiding trusted-node exposure on the spacecraft.',
          risk: 'Constrained to short low-Earth-orbit passes, clear skies, and low key rates.',
        },
      ],
    },
    {
      id: 'qkd-classical-channel',
      label: 'Authenticated Classical Channel',
      sublabel: 'Parallel post-quantum KEM and sifting authentication',
      badge: '1 classical path',
      kind: 'boundary',
      nodes: [
        {
          id: 'qkd-cls-mlkem',
          label: 'ML-KEM-768 + Authenticated Post-Processing',
          sublabel: 'Standard IP network carrying ML-KEM-768 ciphertext and authenticated sifting',
          badge: 'Standard network',
          tone: 'info',
          detail:
            'Runs over existing IP infrastructure to supply the independent ML-KEM-768 secret and authenticate BB84 sifting/reconciliation messages.',
          risk: 'Without authentication (PSK or ML-DSA), an active attacker can split the QKD link via man-in-the-middle.',
        },
      ],
    },
  ]

  return {
    zones,
    deploymentSummary: `${QKD_DEPLOYMENTS.length} documented QKD deployments (${fiberCount} fiber, ${satelliteCount} satellite, ${freeSpaceCount} free-space, ${hybridCount} hybrid)`,
  }
}

export const QkdBb84SequenceVisual: FC = () => {
  const { actors, messages } = useMemo(() => buildBb84Sequence(), [])
  return (
    <ProtocolSequenceDiagram
      title="BB84 Quantum Key Distribution & Authenticated Post-Processing"
      description="Traces single-photon transmission, random measurement, authenticated basis sifting, QBER eavesdropper detection, and Toeplitz privacy amplification."
      actors={actors}
      messages={messages}
      note="The ~11% QBER threshold reflects the idealized asymptotic BB84 analysis; real systems enforce lower finite-key limits and require an authenticated classical channel to prevent MITM."
      source="BB84 (Bennett & Brassard, 1984) & QKD module post-processing model"
    />
  )
}

export const QkdHybridRelayBoundaryVisual: FC = () => {
  const { zones, deploymentSummary } = useMemo(() => buildHybridRelayZones(), [])
  return (
    <TrustBoundaryMap
      title="Hybrid QKD + ML-KEM-768 Trust Boundaries & Relay Exposure"
      description="Compares endpoint HSM key combining against quantum-channel distance limits, trusted-relay plaintext exposure, and authenticated classical ML-KEM-768."
      zones={zones}
      crossings={[
        {
          id: 'qkd-cross-quantum',
          from: 'qkd-quantum-links',
          to: 'qkd-endpoint',
          label: 'QKD secret (BB84) → HSM C_UnwrapKey',
          tone: 'info',
        },
        {
          id: 'qkd-cross-classical',
          from: 'qkd-classical-channel',
          to: 'qkd-endpoint',
          label: 'ML-KEM-768 secret → HKDF-Extract hybrid key',
          tone: 'ok',
        },
      ]}
      note={`Combining QKD with ML-KEM-768 via HKDF-Extract preserves security even if a trusted relay or one key source is compromised. Reference catalogue: ${deploymentSummary}.`}
      source="QKD module QKD_DEPLOYMENTS & NIST SP 800-108 / HKDF hybrid pattern"
    />
  )
}
