// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProportionalByteBar,
  TrustBoundaryMap,
  type ByteBarRow,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import {
  HEALTHCARE_DATA_PROFILES,
  HOSPITAL_LAYERS,
  MEDICAL_DEVICE_CATALOG,
  REVOCABILITY_MATRIX,
} from '../data/healthcareConstants'

function priorityBadgeAndTone(priority: (typeof HOSPITAL_LAYERS)[number]['pqcPriority']): {
  badge: string
  tone: 'critical' | 'warn' | 'info' | 'neutral'
} {
  switch (priority) {
    case 'critical':
      return { badge: 'Critical priority', tone: 'critical' }
    case 'high':
      return { badge: 'High priority', tone: 'warn' }
    case 'medium':
      return { badge: 'Medium priority', tone: 'info' }
    case 'low':
    default:
      return { badge: 'Low priority', tone: 'neutral' }
  }
}

function buildHospitalBoundaryZones(): {
  zones: TrustBoundaryZone[]
  layerCount: number
  deviceCount: number
} {
  const layerNode = (id: (typeof HOSPITAL_LAYERS)[number]['id']): TrustBoundaryNode => {
    const layer = HOSPITAL_LAYERS.find((l) => l.id === id)
    if (!layer) {
      return { id: `hc-missing-${id}`, label: id, tone: 'neutral' }
    }
    const isPerimeter = layer.level === 1 || layer.level === 7
    const isDevice = layer.level === 6
    const { badge, tone } = priorityBadgeAndTone(layer.pqcPriority)
    return {
      id: `hc-layer-${layer.id}`,
      label: `${layer.level}. ${layer.name}`,
      sublabel: isPerimeter
        ? `${layer.defaultCrypto} → RFC 10024 X25519MLKEM768 (TLS 1.3 RFC 9846)`
        : `${layer.defaultCrypto} · ${layer.interopProtocols.slice(0, 3).join(', ')}`,
      badge,
      tone,
      detail: `${layer.description} Compliance: ${layer.complianceRequirements.join(', ')}.`,
      risk: isDevice
        ? 'Vendor readiness is currently none; constrained implants verify firmware statelessly while manufacturer signing systems hold one-time key state.'
        : `Vendor readiness: ${layer.vendorReadiness}. Typical sample scale: ${layer.typicalEndpoints.toLocaleString('en-US')} endpoints.`,
    }
  }

  const perimeterNodes: TrustBoundaryNode[] = [
    layerNode('patient-portal'),
    layerNode('research-genomics'),
  ]

  const clinicalCoreNodes: TrustBoundaryNode[] = [
    layerNode('clinical-workstations'),
    layerNode('medical-imaging'),
    layerNode('lab-systems'),
    layerNode('pharmacy'),
  ]

  const iomtNodes: TrustBoundaryNode[] = [
    layerNode('medical-devices'),
    {
      id: 'hc-implant-verify',
      label: `Implantable & Class II/III Device Verification (${MEDICAL_DEVICE_CATALOG.length} catalogued profiles)`,
      sublabel: 'Stateless device verification (LMS / XMSS); FN-DSA awaits final FIPS 206',
      badge: 'Signer holds OTS state',
      tone: 'ok',
      detail:
        'For hash-based firmware signatures (LMS/XMSS), the manufacturer’s signing system tracks one-time key state; the implanted device verifies statelessly and enforces a separate anti-rollback version counter.',
      risk: 'Do not plan production firmware on FN-DSA until FIPS 206 is finalized; confirm RAM and timing on the target microcontroller.',
    },
  ]

  const zones: TrustBoundaryZone[] = [
    {
      id: 'hc-perimeter',
      label: 'Internet-Facing & External Research Perimeter',
      sublabel: 'Layers 1 & 7 → RFC 10024 X25519MLKEM768 over TLS 1.3 (RFC 9846)',
      badge: `${perimeterNodes.length} perimeter layers`,
      kind: 'external',
      nodes: perimeterNodes,
    },
    {
      id: 'hc-clinical-core',
      label: 'Clinical Core & Interoperability Stack',
      sublabel: 'Layers 2–5: EHR (HL7v2/FHIR), PACS/DICOM, LIS, and Pharmacy systems',
      badge: `${clinicalCoreNodes.length} clinical layers`,
      kind: 'boundary',
      nodes: clinicalCoreNodes,
    },
    {
      id: 'hc-iomt-boundary',
      label: 'Life-Critical IoMT & Implantable Device Boundary',
      sublabel:
        'Layer 6: clinic/OTA firmware verification, separate anti-rollback counter & FDA cybersecurity',
      badge: `${iomtNodes.length} device controls`,
      kind: 'protected',
      nodes: iomtNodes,
    },
  ]

  return {
    zones,
    layerCount: HOSPITAL_LAYERS.length,
    deviceCount: MEDICAL_DEVICE_CATALOG.length,
  }
}

