// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProtocolSequenceDiagram,
  TrustBoundaryMap,
  type ProtocolSequenceActor,
  type ProtocolSequenceMessage,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { formatBytes } from '@/lib/format/units'
import { BUS_PROFILES, ECU_ZONES } from '../data/vehicleArchitectureData'
import {
  FRAGMENT_BOUND_BYTES,
  SAMPLE_CHALLENGE_BYTES,
  buildCarKeyFlow,
} from '../data/carKeyProtocolData'
import { AUTOMOTIVE_HSM_TIERS } from '../data/lifecycleComplianceData'

function buildAutomotiveZonalZones(): {
  zones: TrustBoundaryZone[]
  totalZones: number
  totalBuses: number
} {
  const zoneById = (id: (typeof ECU_ZONES)[number]['id']) => ECU_ZONES.find((z) => z.id === id)
  const tierById = (id: string) => AUTOMOTIVE_HSM_TIERS.find((t) => t.id === id)

  const zonalNodes: TrustBoundaryNode[] = (['connectivity', 'infotainment', 'adas'] as const)
    .map((id) => {
      const z = zoneById(id)
      if (!z) return null
      return {
        id: `auto-zonal-${z.id}`,
        label: z.name,
        sublabel: `${z.pqcRecommendation.kem} · ${z.pqcRecommendation.signature}`,
        badge: 'Automotive Ethernet',
        tone: id === 'connectivity' ? ('critical' as const) : ('info' as const),
        detail: `${z.description} Quantum-vulnerable surfaces: ${z.quantumVulnerablePoints.join(', ')}.`,
        risk:
          id === 'connectivity'
            ? 'Telematics TLS sessions face HNDL exposure on classical ECDH key exchange; migrate to RFC 10024 hybrid TLS first.'
            : z.pqcRecommendation.rationale,
      }
    })
    .filter((n): n is NonNullable<typeof n> => n !== null)

  const gwHsm = tierById('gateway-hsm')
  if (gwHsm) {
    zonalNodes.push({
      id: 'auto-zonal-gw-hsm',
      label: gwHsm.name,
      sublabel: gwHsm.pqcSupport,
      badge: 'Gateway HSM',
      tone: 'ok',
      detail: `${gwHsm.location}. Keys: ${gwHsm.keyTypes.join(', ')}.`,
      risk: gwHsm.quantumThreat,
    })
  }

  const tpmTier = tierById('tpm')
  if (tpmTier) {
    zonalNodes.push({
      id: 'auto-zonal-tpm',
      label: tpmTier.name,
      sublabel: tpmTier.pqcSupport,
      badge: 'TPM 2.0',
      tone: 'info',
      detail: `${tpmTier.standard}. Keys: ${tpmTier.keyTypes.join(', ')}.`,
      risk: tpmTier.quantumThreat,
    })
  }

  const busNodes: TrustBoundaryNode[] = (['powertrain', 'chassis', 'body'] as const)
    .map((id) => {
      const z = zoneById(id)
      if (!z) return null
      const isPowertrain = id === 'powertrain'
      return {
        id: `auto-bus-${z.id}`,
        label: z.name,
        sublabel: isPowertrain
          ? 'AUTOSAR SecOC (AES-128 CMAC) + stateful LMS firmware verify'
          : `${z.currentCrypto[0] ?? 'Symmetric MAC'} · ${z.pqcRecommendation.signature}`,
        badge: z.primaryBus.toUpperCase(),
        tone: 'warn' as const,
        detail: `${z.description} ${z.pqcRecommendation.rationale}.`,
        risk: isPowertrain
          ? 'LMS is stateful with a finite one-time key budget — the OEM signing system must ensure no one-time key is ever reused, while the ECU only verifies.'
          : 'Constrained CAN/LIN/FlexRay frames rely on symmetric SecOC MACs in runtime; asymmetric PQC runs at boot, diagnostics, or BLE/UWB pairing.',
      }
    })
    .filter((n): n is NonNullable<typeof n> => n !== null)

  const ecuSe = tierById('ecu-se')
  if (ecuSe) {
    busNodes.push({
      id: 'auto-bus-ecu-se',
      label: ecuSe.name,
      sublabel: ecuSe.pqcSupport,
      badge: 'ECU SE',
      tone: 'warn',
      detail: `${ecuSe.standard}. Keys: ${ecuSe.keyTypes.join(', ')}.`,
      risk: ecuSe.quantumThreat,
    })
  }

  const externalNodes: TrustBoundaryNode[] = (['factory-hsm', 'v2x-hsm'] as const)
    .map((id) => {
      const t = tierById(id)
      if (!t) return null
      return {
        id: `auto-ext-${t.id}`,
        label: t.name,
        sublabel: t.location,
        badge: id === 'factory-hsm' ? 'OEM Root PKI' : 'V2X SCMS',
        tone: id === 'factory-hsm' ? ('info' as const) : ('warn' as const),
        detail: `${t.standard}. PQC status: ${t.pqcSupport}.`,
        risk: t.quantumThreat,
      }
    })
    .filter((n): n is NonNullable<typeof n> => n !== null)

  const zones: TrustBoundaryZone[] = [
    {
      id: 'auto-zone-gateway',
      label: 'Zonal Gateway & Central Compute',
      sublabel: 'Automotive Ethernet (1,500 B MTU) concentrating PQC TLS, OTA, and ADAS signing',
      badge: `${zonalNodes.length} compute nodes`,
      kind: 'protected',
      nodes: zonalNodes,
    },
    {
      id: 'auto-zone-buses',
      label: 'Constrained In-Vehicle Bus (CAN / LIN / FlexRay)',
      sublabel: 'Symmetric AUTOSAR SecOC MACs on 8 B–64 B frames; PQC at boot & gateway edge',
      badge: `${busNodes.length} bus nodes`,
      kind: 'boundary',
      nodes: busNodes,
    },
    {
      id: 'auto-zone-external',
      label: 'External V2X / SCMS & OEM Backend',
      sublabel: 'Factory root HSMs and regional IEEE 1609.2 / C-ITS credential infrastructure',
      badge: `${externalNodes.length} external PKI tiers`,
      kind: 'external',
      nodes: externalNodes,
    },
  ]

  return { zones, totalZones: ECU_ZONES.length, totalBuses: BUS_PROFILES.length }
}

