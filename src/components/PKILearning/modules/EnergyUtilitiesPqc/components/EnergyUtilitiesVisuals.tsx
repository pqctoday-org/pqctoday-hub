// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProportionalByteBar,
  TrustBoundaryMap,
  type ByteBarRow,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { formatBytes } from '@/lib/format/units'
import {
  GRID_ARCHITECTURE_ZONES,
  GRID_CRYPTO_MECHANISMS,
  GRID_LINK_PROFILES,
} from '../data/energyGridData'

function buildEnergyGridZones(): TrustBoundaryZone[] {
  return GRID_ARCHITECTURE_ZONES.map((z) => {
    const kind =
      z.id === 'substation'
        ? 'protected'
        : z.id === 'scada-center'
          ? 'boundary'
          : z.id === 'ami-mesh'
            ? 'boundary'
            : 'external'

    return {
      id: `grid-zone-${z.id}`,
      label: z.zoneName,
      sublabel: `${z.latencyBudget} · ${z.mtuOrFrameLimit}`,
      badge: '2 entries',
      kind,
      nodes: [
        {
          id: `grid-svc-${z.id}`,
          label: `Service: ${z.operationalService}`,
          sublabel: z.protocols.join(' · '),
          badge: `Integrity: ${z.integrityRisk}`,
          tone: z.integrityRisk === 'critical' ? 'critical' : 'warn',
          detail: `${z.pqcMigrationPattern} Verification: ${z.productionVerification}`,
          risk: z.whatNotToDo,
        },
        {
          id: `grid-asset-${z.id}`,
          label: `Protected Asset: ${z.protectedAsset}`,
          sublabel: z.cryptoRole,
          badge: `HNDL: ${z.hndlRisk}`,
          tone: z.hndlRisk === 'high' ? 'warn' : 'info',
          detail: `Distinguish this protected asset from the operational service above. ${z.cryptoRole}`,
          risk: 'Treat unanswered OEM or vendor PQC claims for this asset as Unknown = Unverified / Evidence Gap — never low exposure.',
        },
      ],
    }
  })
}

function buildGridPayloadRows(): ByteBarRow[] {
  const gooseMtu = GRID_LINK_PROFILES.find((p) => p.id === 'goose-l2')?.mtuBytes ?? 1500

  return GRID_CRYPTO_MECHANISMS.map((m) => {
    const exceedsMtu = m.wirePayloadBytes > gooseMtu
    const tone =
      m.quantumStatus === 'vulnerable'
        ? 'critical'
        : m.category === 'symmetric-mac'
          ? 'ok'
          : exceedsMtu
            ? 'warn'
            : 'info'

    return {
      id: `grid-mech-${m.id}`,
      label: m.label,
      sublabel: `${m.standard}${m.publicKeyBytes > 0 ? ` · ${formatBytes(m.publicKeyBytes)} pubkey` : ' · symmetric key'}`,
      badge:
        m.quantumStatus === 'vulnerable'
          ? 'Quantum-vulnerable'
          : exceedsMtu
            ? 'Exceeds L2 MTU'
            : m.category === 'symmetric-mac'
              ? 'Fits 3 ms L2 loop'
              : 'Control-plane fit',
      badgeTone: tone,
      segments: [
        {
          id: `grid-seg-${m.id}`,
          label:
            m.category === 'pqc-kem'
              ? 'Ciphertext payload'
              : m.category === 'symmetric-mac'
                ? 'MAC tag'
                : 'Signature payload',
          bytes: m.wirePayloadBytes,
          tone,
          detail: `${m.detail} Illustrative compute time: ~${m.typicalComputeMs} ms.`,
        },
      ],
    }
  })
}

export const EnergyGridTrustBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildEnergyGridZones(), [])
  return (
    <TrustBoundaryMap
      title="Utility Grid PQC Trust Boundaries: Services vs Protected Assets"
      description={`Maps all ${GRID_ARCHITECTURE_ZONES.length} power-grid domains — explicitly separating each Operational Grid Service from its Protected Assets, gateway-terminated hybrid ML-KEM tunnels, and real-time symmetric data planes.`}
      zones={zones}
      crossings={[
        {
          id: 'grid-cross-sub-scada',
          from: 'grid-zone-substation',
          to: 'grid-zone-scada-center',
          label:
            'Primary & backup WAN gateways: hybrid ML-KEM-768 (TLS 1.3 RFC 10024 / IKEv2 RFC 9370)',
          tone: 'info',
        },
        {
          id: 'grid-cross-ami-scada',
          from: 'grid-zone-ami-mesh',
          to: 'grid-zone-scada-center',
          label: 'Collector-to-head-end hybrid TLS 1.3 backhaul; symmetric DLMS/COSEM on RF mesh',
          tone: 'ok',
        },
        {
          id: 'grid-cross-der-scada',
          from: 'grid-zone-der-edge',
          to: 'grid-zone-scada-center',
          label: 'Gateway-terminated PQC mTLS shielding legacy IEEE 2030.5 ECDSA inverters',
          tone: 'warn',
        },
      ]}
      note="Keep regulatory obligations distinct: NERC CIP and NIS2 set cyber risk-management duties, while EU PQC Roadmap v1.1 and NIST IR 8547 supply PQC transition milestones. Unknown = Unverified / Evidence Gap."
      source="EnergyUtilitiesPqc GRID_ARCHITECTURE_ZONES"
    />
  )
}

export const GridFramePayloadByteBarVisual: FC = () => {
  const rows = useMemo(() => buildGridPayloadRows(), [])
  const gooseProfile = useMemo(
    () => GRID_LINK_PROFILES.find((p) => p.id === 'goose-l2') ?? GRID_LINK_PROFILES[0],
    []
  )
  const amiProfile = useMemo(
    () => GRID_LINK_PROFILES.find((p) => p.id === 'ami-rf-mesh') ?? GRID_LINK_PROFILES[2],
    []
  )

  return (
    <ProportionalByteBar
      title="Grid Cryptographic Wire Payloads vs L2 GOOSE Ethernet MTU"
      description={`Compares all ${GRID_CRYPTO_MECHANISMS.length} grid cryptographic mechanisms against the Layer 2 GOOSE Ethernet frame ceiling across ${GRID_LINK_PROFILES.length} catalogued utility link profiles.`}
      rows={rows}
      unit="B"
      referenceLine={{
        value: gooseProfile.mtuBytes,
        label: 'L2 GOOSE Ethernet frame MTU',
      }}
      note={`Layer 2 GOOSE/SV frames cannot fragment and enforce a ${gooseProfile.latencyBudgetMs} ms TT6 transfer limit, while classic IEEE 802.15.4 AMI smart-meter frames carry only ${amiProfile.mtuBytes} B — keeping symmetric MACs (AES-GMAC / HMAC-SHA-256) on real-time loops and ML-KEM/ML-DSA on control-plane tunnels and offline firmware.`}
      source="EnergyUtilitiesPqc GRID_CRYPTO_MECHANISMS & GRID_LINK_PROFILES (FIPS 203/204, IEC 61850-5, IEC 62351-6)"
    />
  )
}
