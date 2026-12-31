// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { ANCHOR_SCENARIO } from '@/components/PKILearning/modules/CryptoProductCertification/data/anchorScenario'
import { PCI_AS_OF_LABEL, PCI_PQC_FINDINGS, PCI_STACK } from '../data/pciData'

function buildPciStackZones(): TrustBoundaryZone[] {
  const toNode = (id: (typeof PCI_STACK)[number]['id']): TrustBoundaryNode => {
    const layer = PCI_STACK.find((item) => item.id === id)
    if (!layer) {
      return {
        id: `pci-missing-${id}`,
        label: id,
        tone: 'neutral',
      }
    }
    const tone = id === 'pts-hsm' ? 'ok' : id === 'fips' ? 'warn' : 'info'
    return {
      id: `pci-stack-${layer.id}`,
      label: layer.name,
      sublabel: `${ANCHOR_SCENARIO.name}: ${layer.anchorRole}`,
      badge: layer.listing,
      tone,
      detail: `${layer.whatIsAssessed} Assessed by: ${layer.whoAssesses}.`,
      risk: `Evidence artifact: ${layer.artifact}.`,
    }
  }

  const deviceNodes: TrustBoundaryNode[] = [toNode('pts-hsm')]
  const entityNodes: TrustBoundaryNode[] = [toNode('pin'), toNode('p2pe'), toNode('kmo')]
  const nonPciNodes: TrustBoundaryNode[] = [toNode('fips')]

  return [
    {
      id: 'pci-vendor-device',
      label: 'Vendor Device-Approval Boundary',
      sublabel: 'PTS HSM v4.x / v5.x listing & Security Policy up to initial deployment',
      badge: `${deviceNodes.length} device program`,
      kind: 'protected',
      nodes: deviceNodes,
    },
    {
      id: 'pci-operator-entity',
      label: 'Operator Entity-Assessment Boundary',
      sublabel:
        'Operational assessments at the payment processor, solution provider, or cloud operator',
      badge: `${entityNodes.length} entity programs`,
      kind: 'boundary',
      nodes: entityNodes,
    },
    {
      id: 'pci-separate-scheme',
      label: 'Separate Non-PCI Scheme',
      sublabel: 'CMVP FIPS 140-3 validation is not a PCI PTS HSM device approval',
      badge: `${nonPciNodes.length} non-PCI scheme`,
      kind: 'external',
      nodes: nonPciNodes,
    },
  ]
}

function buildPciPqcRungs(): ClaimLadderRung[] {
  const readCount = PCI_PQC_FINDINGS.filter((f) => f.status === 'read').length
  const notUsedCount = PCI_PQC_FINDINGS.filter((f) => f.status === 'not used').length
  const openCount = PCI_PQC_FINDINGS.filter((f) => f.status === 'open').length

  return [
    {
      id: 'pci-rung-blog',
      rungNumber: 1,
      label: 'Quantum Leap Blog Interviews',
      badge: 'Vendor awareness only',
      tone: 'mute',
      proves:
        'What individual interviewed vendors (such as Futurex or Utimaco) say about their own firmware releases or industry readiness.',
      doesNotProve:
        'A PCI SSC requirement, approved algorithm, or compliance deadline — interviewees speak for themselves, not for PCI SSC.',
      checkHow:
        'Verify whether a statement comes from a PCI Perspectives interview blog versus an official PCI SSC standard or bulletin.',
    },
    {
      id: 'pci-rung-notation',
      rungNumber: 2,
      label: 'PTS Listing PQC Notation',
      badge: 'Existence flag only',
      tone: 'warn',
      proves:
        'For v3-and-higher HSMs, the lab checked that PQC support exists in the device API or processing and that details are stated in the Security Policy.',
      doesNotProve:
        'That PCI approves any specific PQC algorithm or parameter set for payment functions, or the degree of post-quantum readiness.',
      checkHow:
        'Request the vendor’s PCI HSM Security Policy and check the exact hardware/firmware versions and listed approval number.',
    },
    {
      id: 'pci-rung-statement',
      rungNumber: 3,
      label: 'PCI SSC 8 Dec 2026 Statement & Crypto Guidance',
      badge: 'Non-mandatory guidance',
      tone: 'info',
      proves:
        'Acceptable cryptographic minimums remain unchanged while urgency for migration planning has increased; Cryptography Guidance includes six crypto-agility recommendations.',
      doesNotProve:
        'Mandatory PQC requirements or dates — where Cryptography Guidance differs from official PCI standards, official standards always take precedence.',
      checkHow:
        'Pair PCI DSS requirement 12.3.3 cryptographic inventory tracking with your payment brands’ compliance program rules.',
    },
    {
      id: 'pci-rung-standards',
      rungNumber: 4,
      label: 'Current Public PCI Standards & Announcements',
      badge: 'No PQC algorithm or deadline',
      tone: 'ok',
      proves: `Across the ${readCount} public PCI SSC pages read for this module (as of ${PCI_AS_OF_LABEL}), PTS HSM v5.0 adds PQC considerations and definitions, while no public announcement names a PQC algorithm, parameter set, or PQC deadline.`,
      doesNotProve: `Does not cover the ${notUsedCount} non-public Document Library texts not reproduced here or the ${openCount} unread Cryptography Guidance text, nor future payment-brand mandates.`,
      checkHow:
        'Check the current PCI SSC Document Library editions and confirm validation obligations directly with each payment brand.',
    },
  ]
}

export const PciStackBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildPciStackZones(), [])
  return (
    <TrustBoundaryMap
      title="PCI Payment HSM Device Approval vs Entity Assessment Boundaries"
      description={`Separates what ${ANCHOR_SCENARIO.name} (${ANCHOR_SCENARIO.fictionalLabel}) proves at the vendor device boundary from operator entity assessments and separate FIPS 140-3 validation.`}
      zones={zones}
      crossings={[
        {
          id: 'pci-cross-deploy',
          from: 'pci-vendor-device',
          to: 'pci-operator-entity',
          label: 'Initial deployment handoff (PTS HSM → PIN / P2PE / KMO operator scope)',
          tone: 'info',
        },
        {
          id: 'pci-cross-fips',
          from: 'pci-separate-scheme',
          to: 'pci-vendor-device',
          label: 'CMVP FIPS 140-3 ≠ PTS HSM approval (check each PCI standard’s rules)',
          tone: 'warn',
        },
      ]}
      note={`Public PCI SSC pages verified as of ${PCI_AS_OF_LABEL}. Payment brands manage compliance programs and decide which entities must validate.`}
      source="PciCertification PCI_STACK & ANCHOR_SCENARIO"
    />
  )
}

export const PciPqcClaimLadderVisual: FC = () => {
  const rungs = useMemo(() => buildPciPqcRungs(), [])
  return (
    <ClaimScopeLadder
      title="PCI Post-Quantum Evidence & Claim-Scope Ladder"
      description="Separates vendor blog interviews and PTS listing notations from PCI SSC’s 8 December 2026 statement and current public standard announcements."
      rungs={rungs}
      defaultSelectedId="pci-rung-standards"
      note={`Reflects public PCI SSC pages as of ${PCI_AS_OF_LABEL}. Never treat a PTS PQC listing flag or Quantum Leap blog interview as a PCI algorithm mandate.`}
      source={`PciCertification PCI_PQC_FINDINGS (${PCI_PQC_FINDINGS.length} sources reviewed)`}
    />
  )
}
