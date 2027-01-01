// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { ROAMING_PARTNERS } from '../data/roamingPartners'
import { TEST_FIGURES } from '../data/testResult'
import { BOARD_SYSTEMS } from '../data/priorityBoard'

function buildTelecomNetworkBoundary(): {
  zones: TrustBoundaryZone[]
  partnerCount: number
  systemCount: number
  figureCount: number
} {
  const directCount = ROAMING_PARTNERS.filter((p) => p.answers.mode === 'direct-tls-n32').length
  const prinsCount = ROAMING_PARTNERS.filter((p) => p.answers.mode === 'prins-ipx').length
  const diameterCount = ROAMING_PARTNERS.filter((p) => p.answers.mode === 'diameter-hop').length

  const systemById = (id: string) => BOARD_SYSTEMS.find((s) => s.id === id)
  const singleSa = TEST_FIGURES[0]
  const batchSa = TEST_FIGURES[1]

  const roamingNodes: TrustBoundaryNode[] = [
    {
      id: 'tel-roam-direct',
      label: 'SEPP Direct TLS (N32-c / N32-f)',
      sublabel: `${directCount} of ${ROAMING_PARTNERS.length} workshop partners · mutual TLS & hybrid ML-KEM key exchange`,
      badge: 'HNDL priority',
      tone: 'critical',
      detail:
        systemById('roaming-sepp')?.what ??
        'SEPPs negotiate N32-c security contexts for the N32-f forwarding plane over Direct TLS when no intermediary sits between partners.',
      risk: 'Joint testing and dual legacy/new root certificates are required for rolling migration without roaming outages.',
    },
    {
      id: 'tel-roam-prins',
      label: 'PRINS Through IPX Intermediaries',
      sublabel: `${prinsCount} workshop partner · IPX TLS 1.3, IKEv2/IPsec, JWE & phased JWS signatures`,
      badge: 'Intermediary',
      tone: 'warn',
      detail:
        'When an IPX intermediary modifies N32-f messages under policy, key establishment (TLS 1.3, IKEv2/IPsec, JWE) must migrate first to stop HNDL, while JWS and IPX PKI signatures migrate in phases.',
      risk: 'An operator cannot finish PRINS migration alone; traffic across unupgraded IPX hops stays exposed unless covered by a quantum-safe tunnel.',
    },
    {
      id: 'tel-roam-legacy',
      label: 'Diameter, S8 User Plane & IMS Roaming',
      sublabel: `${diameterCount} workshop partner · hop-by-hop NDS/IP on Diameter; S8 has no 3GPP encryption rule`,
      badge: 'Legacy gaps',
      tone: 'warn',
      detail:
        'Legacy Diameter links rely on hop-by-hop IPsec or TLS under NDS/IP, and home-routed S8 user-plane traffic has no 3GPP protection requirement.',
      risk: 'Where legacy nodes cannot be upgraded directly, operators evaluate quantum-safe tunneling on covered path segments.',
    },
  ]

  const ranNodes: TrustBoundaryNode[] = [
    {
      id: 'tel-ran-secgw',
      label: 'Base Station → SecGW IPsec (IKEv2)',
      sublabel:
        singleSa && batchSa
          ? `GSMA PQ.06 lab testbed: ${singleSa.before} → ${singleSa.after} (1 IKE SA); ${batchSa.before} → ${batchSa.after} (520 links)`
          : 'IPsec tunnels terminating RAN transport at the Security Gateway',
      badge: 'Lab caveat',
      tone: 'info',
      detail:
        systemById('ran-secgw')?.what ??
        'SecGWs terminate IPsec tunnels from base stations between the RAN and core network functions.',
      risk: 'GSMA PQ.06 tested 7 simulated ML-KEM-1024 ADDKEs on one specific system under test; measure your own SecGW hardware and settings (e.g. ML-KEM-768 with 1 ADDKE) before rollout.',
    },
    {
      id: 'tel-ran-mgmt',
      label: 'Equipment Management & PKI Links (O&M)',
      sublabel: 'Switches, routers, SecGW & base station HTTPS / SSH on staged vendor roadmaps',
      badge: 'Staged O&M',
      tone: 'warn',
      detail:
        systemById('mgmt-interfaces')?.what ??
        'Management interfaces across core and access nodes require protocol-by-protocol vendor PQC support.',
      risk: 'Support often lands for HTTPS before SSH; verify active posture with a deployed CBOM rather than a vendor support list.',
    },
  ]

  const coreNodes: TrustBoundaryNode[] = [
    {
      id: 'tel-core-sba',
      label: 'Service-Based Interfaces in the 5G Core (SBA)',
      sublabel: 'Internal SBI TLS 1.3 cipher suites (RFC 9954 hybrid study conclusions)',
      badge: 'Core TLS HNDL',
      tone: 'info',
      detail:
        systemById('sbi-5g-core')?.what ??
        'Control-plane network functions communicate over internal TLS service-based interfaces.',
      risk: 'Hybrid core components must stay compatible with non-hybrid network functions while 3GPP normative specs mature.',
    },
    {
      id: 'tel-core-tokens',
      label: 'Network Function Authorization Tokens (NRF)',
      sublabel: 'Internal access-token signatures (ECDSA → ML-DSA via RFC 9964 JOSE)',
      badge: 'Forgery risk',
      tone: 'warn',
      detail:
        systemById('nf-auth-tokens')?.what ??
        'Producer network functions verify signed NRF access tokens before serving consumer requests inside the 5G core.',
      risk: 'Token signatures face future forgery rather than SBI TLS HNDL; 3GPP study lists RFC 9964 for JOSE while normative specs are still pending.',
    },
    {
      id: 'tel-core-esim',
      label: 'Remote SIM Provisioning (eSIM / SM-DP+)',
      sublabel: 'GSMA SGP.02 / SGP.22 / SGP.32 profile delivery (DH key exchange today)',
      badge: 'Hardware limit',
      tone: 'warn',
      detail:
        systemById('remote-sim-provisioning')?.what ??
        'Remote SIM Provisioning delivers operator profile keys over Diffie-Hellman key exchange today.',
      risk: 'Some deployed eUICCs cannot become PQC-compatible via software updates alone, and leaked profiles expose full-lifetime device traffic.',
    },
    {
      id: 'tel-core-li',
      label: 'Lawful Interception (LIMF ↔ LEMF)',
      sublabel: 'Warrant & handover interfaces crossing to external law-enforcement facilities',
      badge: 'External peer',
      tone: 'critical',
      detail:
        systemById('lawful-interception')?.what ??
        'Updating the warrant and handover interfaces between operator LIMF and external LEMF is the first step.',
      risk: 'The external LEMF sits outside operator control; temporary quantum-safe tunneling may be needed while external peers upgrade.',
    },
    {
      id: 'tel-core-signing',
      label: 'VNF / CNF Software Image Signing',
      sublabel: 'Origin & tamper verification across OpenStack, VMware & Kubernetes pipelines',
      badge: 'Long lead time',
      tone: 'ok',
      detail:
        systemById('software-image-signing')?.what ??
        'Signing tools such as Cosign verify origin and integrity of VNF and CNF images.',
      risk: 'GSMA notes that updating software-signing mechanisms can take longer than migrating encryption links even though signing does not face HNDL.',
    },
  ]

  const zones: TrustBoundaryZone[] = [
    {
      id: 'tel-zone-roaming',
      label: 'Inter-Operator Roaming Boundary',
      sublabel: `SEPP N32, PRINS IPX, Diameter & S8 across ${ROAMING_PARTNERS.length} partner scenarios`,
      badge: `${roamingNodes.length} interfaces`,
      kind: 'external',
      nodes: roamingNodes,
    },
    {
      id: 'tel-zone-ran',
      label: 'RAN-to-Core Transport & O&M Boundary',
      sublabel: 'Base station → SecGW IPsec (GSMA PQ.06) plus management & PKI links',
      badge: `${ranNodes.length} links`,
      kind: 'boundary',
      nodes: ranNodes,
    },
    {
      id: 'tel-zone-core',
      label: '5G Core SBA, eSIM & Operations Boundary',
      sublabel: 'Core SBIs, NRF tokens, eSIM SM-DP+, Lawful Interception & image signing',
      badge: `${coreNodes.length} systems`,
      kind: 'protected',
      nodes: coreNodes,
    },
  ]

  return {
    zones,
    partnerCount: ROAMING_PARTNERS.length,
    systemCount: BOARD_SYSTEMS.length,
    figureCount: TEST_FIGURES.length,
  }
}

