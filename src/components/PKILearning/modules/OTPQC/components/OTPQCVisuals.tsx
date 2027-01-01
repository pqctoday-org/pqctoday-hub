// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  DecisionGateTree,
  TrustBoundaryMap,
  type DecisionGate,
  type DecisionScenario,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { formatBytes } from '@/lib/format/units'
import { OT_ZONES, type OTZone } from '../data/zoneConduitData'
import {
  lmsH20Bytes,
  mldsa87Bytes,
  signingProjectLms,
  svIntervals,
  zoneRanking,
} from '../data/learnFigures'
import { OT_PROTOCOLS } from '../data/otProtocolData'

function buildPurdueBoundaryZones(): TrustBoundaryZone[] {
  const rankById = (id: string) => zoneRanking.find((r) => r.id === id)

  const toNode = (zone: OTZone): TrustBoundaryNode => {
    const rank = rankById(zone.id)
    const driverLabel =
      rank?.driver === 'hndl'
        ? `HNDL driver (${rank.priority})`
        : rank?.driver === 'forgery'
          ? `Forgery driver (${rank.priority})`
          : 'No quantum driver'
    const tone =
      rank?.driver === 'forgery' && zone.consequence >= 5
        ? 'critical'
        : rank?.driver === 'hndl'
          ? 'warn'
          : 'info'
    return {
      id: `ot-zone-${zone.id}`,
      label: `${zone.purdue} · ${zone.name}`,
      sublabel: zone.assets,
      badge: driverLabel,
      tone,
      detail: `Authenticity anchor: ${zone.authenticityAnchor}. SL-T ${zone.slTarget}, lifecycle ${zone.lifecycleYears} yr (forgery ${rank?.forgery ?? 0}, HNDL ${rank?.hndl ?? 0}).`,
      risk:
        zone.defaultCommandAuth === 'none'
          ? 'Default command channel is unauthenticated (present-day gap) while classical firmware signing drives long-lived quantum forgery risk.'
          : 'Protect both external boundary key exchange (HNDL) and signing roots that authorize downstream writes or updates.',
    }
  }

  const enterpriseNodes = OT_ZONES.filter((z) => z.id === 'enterprise').map(toNode)
  const dmzNodes = OT_ZONES.filter(
    (z) => z.id === 'remote-access' || z.id === 'dmz' || z.id === 'iiot-connectors'
  ).map(toNode)
  const opsNodes = OT_ZONES.filter((z) => z.id === 'site-ops' || z.id === 'supervisory').map(toNode)
  const controlNodes = OT_ZONES.filter(
    (z) => z.id === 'control' || z.id === 'sis' || z.id === 'process'
  ).map(toNode)

  return [
    {
      id: 'ot-tier-enterprise',
      label: 'Enterprise (L4–5)',
      sublabel: 'Corporate PKI, ERP & IT identity feeding IT-to-OT path A',
      badge: `${enterpriseNodes.length} zone`,
      kind: 'external',
      nodes: enterpriseNodes,
    },
    {
      id: 'ot-tier-dmz',
      label: 'Industrial DMZ & Remote Boundary (L3.5)',
      sublabel: 'Top HNDL driver: remote VPNs, patch broker & IIoT connectors',
      badge: `${dmzNodes.length} zones`,
      kind: 'boundary',
      nodes: dmzNodes,
    },
    {
      id: 'ot-tier-ops',
      label: 'Site Operations & SCADA (L3–L2)',
      sublabel: 'Engineering workstations, project signing & supervisory control',
      badge: `${opsNodes.length} zones`,
      kind: 'boundary',
      nodes: opsNodes,
    },
    {
      id: 'ot-tier-control',
      label: 'Basic Control, IEC 61511 SIS & Field (L1–L0)',
      sublabel: 'Top forgery driver: 20–25 yr firmware & safety-logic signing roots',
      badge: `${controlNodes.length} zones`,
      kind: 'protected',
      nodes: controlNodes,
    },
  ]
}