function buildDigitalCarKeySequence(): {
  actors: ProtocolSequenceActor[]
  messages: ProtocolSequenceMessage[]
} {
  const actors: ProtocolSequenceActor[] = [
    {
      id: 'device',
      label: 'Owner Phone',
      sublabel: 'Owner digital key holder',
      tone: 'info',
    },
    {
      id: 'friend-device',
      label: 'Friend Phone',
      sublabel: 'Shared key recipient',
      tone: 'neutral',
    },
    {
      id: 'vehicle',
      label: 'Vehicle Reader / ECU',
      sublabel: 'NFC / BLE reader & body SE',
      tone: 'ok',
    },
    {
      id: 'oem-server',
      label: 'Carmaker Server',
      sublabel: 'Certificate & revocation authority',
      tone: 'warn',
    },
  ]

  const flow = buildCarKeyFlow({
    challengeBytes: SAMPLE_CHALLENGE_BYTES,
    ownerCertRoute: 'direct-carmaker',
    radio: 'nfc',
  })

  const nfcBound = FRAGMENT_BOUND_BYTES.nfc
  let lastPhase = ''

  const messages: ProtocolSequenceMessage[] = flow.map((msg) => {
    const phaseLabel =
      msg.phase !== lastPhase
        ? msg.phase === 'pairing'
          ? 'Phase 1: Owner Pairing & Enrollment'
          : msg.phase === 'authentication'
            ? 'Phase 2: Tap-and-Go Authentication'
            : 'Phase 3: Friend Key Sharing'
        : undefined
    lastPhase = msg.phase

    const isNfc = msg.transport === 'nfc'
    const nfcFragments = isNfc ? Math.ceil(msg.pqcBytes / nfcBound) : 0
    const needsFragmentation = isNfc && msg.pqcBytes > nfcBound

    return {
      id: `carkey-${msg.id}`,
      from: msg.fromActor,
      to: msg.toActor,
      label: msg.label,
      sublabel: `${msg.transport === 'network' ? 'OEM network' : 'NFC radio'}: ${msg.classicalCrypto} (${formatBytes(msg.classicalBytes)}) → ${msg.pqcReplacement} (${formatBytes(msg.pqcBytes)})`,
      bytes: formatBytes(msg.pqcBytes),
      phaseDivider: phaseLabel,
      badge:
        msg.transport === 'network'
          ? 'Network'
          : needsFragmentation
            ? `${nfcFragments} NFC fragments`
            : '1 NFC APDU',
      tone: needsFragmentation ? 'warn' : msg.transport === 'network' ? 'info' : 'ok',
      warning: needsFragmentation
        ? `Exceeds ${formatBytes(nfcBound)} short NFC APDU bound (${nfcFragments} fragments required unless extended-length APDUs or BLE handoff are supported)`
        : undefined,
      detail: `${msg.description} Classical payload: ${formatBytes(msg.classicalBytes)}; PQC payload: ${formatBytes(msg.pqcBytes)} (sample application bytes excluding framing).`,
    }
  })

  return { actors, messages }
}

