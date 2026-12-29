// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the AutomotivePQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'automotive-pqc',
  version: '1.1.0',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('NIST SP 800-88'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('NSA CNSA 2.0'),
    getStandard('NSM-10'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module labels an AES-GCM mechanism it describes as conforming to SP 800-38D
    // and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "SP 800-38D" against a row filed as NIST-SP-800-38D.
    getStandard('NIST-SP-800-38D'),
    // DECLARED 2026-08-23: this module names SP 800-38B as the CMAC specification and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-38B" against a row filed as NIST-SP-800-38B-Recommendation-for-Block-Cipher-Modes-of-Ope.
    getStandard('NIST-SP-800-38B-Recommendation-for-Block-Cipher-Modes-of-Ope'),
    // DECLARED 2026-08-23: this module names "ISO/IEC 11889" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('ISO-IEC-11889-2015-Information-technology-Trusted-Platform-M'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('UN-Regulation-No-155-Cyber-Security-and-Cyber-Security-Manag'), // m-automotive-pqc: 155
    getStandard('UNECE-R156'), // m-automotive-pqc: 156
    getStandard('ISO-26262-Road-vehicles-Functional-safety'), // m-automotive-pqc: ISO 26262:2018
    getStandard('A-Standard-for-the-Transmission-of-IP-Datagrams-over-Etherne'), // m-automotive-pqc: 1,500
    getStandard('Cards-and-security-devices-for-personal-identification-Conta'), // m-automotive-pqc: ISO 14443
    getStandard('Cards-and-security-devices-for-personal-identification-Conta-2'), // m-automotive-pqc: ISO 14443-4
    getStandard('IEEE-Standard-for-Ethernet'), // m-automotive-pqc: IEEE 802.3
    getStandard('IEEE-Standard-for-Wireless-Access-in-Vehicular-Environments'), // m-automotive-pqc: IEEE 1609.2
    getStandard('ISO-10681-1-2010-Road-vehicles-Communication-on-FlexRay-Part'), // m-automotive-pqc: ISO 10681:2010
    getStandard('ISO-11898-1-2024-Road-vehicles-Controller-area-network-CAN-P'), // m-automotive-pqc: ISO 11898-1:2024
    getStandard('ISO-21448-2022-Road-vehicles-Safety-of-the-intended-function'), // m-automotive-pqc: ISO 21448
    getStandard('ISO-SAE-21434-2021-Road-vehicles-Cybersecurity-engineering'), // m-automotive-pqc: 21434
    getStandard('Road-vehicles-Vehicle-to-grid-communication-interface-Part-1'), // m-automotive-pqc: ISO 15118
    getStandard('Road-vehicles-Vehicle-to-grid-communication-interface-Part-2'), // m-automotive-pqc: ISO 15118-20
    getStandard('Use-of-FN-DSA-in-TLS-1-3'), // m-automotive-pqc: 666 bytes
    getStandard('IEEE-Std-802-3bp-2016-1000BASE-T1-PHY'), // m-automotive-pqc: 1000
    // V2X, CNSA 2.0, AUTOSAR Classic, hybrid TLS and OCPP sources named in the Introduction
    getStandard('ETSI-TR-103-949'),
    getStandard('C-ITS-Certificate-Policy-Release-3.0'),
    getStandard('BSI-CC-PP-0114-V2X-HSM'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('NIST SP 800-208'),
    getStandard('AUTOSAR-CP-SWS-CryptoDriver-R23-11'),
    getStandard('RFC-10024'),
    getStandard('NIST IR 8547'),
    getStandard('NIST SP 800-37'),
    getStandard('US-CISA-PQC-OT-2024'),
    getStandard('RFC 9019'),
    getStandard('ETSI-TS-103-097-V2-2-1-ITS-Security-Header-and-Certificate-Formats'),
    getStandard('PKI-Consortium-Post-Quantum-Cryptography-Conference-2025-Kua'),
    getStandard('AUTOSAR-CP-SWS-SecureOnboardCommunication-R25-11'),
    getStandard('GSMA-PQ-08-Post-Quantum-Cryptography-for-Automotive-Impact-A'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('BSI TR-02102-1'),
    getStandard('CIR-EU-2024-482-EUCC-Cybersecurity-Certification-Scheme'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Current-Affairs-A-Security-Measurement-Study-of-CCS-EV-Charg'),
    getStandard('EU-Roadmap-on-PQC-Frequently-Asked-Questions'),
    getStandard('FIPS-197'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST IR 8413'),
    getStandard('NIST-SP-800-193'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC-9124'),
    getStandard('RFC-9955-Hybrid-Signature-Spectrums'),
    getStandard('Specification-of-Crypto-Service-Manager-AUTOSAR-CP-R24-11'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('UNECE-WP29-R155'),
    getStandard('Versatile-Quantum-Safe-Hybrid-Key-Exchange-and-Its-Applicati'),
    getStandard('When-Cryptography-Needs-a-Hand-Practical-Post-Quantum-Authen'),
    getStandard('draft-ietf-pquip-pqc-hsm-constrained-12'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('FN-DSA-512'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    {
      label: CNSA_PHASE_OUT_LABEL,
      year: CNSA_2_0.softwareExclusive,
      source: 'CNSA 2.0',
    },
  ],

  narratives: {
    overview:
      'Advanced-level module (85 min, 6 workshop steps) covering post-quantum cryptography migration for the automotive industry — an ecosystem with stringent functional safety requirements (ISO 26262), 15-year vehicle lifetimes that may run past the arrival of a large quantum computer (nobody knows the date), complex in-vehicle network topologies, and a global OTA update infrastructure that is itself a primary attack surface.',
    keyConcepts:
      'Vehicle electrical architecture evolution: Domain-based architecture (separate ECUs per domain: powertrain, chassis, ADAS, body, infotainment, connectivity, each with domain controller) vs. zonal architecture (physical zones with high-performance central compute nodes — HPCs — aggregating control from multiple domains). ADAS zone is the most security-critical domain in both architectures; zonal HPCs introduce new PQC upgrade points at zone boundaries.',
    workshopSummary:
      'VehicleArchitectureMapper — Compare domain-based vs. zonal architectures; identify crypto upgrade points at domain controllers, zone HPCs, and gateway ECUs; map PQC feasibility to each internal bus type. SensorDataIntegritySimulator — Turn example sensor profiles on and off, and compare each algorithm’s signing time, verification time and signature size with the sensor’s assumed message rate and time budget; V2X Channel Load panel (model estimate) sums BSM signature bytes across vehicles in range at 10 Hz (SAE J2945/1) against the 6 Mbps IEEE 802.11p default rate — ML-DSA-44 signatures alone fill it at ~30 vehicles, FN-DSA-512 at ~112, ECDSA P-256 at ~1,171; ignores payload, IEEE 1609.2 headers, certificate attachment and MAC/PHY/CSMA overhead, so congestion starts lower. US V2X has moved from DSRC to C-V2X (a 2020 FCC order, then the FCC Second Report and Order, ET Docket 19-138, adopted November 2024). See /learn/iot-pqc for constrained-device context.',
    relatedStandards:
      'ISO 26262 — Functional Safety for Road Vehicles (ASIL A–D classification). ISO/SAE 21434:2021 — Road Vehicles Cybersecurity Engineering. ISO 21448 (SOTIF) — Safety of the Intended Functionality. UNECE WP.29 Regulation 155 — Cybersecurity Management System (CSMS). UNECE WP.29 Regulation 156 — Software Update Management System (SUMS). AUTOSAR SecOC — Secure Onboard Communication specification. CCC Digital Key 3.0 — Car Connectivity Consortium specification.',
  },
}