function buildOtProtocolDecisionData(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
} {
  const sv4000 = svIntervals.find((s) => s.rate === 4000)?.micros ?? 250
  const sv14400 = svIntervals.find((s) => s.rate === 14400)?.micros ?? 69

  const gates: DecisionGate[] = [
    {
      id: 'timing-budget',
      number: 1,
      question: 'Latency & Ethernet frame budget',
    },
    {
      id: 'threat-driver',
      number: 2,
      question: 'Quantum threat driver (forgery vs HNDL vs symmetric)',
    },
    {
      id: 'pqc-control',
      number: 3,
      question: 'Target cryptographic control',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'ot-l2-goose-sv',
      label: 'L2 Protection & Sampled Values (IEC 61850 GOOSE / SV)',
      answers: [
        {
          gateId: 'timing-budget',
          answer: `≤ 3 ms TT6 trip / ${sv4000}–${sv14400} µs SV spacing · 1,500 B L2 frame`,
          tone: 'critical',
        },
        {
          gateId: 'threat-driver',
          answer: 'Symmetric MAC is unaffected; GDOI KDC registration is public-key',
          tone: 'ok',
        },
        {
          gateId: 'pqc-control',
          answer: 'Keep HMAC-SHA-256 / AES-GMAC in trip path; move KDC out of band',
          tone: 'ok',
        },
      ],
      verdict: 'Keep PQC out of the L2 trip frame — retain symmetric MACs & upgrade KDC',
      verdictTone: 'ok',
      explanation: `Neither a ${formatBytes(lmsH20Bytes)} single-level HSS (LMS H20/W8) nor a ${formatBytes(mldsa87Bytes)} ML-DSA-87 signature fits a 1,500 B Ethernet frame. Keep IEC 62351-6 symmetric MACs in the real-time path and address public-key risk in the out-of-band GDOI key server.`,
    },
    {
      id: 'ot-wan-supervisory',
      label: 'DMZ, Remote Access & Supervisory Conduits (TLS 1.3 / IKEv2 / OPC UA)',
      answers: [
        {
          gateId: 'timing-budget',
          answer: 'IP/TCP supervisory & VPN handshakes (tens to hundreds of ms)',
          tone: 'info',
        },
        {
          gateId: 'threat-driver',
          answer: 'HNDL on recorded remote sessions + certificate forgery',
          tone: 'warn',
        },
        {
          gateId: 'pqc-control',
          answer: 'Hybrid ML-KEM TLS 1.3 / IKEv2 (RFC 9370) + RFC 8784 PPK where supported',
          tone: 'ok',
        },
      ],
      verdict: 'Deploy hybrid ML-KEM key exchange on L3.5/WAN boundaries first',
      verdictTone: 'ok',
      explanation:
        'Boundary VPNs, jump hosts, IIoT connectors, and supervisory TLS/IKEv2 conduits carry credentials and topology worth recording today; protect key exchange immediately while tracking vendor PQC certificate support.',
    },
    {
      id: 'ot-controller-firmware',
      label: 'Controller & Safety PLC Firmware Signing (Rare Vendor Releases)',
      answers: [
        {
          gateId: 'timing-budget',
          answer: 'Verified offline during maintenance windows (not per-packet)',
          tone: 'ok',
        },
        {
          gateId: 'threat-driver',
          answer: 'Long-lived forgery risk across 20–25 yr controller lifecycles',
          tone: 'critical',
        },
        {
          gateId: 'pqc-control',
          answer: `Stateful LMS / HSS (${formatBytes(lmsH20Bytes)} H20/W8) in SP 800-208 HSM`,
          tone: 'info',
        },
      ],
      verdict: 'Use stateful LMS/HSS in a vendor HSM for low-volume firmware releases',
      verdictTone: 'info',
      explanation:
        'Firmware releases are infrequent and signed inside a central vendor HSM, matching LMS/HSS’s small public key and fast bootloader verification while enforcing strict SP 800-208 hardware state controls.',
    },
    {
      id: 'ot-project-downloads',
      label: 'Engineering Project Downloads (High-Volume Multi-Workstation Signing)',
      answers: [
        {
          gateId: 'timing-budget',
          answer: 'Verified at download time across many engineering workstations',
          tone: 'info',
        },
        {
          gateId: 'threat-driver',
          answer: `High signature volume (5,000/yr exhausts LMS H10 in ${signingProjectLms.yearsToExhaustion} yr)`,
          tone: 'warn',
        },
        {
          gateId: 'pqc-control',
          answer: `Stateless ML-DSA (${formatBytes(mldsa87Bytes)} for ML-DSA-87) — no counter state`,
          tone: 'ok',
        },
      ],
      verdict: 'Use stateless ML-DSA for high-volume distributed project signing',
      verdictTone: 'ok',
      explanation: `An LMS H10 tree (1,024 signatures) would be exhausted in ${signingProjectLms.yearsToExhaustion} years at 5,000 project downloads per year and cannot be safely shared across workstations; stateless ML-DSA eliminates counter-management risk.`,
    },
  ]

  return { gates, scenarios }
}