function buildTelecomEvidenceLadder(): {
  rungs: ClaimLadderRung[]
  figureCount: number
  systemCount: number
} {
  const rungs: ClaimLadderRung[] = [
    {
      id: 'tel-rung-vcbom',
      rungNumber: 1,
      label: 'Vendor CBOM (ATIS / CycloneDX 1.7)',
      badge: 'Product capability',
      tone: 'neutral',
      proves:
        'Documents which cryptographic algorithms, key sizes, and PQC protocols a vendor product supports in a release.',
      doesNotProve:
        'Does not prove which cipher suites or hybrid groups are enabled, active, or interoperable in your live operator network.',
      checkHow:
        'Vendor-supplied CycloneDX 1.7 CBOM paired with staged protocol roadmaps (e.g. HTTPS before SSH).',
    },
    {
      id: 'tel-rung-dcbom',
      rungNumber: 2,
      label: 'Deployed CBOM & Operator Lab Tests',
      badge: 'Network evidence',
      tone: 'ok',
      proves:
        'Confirms what cryptography is actually active on your nodes and measures tunnel setup, fragmentation, and dual-root handling on your own SecGW and SEPP hardware.',
      doesNotProve:
        'A single-operator lab test does not prove cross-operator roaming or IPX intermediary interoperability until run jointly with each partner.',
      checkHow:
        'Deployed CBOM export plus SecGW reconnection timing under full site load with ML-KEM-768 and 1 ADDKE.',
    },
    {
      id: 'tel-rung-studies',
      rungNumber: 3,
      label: 'Pre-Normative Technical Studies (3GPP TR 33.703 / O-RAN / GSMA PQ.06)',
      badge: `${TEST_FIGURES.length} PQ.06 test figures`,
      tone: 'info',
      proves:
        'Records architecture options, study conclusions, and prototype verification results in a specific test environment (e.g. PQ.06 testing 7 simulated ML-KEM-1024 ADDKEs).',
      doesNotProve:
        'Does not provide finalized normative 3GPP standards or predict latency on your production gateways and configurations.',
      checkHow:
        'GSMA PQ.06 prototype report (May 2026) and 3GPP study conclusions feeding future normative work.',
    },
    {
      id: 'tel-rung-playbooks',
      rungNumber: 4,
      label: 'Industry Playbooks & Regional Roadmaps (GSMA PQ.01–PQ.08 / EU NIS CG)',
      badge: `${BOARD_SYSTEMS.length} priority-board systems`,
      tone: 'warn',
      proves:
        'Establishes six operator prioritization criteria (criticality, security property, time to update, exposure, ability to hide, regulation) and regional transition targets (e.g. EU end-2030 high-risk / end-2035 medium-risk guidance).',
      doesNotProve:
        'Does not prescribe one universal migration order — GSMA leaves prioritization to risk owners based on business priorities and partner dependencies.',
      checkHow:
        'Joint operator-vendor-partner transition roadmap aligned with national guidance and business risk appetite.',
    },
  ]

  return {
    rungs,
    figureCount: TEST_FIGURES.length,
    systemCount: BOARD_SYSTEMS.length,
  }
}