function buildRetentionHorizonRows(): {
  rows: ByteBarRow[]
  profileCount: number
  revocabilityCount: number
} {
  const orderedIds: (typeof HEALTHCARE_DATA_PROFILES)[number]['id'][] = [
    'adult-ehr',
    'pediatric-ehr',
    'reproductive-health',
    'mental-health',
    'genomic',
  ]

  const rows: ByteBarRow[] = orderedIds
    .map((id) => HEALTHCARE_DATA_PROFILES.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((profile) => {
      const tone =
        profile.trueRetentionYears >= 50
          ? ('critical' as const)
          : profile.trueRetentionYears >= 25
            ? ('warn' as const)
            : ('info' as const)
      return {
        id: `hc-ret-${profile.id}`,
        label: profile.name,
        sublabel: `${profile.applicableRegulations.join(' · ')}`,
        badge:
          profile.trueRetentionYears >= 50
            ? 'Generational / long-stigma'
            : profile.trueRetentionYears >= 25
              ? 'Multi-decade ePHI'
              : 'Baseline clinical horizon',
        badgeTone: tone,
        segments: [
          {
            id: `hc-ret-${profile.id}-yrs`,
            label: 'Sample planning horizon',
            bytes: profile.trueRetentionYears,
            tone,
            detail: `${profile.description} Illustrative sample planning assumption (${profile.trueRetentionYears} yr), not a universal statutory retention mandate.`,
          },
        ],
      }
    })

  return {
    rows,
    profileCount: HEALTHCARE_DATA_PROFILES.length,
    revocabilityCount: REVOCABILITY_MATRIX.length,
  }
}

export const HealthcareHospitalBoundaryVisual: FC = () => {
  const { zones, layerCount, deviceCount } = useMemo(() => buildHospitalBoundaryZones(), [])
  return (
    <TrustBoundaryMap
      title="7-Layer Hospital Network & Medical Device PQC Boundaries"
      description={`Groups all ${layerCount} hospital layers and ${deviceCount} catalogued medical device profiles across external TLS perimeters, clinical interoperability, and life-critical IoMT boundaries.`}
      zones={zones}
      crossings={[
        {
          id: 'hc-cross-perim',
          from: 'hc-perimeter',
          to: 'hc-clinical-core',
          label:
            'Upgrade TLS 1.3 (RFC 9846) with X25519MLKEM768 (RFC 10024) at portals & research gateways first',
          tone: 'info',
        },
        {
          id: 'hc-cross-iomt',
          from: 'hc-clinical-core',
          to: 'hc-iomt-boundary',
          label:
            'Isolate IoMT firmware verification (stateless verifier on device; signer holds OTS state)',
          tone: 'ok',
        },
      ]}
      note="HL7 v2 MLLP often lacks encryption, and current DICOM TLS profiles name no PQC algorithm. For constrained implants, the manufacturer’s signing system holds any stateful LMS/XMSS state — the device verifies statelessly."
      source={`HealthcarePQC HOSPITAL_LAYERS (${layerCount}) & MEDICAL_DEVICE_CATALOG (${deviceCount})`}
    />
  )
}

export const HealthcareRetentionHorizonBarVisual: FC = () => {
  const { rows, profileCount, revocabilityCount } = useMemo(() => buildRetentionHorizonRows(), [])
  return (
    <ProportionalByteBar
      title="Illustrative Healthcare Confidentiality Planning Horizons (10–100 yr)"
      description="Compares sample planning lifetimes across clinical ePHI, sensitive stigma records, and generational genomic data to highlight long-horizon HNDL exposure."
      rows={rows}
      unit="yr"
      note={`Shown for 5 representative categories from the ${profileCount} sample profiles in HEALTHCARE_DATA_PROFILES (contrasted against ${revocabilityCount} revocability tiers in REVOCABILITY_MATRIX). These are illustrative sample planning assumptions for HNDL modeling, not universal statutory retention mandates.`}
      source={`HealthcarePQC HEALTHCARE_DATA_PROFILES (${profileCount}) & REVOCABILITY_MATRIX (${revocabilityCount})`}
    />
  )
}