export const AutomotiveZonalBoundaryVisual: FC = () => {
  const { zones, totalZones, totalBuses } = useMemo(() => buildAutomotiveZonalZones(), [])
  return (
    <TrustBoundaryMap
      title="Automotive Zonal Gateway, In-Vehicle Bus & External PKI Boundaries"
      description={`Maps all ${totalZones} ECU zones, ${totalBuses} in-vehicle bus profiles, and OEM/V2X HSM tiers to show where PQC TLS and signatures run vs where symmetric SecOC stays.`}
      zones={zones}
      crossings={[
        {
          id: 'auto-cross-ext',
          from: 'auto-zone-external',
          to: 'auto-zone-gateway',
          label: 'OTA ML-DSA-65 packages & hybrid TLS 1.3 (RFC 10024) telematics sessions',
          tone: 'info',
        },
        {
          id: 'auto-cross-bus',
          from: 'auto-zone-gateway',
          to: 'auto-zone-buses',
          label: 'Gateway translates external PQC into symmetric SecOC MACs on CAN / LIN / FlexRay',
          tone: 'ok',
        },
      ]}
      note="HNDL applies to recorded classical TLS / ECDH key-exchange sessions (such as telematics), not to signature keys or end-of-life disposal. Constrained buses keep symmetric SecOC in runtime."
      source={`AutomotivePQC ECU_ZONES (${totalZones}), BUS_PROFILES (${totalBuses}) & AUTOMOTIVE_HSM_TIERS (${AUTOMOTIVE_HSM_TIERS.length})`}
    />
  )
}

export const DigitalCarKeySequenceVisual: FC = () => {
  const { actors, messages } = useMemo(() => buildDigitalCarKeySequence(), [])
  return (
    <ProtocolSequenceDiagram
      title="Digital Car Key Sample Flow: Pairing, Authentication & Friend Sharing (NFC)"
      description="Compares classical vs PQC application payload bytes across OEM network legs and short-APDU NFC radio hops."
      actors={actors}
      messages={messages}
      note={`Sample project flow (${messages.length} messages, ${formatBytes(SAMPLE_CHALLENGE_BYTES)} challenge, ${formatBytes(FRAGMENT_BOUND_BYTES.nfc)} short NFC APDU bound) — not the CCC Digital Key wire format. Network legs and local NFC radio hops are shown separately; measure radio latency on target hardware.`}
      source="AutomotivePQC carKeyProtocolData (buildCarKeyFlow)"
    />
  )
}