export const TelecomNetworkBoundaryVisual: FC = () => {
  const { zones, partnerCount, systemCount, figureCount } = useMemo(
    () => buildTelecomNetworkBoundary(),
    []
  )
  return (
    <TrustBoundaryMap
      title="Operator PQC Boundaries: Roaming SEPPs, RAN-to-Core SecGWs & 5G Core"
      description="Maps rolling telecom migration across inter-operator roaming links, RAN-to-core IPsec gateways, and core SBA, eSIM, lawful interception, and O&M systems."
      zones={zones}
      crossings={[
        {
          id: 'tel-cross-roam',
          from: 'tel-zone-roaming',
          to: 'tel-zone-core',
          label: 'Rolling partner cutover: Direct TLS N32 hybrid ML-KEM vs IPX PRINS & tunnels',
          tone: 'critical',
        },
        {
          id: 'tel-cross-ran',
          from: 'tel-zone-ran',
          to: 'tel-zone-core',
          label: 'Base station → SecGW IKEv2 hybrid key exchange + quantum-safe O&M / PKI links',
          tone: 'info',
        },
      ]}
      note={`Synthesizes all ${partnerCount} roaming partner scenarios, ${figureCount} GSMA PQ.06 lab testbed figures, and ${systemCount} operator priority-board systems.`}
      source={`TelecomPqc ROAMING_PARTNERS (${partnerCount}), TEST_FIGURES (${figureCount}) & BOARD_SYSTEMS (${systemCount})`}
    />
  )
}

export const TelecomEvidenceLadderVisual: FC = () => {
  const { rungs, figureCount, systemCount } = useMemo(() => buildTelecomEvidenceLadder(), [])
  return (
    <ClaimScopeLadder
      title="Telecom PQC Evidence & Publication Scope Ladder"
      description="Separates vendor product claims and pre-normative studies from deployed CBOM verification, operator lab testing, and regional roadmaps."
      rungs={rungs}
      note={`Covers ${figureCount} GSMA PQ.06 lab figures and ${systemCount} operator system families — always distinguish vendor support claims from active, jointly tested network posture.`}
      source={`TelecomPqc TEST_FIGURES (${figureCount}) & BOARD_SYSTEMS (${systemCount})`}
    />
  )
}
