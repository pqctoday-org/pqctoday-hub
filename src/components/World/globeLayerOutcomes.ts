// SPDX-License-Identifier: AGPL-3.0-only
// What the Globe shows for kinds of site whose City room does not describe them (owner-approved
// 10 Dec 2026). Each scene retells what its sources state, and only that: what breaks, the impact
// and its scale come from the source, nothing is added. A kind of site with no documented threat
// has no scene, and neither does one whose scene no use case of its building describes (Bitcoin
// mining: the card's note already says what it uses). `algorithm` says where it comes from: "(use case …)" is the Industry Landscape
// record the card already shows; "(source)" or no mark is named by the source itself.
import { libraryHref } from '@/components/Algorithms/libraryRef'
import type { RoomOutcome } from './cityRooms'
import { libraryData } from '@/data/libraryData'
import { threatsData } from '@/data/threatsData'
import { threatHeadline, threatsUrl } from './cityThreats'

export interface OutcomeSource {
  label: string
  href: string
}

export interface GlobeOutcome extends RoomOutcome {
  /** The Industry Landscape use case the scene is about. */
  useCaseId: string
  algorithm: string
  /** The Threats and Library records it retells, or an outside page with the day it was saved. */
  sources: OutcomeSource[]
}

const lib = (id: string): OutcomeSource => {
  const item = libraryData.find((l) => l.referenceId === id)
  return { label: `Library: ${item?.documentTitle ?? id}`, href: libraryHref(id) }
}
const threat = (id: string): OutcomeSource => {
  const record = threatsData.find((t) => t.threatId === id)
  return {
    label: `Threats: ${record ? threatHeadline(record) : id}`,
    href: threatsUrl(record?.industry ?? '', id),
  }
}

/** Not in the Library: cited by its address and the day the copy was saved. */
const OSNMA_ASSESSMENT: OutcomeSource = {
  label:
    'Assessment of Cryptographic Approaches for Quantum-Resistant Galileo OSNMA (saved 10 Dec 2026)',
  href: 'https://navi.ion.org/content/71/2/navi.648',
}

/** Globe layer id → its scenes, where the City room does not fit or there is none. */
export const GLOBE_LAYER_OUTCOMES: Record<
  string,
  { normal?: GlobeOutcome; quantum?: GlobeOutcome }
