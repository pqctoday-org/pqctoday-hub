// SPDX-License-Identifier: AGPL-3.0-only
import type { AvionicsProtocol } from './aerospaceConstants'

export const AVIONICS_PROTOCOLS: AvionicsProtocol[] = [
  {
    id: 'acars',
    name: 'ACARS',
    description:
      'Aircraft Communications Addressing and Reporting System. Digital data link for operational messages, weather, and maintenance. Text-based, limited payload. Message security is specified in ARINC 823 Part 1, though a 2024 research paper (IACR ePrint 2024/046) says this approach is rarely adopted by any major airlines.',
    maxPayloadBytes: 220,
    dataRateKbps: 2.4,
    linkType: 'VHF / HF / SATCOM',
    currentCrypto: 'None in typical use (ARINC 823 Part 1 message security is rarely adopted)',
    bidirectional: true,
    standardRef: 'ARINC 618 / ARINC 619 · ARINC 823 Part 1 (message security)',
    pqcOverhead: {
      mlkem768Bytes: 1088,
      mldsa65Bytes: 3309,
      mldsa44Bytes: 2420,
      lmsBytes: 2512,
      feasibility: 'infeasible',
      notes:
        'At 220 B per block, the ML-DSA-65 signature (3,309 B) alone needs at least 16 ACARS blocks per signed message, and LMS (H10/W4, 2,512 B) at least 12. These are lower bounds from signature bytes only: they exclude message content and framing, and they do not by themselves give the increase in VHF channel occupancy.',
    },
  },
  {
    id: 'cpdlc',
    name: 'CPDLC',
    description:
      'Controller-Pilot Data Link Communications. Safety-critical ATC text messages replacing voice. Strict latency requirements under FANS-1/A and ATN/CPDLC. A 2024 research paper (IACR ePrint 2024/046) says all CPDLC communications run over unencrypted and unauthenticated data links; it proposes two hybrid post-quantum key exchange protocols as a research proposal with an implementation, and several research proposals secure CPDLC over LDACS, a newer aeronautical data link.',
    maxPayloadBytes: 1024,
    dataRateKbps: 10,
    linkType: 'SATCOM (Inmarsat/Iridium) / VDL Mode 2',
    currentCrypto: 'None reported (2024 paper: unencrypted and unauthenticated data links)',
    bidirectional: true,
    standardRef: 'RTCA DO-258A / ED-100A (FANS 1/A) · DO-280B / ED-110B (ATN B1)',
    pqcOverhead: {
      mlkem768Bytes: 1088,
      mldsa65Bytes: 3309,
      mldsa44Bytes: 2420,
      lmsBytes: 2512,
      feasibility: 'marginal',
      notes:
        'PQC signatures exceed single-message capacity but CPDLC supports multi-part. 20-second latency budget on GEO SATCOM (600 ms RTT) leaves margin for PQC handshake overhead.',
    },
  },
  {
    id: 'ads-b',
    name: 'ADS-B',
    description:
      'Automatic Dependent Surveillance-Broadcast. Unauthenticated 112-bit position broadcasts on 1090 MHz. No encryption by design. Required in much controlled airspace.',
    maxPayloadBytes: 7,
    dataRateKbps: 1000,
    linkType: '1090 MHz broadcast',
    currentCrypto: 'None (unauthenticated)',
    bidirectional: false,
    standardRef: 'RTCA DO-260C / ICAO Annex 10 Vol IV',
    pqcOverhead: {
      mlkem768Bytes: 1088,
      mldsa65Bytes: 3309,
      mldsa44Bytes: 2420,
      lmsBytes: 2512,
      feasibility: 'infeasible',
      notes:
        '112-bit message format cannot carry any PQC signature. Authentication would require a new ICAO Annex 10 standard and receiver hardware upgrades across millions of installations worldwide.',
    },
  },
  {
    id: 'arinc-429',
    name: 'ARINC 429',
    description:
      'Legacy avionics data bus. Unidirectional 32-bit (4 B) words, of which 19 bits carry data, at up to 100 kbps. Found in most aircraft built before 2010. No native security.',
    maxPayloadBytes: 4,
    dataRateKbps: 100,
    linkType: 'Twisted pair (serial)',
    currentCrypto: 'None',
    bidirectional: false,
    standardRef: 'ARINC Specification 429',
    pqcOverhead: {
      mlkem768Bytes: 1088,
      mldsa65Bytes: 3309,
      mldsa44Bytes: 2420,
      lmsBytes: 2512,
      feasibility: 'infeasible',
      notes:
        '4 B word size is far too small for any cryptographic overhead. Security must be provided at higher layers or via gateway appliances translating to/from secure channels.',
    },
  },
  {
    id: 'arinc-664',
    name: 'ARINC 664 / AFDX',
    description:
      'Avionics Full-Duplex Switched Ethernet. Deterministic Ethernet for modern avionics (A380, A350, B787). Supports IP/UDP with bandwidth allocation.',
    maxPayloadBytes: 1471,
    dataRateKbps: 100_000,
    linkType: 'Ethernet (switched, deterministic)',
    currentCrypto: 'MACsec / IPsec (optional)',
    bidirectional: true,
    standardRef: 'ARINC Specification 664 Part 7',
    pqcOverhead: {
      mlkem768Bytes: 1088,
      mldsa65Bytes: 3309,
      mldsa44Bytes: 2420,
      lmsBytes: 2512,
      feasibility: 'fits',
      notes:
        'Ethernet frame capacity and high bandwidth make PQC feasible. ML-KEM-768 ciphertext fits in a single frame. ML-DSA-65 requires fragmentation but is manageable at 100 Mbps.',
    },
  },
  {
    id: 'mil-std-1553',
    name: 'MIL-STD-1553',
    description:
      'Military standard serial data bus. 1 Mbps shared bus with 16-bit data words. Used in fighters, bombers, helicopters, and military transports.',
    maxPayloadBytes: 64,
    dataRateKbps: 1000,
    linkType: 'Twisted pair (shared bus)',
    currentCrypto: 'Type 1 (classified)',
    bidirectional: true,
    standardRef: 'MIL-STD-1553C',
    pqcOverhead: {
      mlkem768Bytes: 1088,
      mldsa65Bytes: 3309,
      mldsa44Bytes: 2420,
      lmsBytes: 2512,
      feasibility: 'infeasible',
      notes:
        '64 B maximum message cannot carry PQC payloads. Gateway-mediated approach required: 1553 bus segment terminates at a PQC-capable gateway that bridges to secure Ethernet.',
    },
  },
  {
    id: 'link-16',
    name: 'Link 16',
    description:
      'Tactical data link for NATO forces. TDMA-based, frequency-hopping, 238 kbps per net. Carries situational awareness, targeting, and command data.',
    maxPayloadBytes: 105,
    dataRateKbps: 238,
    linkType: 'UHF (960-1215 MHz, frequency-hopping)',
    currentCrypto: 'Classified message and transmission security (details not public)',
    bidirectional: true,
    standardRef: 'MIL-STD-6016 / STANAG 5516',
    pqcOverhead: {
      mlkem768Bytes: 1088,
      mldsa65Bytes: 3309,
      mldsa44Bytes: 2420,
      lmsBytes: 2512,
      feasibility: 'infeasible',
      notes:
        'Public descriptions of Link 16 separate two security functions: message security (MSEC), which encrypts the message data at the link layer, and transmission security (TSEC), which shapes the transmitted waveform with frequency hopping, jitter, interleaving and scrambling. TSEC protects the waveform; it does not replace message encryption. Link 16 messages are small fixed-format words (STANAG 5516), far smaller than a PQC signature, so signatures do not fit inside them. The keys, devices and any migration path are classified, so this lesson does not describe them.',
    },
  },
]

