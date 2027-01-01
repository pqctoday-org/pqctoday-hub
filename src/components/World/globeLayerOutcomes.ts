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

const rfc = (number: number, title: string): OutcomeSource => ({
  label: `RFC ${number}: ${title} (saved 31 Dec 2026)`,
  href: `https://www.rfc-editor.org/rfc/rfc${number}`,
})
const RFC_6811 = rfc(6811, 'BGP Prefix Origin Validation')
const RFC_8205 = rfc(8205, 'BGPsec Protocol Specification')
/** States that route leaks are outside what BGP path security covers. */
const RFC_7132 = rfc(7132, 'Threat Model for BGP Path Security')

/** Kinds of site whose service is the remote control of substations and plant. */
const REMOTE_CONTROL: { normal: GlobeOutcome; quantum: GlobeOutcome } = {
  normal: {
    indicator: 'Control commands authenticated',
    impact:
      'Where cryptography protects control commands and sensor telemetry, the method differs by protocol. IEC 62351, used to secure IEC 61850 substation automation, provides for TLS with X.509 certificates on TCP/IP connections. DNP3 Secure Authentication, as a 2019 US national laboratory report describes it, relies on pre-shared keys to authenticate messages, and lets them be changed remotely under symmetric or asymmetric cryptography.',
    useCaseId: 'energy-scada',
    algorithm: 'RSA, ECDSA, ECDH (use case energy-scada)',
    sources: [lib('PNNL-29313-RADIANCE')],
  },
  quantum: {
    attack: 'forgeLater',
    indicator: 'Malware passes Secure Boot',
    impact:
      'Secure Boot checks signatures so that only trusted core software and firmware start. Where those are classical public-key signatures such as RSA or ECDSA, an attacker with a powerful enough quantum computer could forge them. Malware could then pass Secure Boot on an operational technology system and leave a lasting backdoor. If that let an attacker falsify control signals in power generation, it could cause large-scale disruption or safety incidents.',
    useCaseId: 'energy-scada',
    algorithm: 'RSA, ECDSA (source); RSA, ECDSA, ECDH (use case energy-scada)',
    sources: [
      lib('US-CISA-PQC-OT-2024'),
      lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr'),
    ],
  },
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
        'IP address holders use signed Route Origin Authorizations in RPKI to state which networks may originate routes for their addresses, so routers can flag an announcement from an unauthorized origin network. BGPsec, where it is used, adds a signature for each network on the path. Neither BGPsec nor origin checks are designed to stop route leaks, where a network passes routes on beyond their intended scope.',
      useCaseId: 'telco-routing',
      algorithm: 'RSA, ECDSA (use case telco-routing)',
      sources: [RFC_6811, RFC_8205, RFC_7132],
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
        'Where cryptography protects control commands and sensor telemetry, the method differs by protocol. IEC 62351, used to secure IEC 61850 substation automation, provides for TLS with X.509 certificates on TCP/IP connections. DNP3 Secure Authentication, as a 2019 US national laboratory report describes it, relies on pre-shared keys to authenticate messages, and lets them be changed remotely under symmetric or asymmetric cryptography.',
      useCaseId: 'energy-scada',
      algorithm: 'RSA, ECDSA, ECDH (use case energy-scada)',
      sources: [lib('PNNL-29313-RADIANCE')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Malware passes Secure Boot',
      impact:
        'Secure Boot checks signatures so that only trusted core software and firmware start. Where those are classical public-key signatures such as RSA or ECDSA, an attacker with a powerful enough quantum computer could forge them. Malware could then pass Secure Boot on an operational technology system and leave a lasting backdoor. If that let an attacker falsify control signals in power generation, it could cause large-scale disruption or safety incidents.',
      useCaseId: 'energy-scada',
      algorithm: 'RSA, ECDSA (source); RSA, ECDSA, ECDH (use case energy-scada)',
      sources: [
        lib('US-CISA-PQC-OT-2024'),
        lib('Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr'),
      ],
    },
  },
  'grid-interconnectors': REMOTE_CONTROL,
  // The utility room's scenes are about customers' meters, which a power plant does not run.
  'coal-generation': REMOTE_CONTROL,
  'gas-generation': REMOTE_CONTROL,
  'renewable-generation': REMOTE_CONTROL,
  'hydro-generation': {
    normal: {
      indicator: 'Control commands authenticated',
      impact:
        'Where cryptography protects control commands and sensor telemetry, the method differs by protocol. IEC 62351, used to secure IEC 61850 substation automation, provides for TLS with X.509 certificates on TCP/IP connections. DNP3 Secure Authentication, as a 2019 US national laboratory report describes it, relies on pre-shared keys to authenticate messages, and lets them be changed remotely under symmetric or asymmetric cryptography.',
      useCaseId: 'water-dams',
      algorithm: 'RSA, ECDH, Diffie-Hellman (use case water-dams)',
      sources: [lib('PNNL-29313-RADIANCE')],
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Malware passes Secure Boot',
      impact:
        'Secure Boot checks signatures so that only trusted core software and firmware start. Where those are classical public-key signatures such as RSA or ECDSA, an attacker with a powerful enough quantum computer could forge them. Malware could then pass Secure Boot on an operational technology system and leave a lasting backdoor. If that let an attacker falsify control signals in power generation, it could cause large-scale disruption or safety incidents.',
      useCaseId: 'water-dams',
      algorithm: 'RSA, ECDSA (source); RSA, ECDH, Diffie-Hellman (use case water-dams)',
      sources: [
        lib('US-CISA-PQC-OT-2024'),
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
