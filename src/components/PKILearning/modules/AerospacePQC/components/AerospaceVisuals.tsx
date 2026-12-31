// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProportionalByteBar,
  TrustBoundaryMap,
  type ByteBarRow,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { formatBytes } from '@/lib/format/units'
import { AVIONICS_PROTOCOLS, PQC_ALGORITHM_SIZES } from '../data/aerospaceProtocolData'
import { AIRCRAFT_TYPES } from '../data/fleetData'
import { AVIONICS_SYSTEMS } from '../data/certificationData'

function buildAerospaceSegmentZones(): {
  zones: TrustBoundaryZone[]
  aircraftCount: number
  systemCount: number
} {
  const gatewayOnlyCount = AIRCRAFT_TYPES.filter(
    (a) => a.pqcUpgradeFeasibility === 'gateway-only'
  ).length
  const retrofitCount = AIRCRAFT_TYPES.filter((a) => a.pqcUpgradeFeasibility === 'retrofit').length
  const nativeCount = AIRCRAFT_TYPES.filter((a) => a.pqcUpgradeFeasibility === 'native').length
  const dalACount = AVIONICS_SYSTEMS.filter((s) => s.dalLevel === 'A').length

  const zones: TrustBoundaryZone[] = [
    {
      id: 'aero-ground',
      label: 'Ground Segment (Weeks–Months)',
      sublabel: 'ATC centers, airline ops, ground stations, and legacy PQC gateways',
      badge: '2 ground surfaces',
      kind: 'protected',
      nodes: [
        {
          id: 'aero-ground-it',
          label: 'Ground TLS / IPsec Infrastructure',
          sublabel: 'Standard IT change management & hybrid TLS 1.3 (RFC 10024)',
          badge: 'Fastest cadence',
          tone: 'ok',
          detail:
            'Ground stations and airline ops centers can deploy hybrid ML-KEM key exchange and ML-DSA certificates in weeks without airborne recertification.',
          risk: 'Upgrading the ground segment alone does not protect the aircraft-to-ground RF hop for legacy airframes.',
        },
        {
          id: 'aero-ground-gw',
          label: 'Gateway-Mediated PQC Bridge',
          sublabel: 'Terminates legacy ACARS / ARINC 429 sessions into PQC ground trunks',
          badge: 'Mixed-fleet bridge',
          tone: 'info',
          detail:
            'Allows older aircraft and newly upgraded fleets to interoperate during multi-decade transitions.',
          risk: 'The unchanged airborne link remains exposed until the aircraft avionics are retrofitted or retired.',
        },
      ],
    },
    {
      id: 'aero-airborne',
      label: 'Airborne Segment (5–10 yr Rollout · 30–55+ yr Airframe Life)',
      sublabel: `Across ${AIRCRAFT_TYPES.length} catalogued aircraft types and ${AVIONICS_SYSTEMS.length} avionics systems (${dalACount} DAL A)`,
      badge: '3 fleet classes',
      kind: 'boundary',
      nodes: [
        {
          id: 'aero-air-gateway',
          label: `Legacy ARINC 429 Fleet (${gatewayOnlyCount} types)`,
          sublabel: 'B737-800, E-175 — gateway-only path',
          badge: 'Gateway-only',
          tone: 'critical',
          detail:
            'Unidirectional 4 B ARINC 429 words and ACARS-only links cannot carry PQC payloads natively.',
          risk: 'Airframes remain in service into the 2040s without native PQC upgrades.',
        },
        {
          id: 'aero-air-retrofit',
          label: `Mixed-Bus / Tactical Retrofit Fleet (${retrofitCount} types)`,
          sublabel: 'B737 MAX, A320neo, F-35, C-130J — partial AFDX or block upgrade',
          badge: 'STC / block retrofit',
          tone: 'warn',
          detail:
            'Selective subsystems on AFDX or mission buses can adopt PQC through Supplemental Type Certificates (STC) or block upgrades.',
          risk: 'DO-178C recertification (MC/DC at DAL A) and EASA AMC 20-42 / DO-326A security assessments add years of lead time.',
        },
        {
          id: 'aero-air-native',
          label: `Native AFDX / IMA Fleet (${nativeCount} types)`,
          sublabel: 'A350 XWB, B787 — ARINC 664 Ethernet backbone',
          badge: 'Native candidate',
          tone: 'ok',
          detail:
            'Integrated Modular Avionics (IMA) over ARINC 664 / AFDX provides Ethernet-class frames and partitioned software LRUs suited for native PQC.',
          risk: 'Still requires formal DO-178C and AMC 20-42 airworthiness security compliance.',
        },
      ],
    },
    {
      id: 'aero-space',
      label: 'Space Segment (Pre-Launch Freeze · 15–20 yr Mission)',
      sublabel: 'No physical access post-launch; crypto must outlive multi-decade GEO/LEO orbits',
      badge: '2 space controls',
      kind: 'untrusted',
      nodes: [
        {
          id: 'aero-space-firmware',
          label: 'Pre-Sized LMS / XMSS Firmware Verification',
          sublabel: 'Stateful hash-based roots sized before launch for mission software updates',
          badge: 'Pre-launch freeze',
          tone: 'warn',
          detail:
            'Ground signing systems manage the finite one-time key state (never reusing an OTS key), while flight software holds a compact stateless verifier.',
          risk: 'Exhausting a pre-sized tree or losing ground signer state strands flight firmware updates permanently.',
        },
        {
          id: 'aero-space-link',
          label: 'CNSA 2.0 NSS (1 Jan 2027) & CCSDS 355.1-B-1',
          sublabel: 'Pre-loaded symmetric space links vs classical RSA/ECDH uplink HNDL risk',
          badge: 'Mission link',
          tone: 'critical',
          detail:
            'CCSDS space data link security commonly relies on pre-loaded symmetric keys; where RSA or ECDH key exchange is used, recorded uplinks and telemetry face HNDL exposure.',
          risk: 'CNSA 2.0 sets 1 January 2027 for NSS space/firmware transition milestones; verify radiation-hardened processor PQC benchmarks on target flight hardware.',
        },
      ],
    },
  ]

  return {
    zones,
    aircraftCount: AIRCRAFT_TYPES.length,
    systemCount: AVIONICS_SYSTEMS.length,
  }
}