> = {
  'dns-root': {
    normal: {
      indicator: 'Root zone signatures check out',
      impact:
        'DNSSEC signs zone records, and validating resolvers check those signatures against a chain of trust anchored at the root zone.',
      useCaseId: 'cross-dnssec',
      algorithm: 'RSA, ECDSA, EdDSA (use case cross-dnssec)',
      sources: [lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Forged DNS answers look valid',
      impact:
        'If a quantum-capable adversary could forge DNSSEC signatures, it could poison caches and take over zones in ways that appear fully valid to resolvers. It could redirect traffic for entire domains, affecting email delivery, HTTPS validation and any service relying on DNS.',
      useCaseId: 'cross-dnssec',
      algorithm: 'RSA, ECDSA, EdDSA (use case cross-dnssec)',
      sources: [
        threat('CROSS-009'),
        lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr'),
      ],
    },
  },
  'internet-exchanges': {
    normal: {
      indicator: 'Routes match signed authorizations',
      impact:
        'RPKI binds IP address blocks to the networks allowed to announce them through signed Route Origin Authorizations. With BGPsec, these checks prevent route hijacks and leaks while the signatures are valid.',
      useCaseId: 'telco-routing',
      algorithm: 'RSA, ECDSA (use case telco-routing)',
      sources: [lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Forged route authorizations',
      impact:
        "A quantum computer capable of breaking RSA would let an attacker forge any RPKI signature. The attacker could then authorize their own route and revoke legitimate ones, so legitimate routes appear invalid and the attacker's route appears valid. That makes the BGP attack more effective than one without route origin validation.",
      useCaseId: 'telco-routing',
      algorithm: 'RSA (source); RSA, ECDSA (use case telco-routing)',
      sources: [threat('CROSS-010')],
    },
  },
  'grid-operators': {
    normal: {
      indicator: 'Control commands authenticated',
      impact:
        'Control systems use protocols such as IEC 62351/IEC 61850 and DNP3-SAv5, which rely on TLS, X.509 certificates and ECDH key exchange to authenticate and protect control commands and sensor telemetry. These protections are critical in power generation.',
      useCaseId: 'energy-scada',
      algorithm: 'RSA, ECDSA, ECDH (use case energy-scada)',
      sources: [lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Unauthorised firmware installed',
      impact:
        "Operational technology devices that check firmware updates and secure boot with RSA signatures are exposed: Shor's algorithm provides a means of breaking RSA, so adversaries could forge these signatures, enabling unauthorised firmware installation and the spread of malware or backdoors. In power generation, falsified control signals can cause large-scale disruption or safety incidents.",
      useCaseId: 'energy-scada',
      algorithm: 'RSA (source); RSA, ECDSA, ECDH (use case energy-scada)',
      sources: [
        threat('CRIT-002'),
        lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr'),
      ],
    },
  },
  'grid-interconnectors': {
    normal: {
      indicator: 'Control commands authenticated',
      impact:
        'Control systems use protocols such as IEC 62351/IEC 61850 and DNP3-SAv5, which rely on TLS, X.509 certificates and ECDH key exchange to authenticate and protect control commands and sensor telemetry. These protections are critical in power generation.',
      useCaseId: 'energy-scada',
      algorithm: 'RSA, ECDSA, ECDH (use case energy-scada)',
      sources: [lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Unauthorised firmware installed',
      impact:
        "Operational technology devices that check firmware updates and secure boot with RSA signatures are exposed: Shor's algorithm provides a means of breaking RSA, so adversaries could forge these signatures, enabling unauthorised firmware installation and the spread of malware or backdoors. In power generation, falsified control signals can cause large-scale disruption or safety incidents.",
      useCaseId: 'energy-scada',
      algorithm: 'RSA (source); RSA, ECDSA, ECDH (use case energy-scada)',
      sources: [
        threat('CRIT-002'),
        lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr'),
      ],
    },
  },
  'hydro-generation': {
    normal: {
      indicator: 'Control commands authenticated',
      impact:
        'Control systems use protocols such as IEC 62351/IEC 61850 and DNP3-SAv5, which rely on TLS, X.509 certificates and ECDH key exchange to authenticate and protect control commands and sensor telemetry. These protections are critical in power generation.',
      useCaseId: 'water-dams',
      algorithm: 'RSA, ECDH, Diffie-Hellman (use case water-dams)',
      sources: [lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Unauthorised firmware installed',
      impact:
        "Operational technology devices that check firmware updates and secure boot with RSA signatures are exposed: Shor's algorithm provides a means of breaking RSA, so adversaries could forge these signatures, enabling unauthorised firmware installation and the spread of malware or backdoors. In power generation, falsified control signals can cause large-scale disruption or safety incidents.",
      useCaseId: 'water-dams',
      algorithm: 'RSA (source); RSA, ECDH, Diffie-Hellman (use case water-dams)',
      sources: [
        threat('CRIT-002'),
        lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr'),
      ],
    },
  },
  'validator-hosting': {
    normal: {
      indicator: 'Validator attestations signed',
      impact:
        "In Ethereum's proof-of-stake consensus layer, validator attestations rely on BLS12-381 elliptic-curve signatures.",
      useCaseId: 'crypto-consensus',
      algorithm: 'ECDSA, BLS (use case crypto-consensus)',
      sources: [lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Consensus signatures forgeable',
      impact:
        "Ethereum's externally owned accounts use ECDSA secp256k1 and its validator attestations use BLS12-381 elliptic-curve signatures, so a quantum attack could threaten both transaction integrity and consensus-layer security at the same time.",
      useCaseId: 'crypto-consensus',
      algorithm: 'ECDSA secp256k1, BLS12-381',
      sources: [lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr')],
    },
  },
  'emergency-services': {
    normal: {
      indicator: 'Identity cards and certificates trusted',
      impact:
        "PIV cards, digital certificates and the Federal PKI's trust infrastructure secure federal operations.",
      useCaseId: 'gov-piv-credentials',
      algorithm: 'RSA, ECDSA, ECDH, AES (use case gov-piv-credentials)',
      sources: [lib('GSA-FICAM-PQC-Readiness')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Federal identity cryptography exposed',
      impact:
        'Quantum computers could break the algorithms that protect federal identity systems. Every PIV card, digital certificate and secure connection in the Federal PKI relies on cryptography they could compromise.',
      useCaseId: 'gov-piv-credentials',
      algorithm: 'RSA, ECDSA, ECDH (use case gov-piv-credentials)',
      sources: [lib('GSA-FICAM-PQC-Readiness')],
    },
  },
  'navigation-satellites': {
    normal: {
      indicator: 'Navigation data authenticated',
      impact:
        "Galileo's OSNMA lets receivers authenticate navigation data: the root of its TESLA key chain is signed with ECDSA, and its data travel in the Open Service signal.",
      useCaseId: 'aero-galileo-osnma',
      algorithm: 'ECDSA (OSNMA root key), TESLA MACs',
      sources: [lib('Galileo-OSNMA-SIS-ICD')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Navigation authentication at risk',
      impact:
        "If a future quantum computer can run Shor's algorithm, the elliptic-curve public-key system OSNMA uses would become vulnerable, putting the whole system at risk. A published assessment found OSNMA not yet capable of facing quantum threats and in need of significant changes.",
      useCaseId: 'aero-galileo-osnma',
      algorithm: 'ECDSA (use case aero-galileo-osnma)',
      sources: [OSNMA_ASSESSMENT],
    },
  },
  'pharma-manufacturing': {
    normal: {
      indicator: 'Drug tracing steps set out',
      impact:
        'The Drug Supply Chain Security Act outlines steps toward an electronic, interoperable way to identify and trace certain prescription drugs at the package level as they move through the supply chain, to help keep harmful drugs out.',
      useCaseId: 'hlth-supply',
      algorithm: 'RSA, ECDSA (use case hlth-supply)',
      sources: [lib('FDA-Drug-Supply-Chain-Security-Act-DSCSA')],
    },
  },
}