/** PQC algorithm reference sizes for comparison charts */
export const PQC_ALGORITHM_SIZES = {
  'ML-KEM-768': { publicKey: 1184, ciphertext: 1088, label: 'ML-KEM-768' },
  'ML-KEM-512': { publicKey: 800, ciphertext: 768, label: 'ML-KEM-512' },
  'ML-DSA-65': { publicKey: 1952, signature: 3309, label: 'ML-DSA-65' },
  'ML-DSA-44': { publicKey: 1312, signature: 2420, label: 'ML-DSA-44' },
  // RFC 8554: LMOTS_SHA256_N32_W4 (p = 67) signature 4 + 32 + 67·32 = 2,180 B; LMS_SHA256_M32_H10 adds 4 + 4 + 10·32 → 2,508 B; the HSS header (L = 1) makes 2,512 B on the wire.
  'LMS-SHA256-H10-W4': { publicKey: 56, signature: 2512, label: 'LMS (H10/W4)' },
  'XMSS-SHA2-10-256': { publicKey: 64, signature: 2500, label: 'XMSS (H10)' },
  X25519: { publicKey: 32, ciphertext: 32, label: 'X25519 (classical)' },
  'ECDSA-P256': { publicKey: 64, signature: 64, label: 'ECDSA P-256 (classical)' },
} as const