function buildAvionicsByteBarData(): {
  rows: ByteBarRow[]
  afdxCeiling: number
  constrainedSummary: string
} {
  const afdxCeiling = AVIONICS_PROTOCOLS.find((p) => p.id === 'arinc-664')?.maxPayloadBytes ?? 1471

  const constrainedSummary = AVIONICS_PROTOCOLS.filter((p) => p.id !== 'arinc-664')
    .map((p) => `${p.name} ${formatBytes(p.maxPayloadBytes)}`)
    .join(', ')

  const mlkem768 = PQC_ALGORITHM_SIZES['ML-KEM-768'].ciphertext
  const mldsa44 = PQC_ALGORITHM_SIZES['ML-DSA-44'].signature
  const lmsH10W4 = AVIONICS_PROTOCOLS[0]?.pqcOverhead.lmsBytes ?? 2512
  const mldsa65 = PQC_ALGORITHM_SIZES['ML-DSA-65'].signature

  const makeRow = (
    id: string,
    label: string,
    bytes: number,
    tone: 'ok' | 'warn' | 'critical',
    detail: string
  ): ByteBarRow => {
    const frames = Math.ceil(bytes / afdxCeiling)
    return {
      id,
      label,
      sublabel:
        frames === 1
          ? 'Fits inside one ARINC 664 / AFDX Ethernet frame'
          : `Requires ${frames} ARINC 664 / AFDX frames (lower bound, payload bytes only)`,
      badge: frames === 1 ? '1 AFDX frame' : `${frames} AFDX frames`,
      badgeTone: tone,
      segments: [
        {
          id: `${id}-seg`,
          label: 'Cryptographic payload',
          bytes,
          tone,
          detail,
        },
      ],
    }
  }

  const rows: ByteBarRow[] = [
    makeRow(
      'aero-mlkem768',
      'ML-KEM-768 Ciphertext',
      mlkem768,
      'ok',
      `ML-KEM-768 ciphertext (${formatBytes(mlkem768)}) fits inside a single ARINC 664 / AFDX frame (${formatBytes(afdxCeiling)}), but still exceeds ACARS, CPDLC, Link 16, MIL-STD-1553, ADS-B, and ARINC 429.`
    ),
    makeRow(
      'aero-mldsa44',
      'ML-DSA-44 Signature',
      mldsa44,
      'warn',
      `ML-DSA-44 signature (${formatBytes(mldsa44)}) splits across 2 AFDX frames and requires multi-part framing on CPDLC.`
    ),
    makeRow(
      'aero-lms',
      'LMS (H10/W4) Signature',
      lmsH10W4,
      'warn',
      `LMS H10/W4 signature (${formatBytes(lmsH10W4)}, including 4 B HSS header) splits across 2 AFDX frames; ground signer manages finite one-time key state.`
    ),
    makeRow(
      'aero-mldsa65',
      'ML-DSA-65 Signature',
      mldsa65,
      'critical',
      `ML-DSA-65 signature (${formatBytes(mldsa65)}) splits across 3 AFDX frames and at least 16 ACARS blocks (excluding message content and headers).`
    ),
  ]

  return { rows, afdxCeiling, constrainedSummary }
}