export const OtPurdueTrustBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildPurdueBoundaryZones(), [])
  return (
    <TrustBoundaryMap
      title="Purdue & IEC 62443 Trust Boundaries: HNDL vs Authenticity Drivers"
      description={`Maps all ${OT_ZONES.length} IEC 62443 reference zones from Enterprise (L4–5) through Industrial DMZ (L3.5) down to Basic Control, IEC 61511 SIS, and Field Devices (L1–L0).`}
      zones={zones}
      crossings={[
        {
          id: 'ot-cross-it-dmz',
          from: 'ot-tier-enterprise',
          to: 'ot-tier-dmz',
          label:
            'Path A/B conduit: terminate VPN/IIoT at L3.5 DMZ with hybrid ML-KEM (no DMZ bypass)',
          tone: 'warn',
        },
        {
          id: 'ot-cross-dmz-ops',
          from: 'ot-tier-dmz',
          to: 'ot-tier-ops',
          label:
            'Approved updates & historian replicas (verify PQC signatures across data diode/DMZ)',
          tone: 'info',
        },
        {
          id: 'ot-cross-ops-ctrl',
          from: 'ot-tier-ops',
          to: 'ot-tier-control',
          label:
            'Signed firmware & project downloads → controllers; symmetric MACs on L1–L0 real-time bus',
          tone: 'critical',
        },
      ]}
      note="Scores reflect the Zone & Conduit Planner default teaching model (not a measurement). Unauthenticated L1–L0 command traffic is a present-day gap fixed with classical controls, separate from quantum firmware forgery."
      source="OTPQC OT_ZONES & zoneRanking (IEC 62443 / NIST SP 800-82 Rev. 3)"
    />
  )
}

export const OtProtocolDecisionTreeVisual: FC = () => {
  const { gates, scenarios } = useMemo(() => buildOtProtocolDecisionData(), [])
  return (
    <DecisionGateTree
      title="OT Real-Time Timing & Signing Selection Decision Gates"
      description={`Distinguishes real-time L2 symmetric MACs, boundary hybrid key exchange, firmware LMS/HSS signing, and high-volume ML-DSA project signing across ${OT_PROTOCOLS.length} catalogued OT protocols.`}
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="OT protocol or signing path"
      note="Safety instrumented systems (IEC 61511) remain independent protection layers; never place multi-kilobyte PQC signatures inside 3 ms GOOSE or 69–250 µs SV real-time loops."
      source="OTPQC OT_PROTOCOLS, learnFigures (IEC 61850-5, IEC 61869-9, IEC 62351-6, SP 800-208)"
    />
  )
}