export const AerospaceSegmentBoundaryVisual: FC = () => {
  const { zones, aircraftCount, systemCount } = useMemo(() => buildAerospaceSegmentZones(), [])
  return (
    <TrustBoundaryMap
      title="Aerospace Ground, Airborne & Space Upgrade Cadence Boundaries"
      description={`Contrasts upgrade timelines and certification constraints across ground infrastructure, ${aircraftCount} aircraft types (${systemCount} avionics systems), and pre-launch space missions.`}
      zones={zones}
      crossings={[
        {
          id: 'aero-cross-ground-air',
          from: 'aero-ground',
          to: 'aero-airborne',
          label: 'Mixed-fleet data links (ground gateways bridge legacy ARINC 429 / ACARS)',
          tone: 'warn',
        },
        {
          id: 'aero-cross-ground-space',
          from: 'aero-ground',
          to: 'aero-space',
          label: 'Pre-launch root provisioning & CCSDS / software-defined radio updates',
          tone: 'critical',
        },
      ]}
      note="Airframe lifecycles (30–55+ years) and space missions (15–20 years) span the full PQC transition. Keep radiation qualification and target-board PQC execution as separate acceptance checks."
      source={`AerospacePQC AIRCRAFT_TYPES (${aircraftCount}) & AVIONICS_SYSTEMS (${systemCount})`}
    />
  )
}

export const AvionicsPayloadByteBarVisual: FC = () => {
  const { rows, afdxCeiling, constrainedSummary } = useMemo(() => buildAvionicsByteBarData(), [])
  return (
    <ProportionalByteBar
      title="PQC Payload Sizes vs Avionics Protocol Single-Frame Ceilings"
      description="Compares ML-KEM-768, ML-DSA-44, LMS H10/W4, and ML-DSA-65 payload bytes against the ARINC 664 / AFDX single-frame ceiling."
      rows={rows}
      unit="B"
      referenceLine={{
        value: afdxCeiling,
        label: 'ARINC 664 / AFDX single-frame ceiling',
      }}
      note={`Smaller legacy avionics links cannot fit any of these PQC payloads in one message: ${constrainedSummary} (all ${AVIONICS_PROTOCOLS.length} protocols in AVIONICS_PROTOCOLS). Frame counts are lower bounds from cryptographic bytes alone.`}
      source={`AerospacePQC AVIONICS_PROTOCOLS (${AVIONICS_PROTOCOLS.length}) & PQC_ALGORITHM_SIZES`}
    />
  )
}
