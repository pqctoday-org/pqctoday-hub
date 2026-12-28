// SPDX-License-Identifier: AGPL-3.0-only

export type VendorTier = 'enterprise' | 'mid-market' | 'open-source'
export type PQCReadiness = 'ga' | 'beta' | 'roadmap' | 'not-planned'
export type TrafficDirection = 'north-south' | 'east-west'

export interface NGFWVendor {
  id: string
  name: string
  product: string
  tier: VendorTier
  pqcReadiness: PQCReadiness
  tlsInspectionPQC: boolean
  mlKemSupport: boolean
  mlDsaSupport: boolean
  hybridSupport: boolean
  /** Omitted when the vendor's own pages do not say. */
  roadmapYear?: number
  hardwareOffload: boolean
  notes: string
}

export interface TrafficType {
  id: string
  name: string
  direction: TrafficDirection
  description: string
  pqcImpact: string
  certSizeImpact: string
  inspectionComplexity: 'low' | 'medium' | 'high' | 'very-high'
}

export interface InspectionChallenge {
  id: string
  title: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  mitigation: string
  affectedVendors: string[]
}

export interface ZeroTrustComponent {
  id: string
  name: string
  description: string
  pqcMigrationPath: 'hybrid' | 'pure-pqc' | 'classical' | 'not-applicable'
  migrationComplexity: 'low' | 'medium' | 'high'
  keyAlgorithm: string
  notes: string
}

export interface IDSRuleCategory {
  id: string
  name: string
  description: string
  examplePatterns: string[]
  falsePositiveRisk: 'low' | 'medium' | 'high'
  detectionCoverage: number // 0-100%
  enabled: boolean
}

export interface CipherSuite {
  id: string
  name: string
  type: 'classical' | 'hybrid' | 'pqc'
  keyExchange: string
  authentication: string
  encryption: string
  certSizeKB: number
  hardwareOffloadRequired: boolean
  quantumSafe: boolean
}

export interface HardwareTier {
  id: string
  name: string
  description: string
  maxConnectionsSec: number
  supportsHardwareOffload: boolean
  pqcRecommendation: string
}

// ── NGFW Vendors ──────────────────────────────────────────────────────────────

export const NGFW_VENDORS: NGFWVendor[] = [
  {
    id: 'cisco-firepower',
    name: 'Cisco',
    product: 'ASA / Secure Firewall Threat Defense (FTD)',
    tier: 'enterprise',
    pqcReadiness: 'roadmap',
    tlsInspectionPQC: false,
    mlKemSupport: false,
    mlDsaSupport: false,
    hybridSupport: false,
    roadmapYear: 2027,
    hardwareOffload: true,
    notes:
      'The Cisco Secure Firewall roadmap blog (13 April 2026) says ML-KEM support, which lets VPN tunnels gain post-quantum resilience, arrives in FTD 10.5 and ASA 9.25, then targeted for late 2026. Cisco’s quantum-safe roadmap (7 December 2026) targets post-quantum IPsec, SSH and TLS decryption on its firewalls by June 2027. ML-DSA and SLH-DSA support is planned for FTD/ASA 11.0, in the second half of calendar year 2027. Cisco says delivery timelines are subject to change.',
  },
  {
    id: 'palo-alto-ngfw',
    name: 'Palo Alto Networks',
    product: 'PAN-OS 12.1 Orion',
    tier: 'enterprise',
    pqcReadiness: 'ga',
    tlsInspectionPQC: true,
    mlKemSupport: true,
    mlDsaSupport: false, // the vendor's pages do not state ML-DSA support
    hybridSupport: true,
    roadmapYear: 2025,
    hardwareOffload: true,
    notes:
      'PAN-OS 12.1 Orion adds a quantum readiness inventory, cipher translation (the firewall translates between post-quantum and classical encryption) and new NGFW models built to decrypt and inspect PQC-encrypted traffic. The Palo Alto Networks pages cited here do not say that decryption supports ML-DSA; PAN-OS 12.1 can generate ML-DSA certificates.',
  },
  {
    id: 'fortinet-fortigate',
    name: 'Fortinet',
    product: 'FortiGate (FortiOS)',
    tier: 'enterprise',
    pqcReadiness: 'ga',
    tlsInspectionPQC: true,
    mlKemSupport: true,
    mlDsaSupport: true,
    hybridSupport: true,
    hardwareOffload: true,
    notes:
      'Fortinet documents hybrid post-quantum key exchange for IPsec from FortiOS 7.6.1 (RFC 9370, with ML-KEM) and in SSL deep inspection in flow mode from 7.6.5. FortiOS 8.0 adds it in proxy mode, plus ML-DSA and SLH-DSA signature authentication for IKEv2 VPNs; FortiOS 8.0.1 adds ML-DSA in TLS deep inspection.',
  },
  {
    id: 'juniper-srx',
    name: 'Juniper Networks',
    product: 'SRX Series (Junos)',
    tier: 'enterprise',
    pqcReadiness: 'beta',
    tlsInspectionPQC: false,
    mlKemSupport: false,
    mlDsaSupport: false,
    hybridSupport: false,
    hardwareOffload: false,
    notes:
      'Junos OS 25.4R1 adds ML-DSA-87 signatures for software images only, not for TLS or IKE. For IPsec, Juniper documents post-quantum pre-shared keys (RFC 8784), long secret keys that both VPN peers must already hold; an ML-KEM hybrid IKEv2 key exchange is not yet shipping as of Junos OS 26.2R1. No public Juniper PQC roadmap was found (checked December 2026).',
  },
  {
    id: 'check-point',
    name: 'Check Point',
    product: 'Quantum Security Gateway (R82 / R82.10)',
    tier: 'enterprise',
    pqcReadiness: 'ga',
    tlsInspectionPQC: true,
    mlKemSupport: true,
    mlDsaSupport: false,
    hybridSupport: true,
    hardwareOffload: true,
    notes:
      'R82 adds Quantum Safe Key Exchange for IKEv2 site-to-site VPNs. R82.10 adds X25519MLKEM768 in HTTPS Inspection and the final FIPS 203 form of ML-KEM.',
  },
  {
    id: 'sophos-xgs',
    name: 'Sophos',
    product: 'XGS Series Firewall',
    tier: 'mid-market',
    pqcReadiness: 'not-planned',
    tlsInspectionPQC: false,
    mlKemSupport: false,
    mlDsaSupport: false,
    hybridSupport: false,
    hardwareOffload: true,
    notes:
      'SFOS 21.5 (GA, 2 June 2025) mentions post-quantum cryptography only as a DPI-mode Path MTU fix for the ML-KEM (Kyber) key exchange supported in browsers. SFOS 22.0 MR2 (Build 546, 14 July 2026) adds detection and control of PQC: intrusion prevention can detect and block pure and hybrid PQC key exchange algorithms based on ML-KEM, and Web Protection prevents web sessions from negotiating unsupported PQC algorithms. Sophos says the XGS 88 to XGS 128 use a single CPU with a virtual FastPath, so dedicated acceleration depends on the model. Its datasheet says Xstream offloads crypto operations; it does not say whether that covers post-quantum algorithms.',
  },
  {
    id: 'sonicwall',
    name: 'SonicWall',
    product: 'NSa / TZ Series',
    tier: 'mid-market',
    pqcReadiness: 'roadmap',
    tlsInspectionPQC: false,
    mlKemSupport: false,
    mlDsaSupport: false,
    hybridSupport: false,
    roadmapYear: 2027,
    hardwareOffload: false,
    notes:
      "SonicOS has no post-quantum support today. SonicWall's roadmap (updated 9 December 2026) plans hybrid ML-KEM for IPsec VPN, TLS 1.3 (including TLS decryption) and SSH on SonicOS firewalls in Q3 2027. The dates may change.",
  },
  {
    id: 'pfsense-opnsense',
    name: 'pfSense / OPNsense',
    product: 'Community Edition',
    tier: 'open-source',
    pqcReadiness: 'beta',
    tlsInspectionPQC: false,
    mlKemSupport: true,
    mlDsaSupport: false,
    hybridSupport: true,
    hardwareOffload: false,
    notes:
      'pfSense CE 2.9.0 added post-quantum key exchange algorithms to its SSH daemon and updated strongSwan to 6.0.3; its release notes do not describe post-quantum IPsec options. OPNsense 26.7.4 and later offers hybrid IKEv2 key exchanges that pair X25519 or P-256 with ML-KEM-768, or P-384 with ML-KEM-1024, through strongSwan.',
  },
]

// ── Traffic Types ─────────────────────────────────────────────────────────────

export const TRAFFIC_TYPES: TrafficType[] = [
  {
    id: 'north-south-tls',
    name: 'North-South TLS (External)',
    direction: 'north-south',
    description: 'Client-to-server HTTPS traffic crossing perimeter. Primary inspection target.',
    pqcImpact:
      'Hybrid TLS handshakes are larger than classical ones: one published estimate says a hybrid TLS 1.3 handshake using X25519+ML-KEM-768 and ECDSA+ML-DSA-65 may exceed 15 KB, against about 4 KB for classical-only handshakes (Campbell, Computers 2026, citing IETF draft measurements).',
    certSizeImpact:
      'ML-DSA-65 certificate: at least 5.3KB (FIPS 204 Table 2: 1,952 B public key plus 3,309 B signature). Two-certificate TLS 1.3 chain in an IETF C509 draft example: 11,869 B for ML-DSA-65 vs 2,656 B for RSA',
    inspectionComplexity: 'high',
  },
  {
    id: 'east-west-mtls',
    name: 'East-West mTLS (Internal)',
    direction: 'east-west',
    description: 'Microservice-to-microservice mutual TLS inside the data center.',
    pqcImpact:
      'mTLS doubles the certificate overhead (both parties present certs). High-volume east-west traffic amplifies PQC size penalty.',
    certSizeImpact:
      'Both parties send certificate chains, so the chain-size growth shown for north-south TLS applies in each direction',
    inspectionComplexity: 'very-high',
  },
  {
    id: 'dpi-encrypted',
    name: 'Deep Packet Inspection (DPI)',
    direction: 'north-south',
    description: 'Layer 7 inspection of encrypted traffic via TLS interception proxy.',
    pqcImpact:
      'NGFW must re-encrypt with PQC certs, doubling the key exchange cost. Inline inspection adds latency from PQC key derivation.',
    certSizeImpact:
      'Re-signed PQC cert chain: the chain sizes shown for north-south TLS apply to the certificates the NGFW presents',
    inspectionComplexity: 'very-high',
  },
  {
    id: 'tls13-hybrid',
    name: 'TLS 1.3 Hybrid Key Exchange',
    direction: 'north-south',
    description: 'TLS 1.3 ClientHello with hybrid key_share (X25519+ML-KEM-768).',
    pqcImpact:
      "The ClientHello grew from 159 to 1,337 B in the Hub's sample capture (X25519 against X25519MLKEM768). Servers must support both classical and hybrid codepoints.",
    certSizeImpact: 'key_share extension: +1,184 B (ML-KEM-768 public key)',
    inspectionComplexity: 'medium',
  },
  {
    id: 'ipsec-pqc',
    name: 'IPsec/IKEv2 with PQC',
    direction: 'north-south',
    description: 'Site-to-site VPN using IKEv2 with PQC KEM (RFC 9370 hybrid KEM for IKEv2).',
    pqcImpact:
      'Each extra IKEv2 key exchange (an additional key exchange transform, RFC 9370) adds a KE payload carrying an ML-KEM key (in an IKE_INTERMEDIATE exchange at tunnel setup, in IKE_FOLLOWUP_KE at rekey). Impact concentrated in tunnel setup, not data transfer.',
    certSizeImpact: 'IKEv2 KE payload: +1,184-1,568 B for ML-KEM-768/1024 public keys',
    inspectionComplexity: 'medium',
  },
  {
    id: 'sdwan-pqc',
    name: 'SD-WAN Overlay with PQC',
    direction: 'north-south',
    description: 'SD-WAN control plane and data plane encryption migration to PQC.',
    pqcImpact:
      'Ask the vendor when orchestrator certificates can use PQC signatures, and whether DTLS-based data planes support ML-KEM.',
    certSizeImpact:
      'Each ML-DSA-65 certificate in the orchestrator chain carries a 3,309 B signature (FIPS 204 Table 2)',
    inspectionComplexity: 'high',
  },
]

// ── Inspection Challenges ─────────────────────────────────────────────────────

export const INSPECTION_CHALLENGES: InspectionChallenge[] = [
  {
    id: 'cert-size-buffer',
    title: 'Certificate Size and Middlebox Buffers',
    severity: 'critical',
    description:
      'Many network devices (firewalls, IDS/IPS, WAFs, DLP) inspect TLS certificate chains, and larger certificates may exceed buffer sizes or parsing limits (Applied Quantum PQC Migration Framework v3.0, Activity 6.1). The framework adds that many middleboxes have hardcoded buffer sizes or parsing assumptions that break with PQC-sized handshakes and certificates. An ML-DSA-65 certificate holds a 1,952 B public key and a 3,309 B signature (FIPS 204 Table 2), 5,261 B together before any other field; in an IETF C509 draft example, a two-certificate ML-DSA-65 TLS chain is 11,869 B against 2,656 B for an RSA chain.',
    mitigation:
      'Test every middlebox on every production network path (Applied Quantum PQC Migration Framework v3.0, Phase 6). This module also suggests updating NGFW firmware to support dynamic certificate buffer allocation and auditing all inspection policies for buffer size limits. A minimum buffer size of 16KB is this module’s own engineering figure, not a vendor or standards value.',
    affectedVendors: ['cisco-firepower', 'check-point', 'sonicwall', 'sophos-xgs'],
  },
  {
    id: 'key-exchange-latency',
    title: 'TLS Handshake Latency Increase',
    severity: 'high',
    description:
      'Software-based TLS inspection on NGFWs processes ML-KEM key encapsulation/decapsulation in software, which adds handshake latency; this module does not simulate or measure handshake time, so measure it on your own inspection path. For high-frequency trading, API gateways, or real-time applications, added latency can be unacceptable.',
    mitigation:
      'Prioritize platforms with hardware offload for the algorithms you deploy, and ask each vendor whether your model and firmware offload ML-KEM. Enable session resumption and TLS 1.3 session tickets to minimize full handshake frequency. Consider PQC bypass policies for latency-sensitive applications.',
    affectedVendors: ['sophos-xgs', 'sonicwall', 'pfsense-opnsense', 'juniper-srx'],
  },
  {
    id: 'dpi-fragmentation',
    title: 'Deep Packet Inspection Fragmentation',
    severity: 'high',
    description:
      'Larger PQC TLS records (up to 16KB) can fragment across multiple TCP segments. Some DPI engines reassemble IP fragments but not TLS record fragments, causing inspection failures or incorrect protocol classification.',
    mitigation:
      'Enable TLS record reassembly in NGFW inspection profiles. Set maximum TCP segment size (MSS) limits on tunnel links to avoid IP fragmentation; a lower MSS does not keep a large TLS record in one segment. Update application identification signatures to recognize hybrid TLS codepoints.',
    affectedVendors: ['cisco-firepower', 'palo-alto-ngfw', 'check-point', 'juniper-srx'],
  },
  {
    id: 'hardware-offload-limits',
    title: 'Hardware Offload Algorithm Gaps',
    severity: 'high',
    description:
      'Even NGFWs with dedicated crypto ASICs may not yet support ML-KEM/ML-DSA in hardware. Offloading to software fallback for PQC operations on high-throughput appliances causes CPU saturation and connection drops at sustained load.',
    mitigation:
      'Verify vendor roadmap for hardware crypto offload support. Measure throughput on your own platform with PQC enabled; the throughput factors in the NGFW Cipher Analyzer are illustrative simulation settings, not measurements. If you consider dedicated TLS inspection appliances, ask the vendor to show PQC hardware acceleration before you rely on it.',
    affectedVendors: ['check-point', 'sophos-xgs', 'sonicwall', 'juniper-srx'],
  },
  {
    id: 'ocsp-size',
    title: 'OCSP Stapling Size Limits',
    severity: 'medium',
    description:
      'Online Certificate Status Protocol (OCSP) stapling responses contain certificate signatures. An ML-DSA-65 signature alone is 3,309 B (FIPS 204 Table 2), against 64 B for a raw ECDSA P-256 signature, so a stapled response grows by more than 3,000 B and may exceed size limits on older firewalls.',
    mitigation:
      'Update TLS extension size limits in NGFW configuration. Evaluate CRLite (a compact list of revoked certificates that Firefox downloads in advance) or short-lived certificate approaches to avoid OCSP stapling overhead. Monitor TLS handshake failures for OCSP size issues during transition.',
    affectedVendors: ['cisco-firepower', 'sonicwall', 'sophos-xgs'],
  },
  {
    id: 'policy-exception-management',
    title: 'PQC Bypass Policy Management',
    severity: 'medium',
    description:
      'Until all NGFWs fully support PQC TLS inspection, security teams will create bypass policies for PQC-encrypted connections. Managing exemption lists across hundreds of firewall rules creates audit gaps and compliance issues.',
    mitigation:
      'Implement centralized policy management with automated tracking of PQC bypass rules. Set expiration dates on bypass policies with mandatory review. Log all bypassed connections with PQC algorithm metadata for audit.',
    affectedVendors: ['cisco-firepower', 'check-point', 'sophos-xgs', 'sonicwall'],
  },
]

// ── ZTNA Components ───────────────────────────────────────────────────────────

export const ZTNA_COMPONENTS: ZeroTrustComponent[] = [
  {
    id: 'identity-provider',
    name: 'Identity Provider (IdP)',
    description:
      'Authentication service (Okta, Azure AD, Ping) issuing tokens and certificates to users and devices.',
    pqcMigrationPath: 'hybrid',
    migrationComplexity: 'high',
    keyAlgorithm: 'ML-DSA-65 + ECDSA P-256 (hybrid X.509)',
    notes:
      'IdP certificate chains must be PQC-signed for ZTNA policies to be quantum-safe end-to-end. SAML/OIDC tokens signed with ML-DSA. Compatibility during transition depends on matching endpoint, protocol and credential profile support, plus a tested intended fallback policy; selecting Hybrid alone does not establish it.',
  },
  {
    id: 'device-posture',
    name: 'Device Posture Assessment',
    description:
      'Endpoint agents that validate device health, software inventory, and compliance before granting access.',
    pqcMigrationPath: 'hybrid',
    migrationComplexity: 'medium',
    keyAlgorithm: 'ML-DSA-44 (device attestation signatures)',
    notes:
      'Device certificates presented to policy engine must be quantum-safe. Agent-to-controller channels migrate to TLS with ML-KEM-768 hybrid. For commercial ZTNA, a lower security level (ML-DSA-44) may suffice for device certificates vs ML-DSA-65 for users; National Security Systems must use the CNSA 2.0 parameters (ML-DSA-87, ML-KEM-1024).',
  },
  {
    id: 'policy-engine',
    name: 'Policy Engine / Policy Enforcement Point (PEP)',
    description:
      'Policy Enforcement Point that evaluates access requests against ZTNA policies in real-time.',
    pqcMigrationPath: 'hybrid',
    migrationComplexity: 'medium',
    keyAlgorithm: 'ML-KEM-768 (TLS 1.3 hybrid key exchange)',
    notes:
      'Policy enforcement channels must be quantum-safe to prevent MITM attacks on access decisions. TLS 1.3 with X25519+ML-KEM-768 provides hybrid protection. Policy database encryption uses AES-256-GCM (already quantum-safe).',
  },
  {
    id: 'micro-segmentation',
    name: 'Micro-Segmentation',
    description:
      'Network fabric enforcing workload-to-workload isolation with cryptographic policy enforcement.',
    pqcMigrationPath: 'hybrid',
    migrationComplexity: 'high',
    keyAlgorithm: 'ML-KEM-768 (IPsec hybrid key exchange)',
    notes:
      'East-west IPsec tunnels migrate to hybrid key exchange (RFC 9370). For WireGuard tunnels, check which post-quantum option your product offers. High density of short-lived sessions in containerized environments amplifies handshake overhead. Service mesh (Istio/Linkerd) mTLS migration requires PQC-aware certificate issuance.',
  },
  {
    id: 'application-gateway',
    name: 'Application Access Gateway',
    description: 'Reverse proxy that authenticates users and proxies application traffic via TLS.',
    pqcMigrationPath: 'hybrid',
    migrationComplexity: 'medium',
    keyAlgorithm: 'ML-DSA-65 server cert + ML-KEM-768 key exchange (TLS 1.3)',
    notes:
      'Application gateway is the critical PQC chokepoint for external user access. Certificate compatibility depends on endpoint support for the selected protocol and certificate profile, plus a tested intended fallback policy; a hybrid label alone is insufficient. Examples: Cloudflare Access, Zscaler ZPA, Prisma Access. Check what each one documents for hybrid post-quantum TLS.',
  },
]

// ── IDS/IPS Rule Categories ───────────────────────────────────────────────────

export const IDS_RULE_CATEGORIES: IDSRuleCategory[] = [
  {
    id: 'hybrid-kem-detection',
    name: 'Hybrid KEM Handshake Detection',
    description:
      'Detect TLS ClientHello messages containing hybrid key_share extensions (IANA codepoints for X25519+ML-KEM-768, P-256+ML-KEM-768). Useful for inventory and baseline establishment.',
    examplePatterns: [
      'TLS ClientHello key_share group 0x11EC (X25519MLKEM768)',
      'TLS ClientHello key_share group 0x11EB (SecP256r1MLKEM768)',
      'TLS 1.3 supported_groups extension with PQC codepoints',
    ],
    falsePositiveRisk: 'low',
    detectionCoverage: 92,
    enabled: true,
  },
  {
    id: 'cert-size-anomaly',
    name: 'Certificate Size Threshold Anomalies',
    description:
      'Alert on TLS Certificate messages where the certificate chain exceeds a size threshold that you set above your classical chains; the example thresholds of 4096 and 8192 B are illustrations, not standard values. TLS 1.3 encrypts the Certificate message, so this rule works only where the sensor sees decrypted traffic (behind a TLS-inspecting proxy, or from server or endpoint logs). Identifies PQC certs, certificate stuffing attacks, and misconfigured chains.',
    examplePatterns: [
      'TLS Certificate record size > 4096 B (example threshold)',
      'TLS Certificate record size > 8192 B (example threshold)',
      'Certificate chain depth > 3 with total size > 6KB',
    ],
    falsePositiveRisk: 'medium',
    detectionCoverage: 85,
    enabled: true,
  },
  {
    id: 'pqc-algorithm-inventory',
    name: 'PQC Algorithm Inventory',
    description:
      'Log all connections using PQC algorithms for cryptographic asset inventory. Identifies ML-KEM, ML-DSA, SLH-DSA, Falcon usage across the network without blocking. A passive tap sees the TLS 1.3 ClientHello and ServerHello (offered and chosen groups, offered signature algorithms); certificates need decrypted traffic or server logs.',
    examplePatterns: [
      'TLS ServerHello key_share group 0x11EC: hybrid ML-KEM was chosen (visible on the wire)',
      'Certificate signature id-ML-DSA-65, OID 2.16.840.1.101.3.4.3.18 (decrypted traffic)',
      'Server certificate using a PQC algorithm (decrypted traffic or server logs)',
    ],
    falsePositiveRisk: 'low',
    detectionCoverage: 78,
    enabled: true,
  },
  {
    id: 'classical-only-legacy',
    name: 'Classical-Only Legacy TLS Detection',
    description:
      'Alert on TLS 1.2-only connections, TLS 1.3 without hybrid key_share, and certificates using RSA-2048 or ECDSA P-256 only (no PQC). Helps track migration progress and enforce policy. In TLS 1.3 the certificate check needs decrypted traffic or server logs.',
    examplePatterns: [
      'TLS 1.2 connection to internal resource (HNDL risk)',
      'TLS 1.3 ClientHello with no PQC key_share groups',
      'Server certificate: RSA-2048, quantum-vulnerable (decrypted traffic or server logs)',
    ],
    falsePositiveRisk: 'low',
    detectionCoverage: 96,
    enabled: false,
  },
  {
    id: 'downgrade-attack',
    name: 'PQC Downgrade Attack Detection',
    description:
      'Alert when a client or server that used hybrid key exchange starts negotiating classical only, or its handshakes start failing. Editing the ClientHello in transit makes a TLS 1.3 handshake fail rather than turn classical, because the Finished messages cover the whole handshake. A silent classical session comes from an endpoint or proxy that does not offer or accept the post-quantum group.',
    examplePatterns: [
      'Classical-only TLS from a client known to support hybrid',
      'Handshake failures after a ClientHello that offered a hybrid group',
      'A server that chose a hybrid group before now chooses a classical one',
    ],
    falsePositiveRisk: 'high',
    detectionCoverage: 65,
    enabled: false,
  },
  {
    id: 'ipsec-pqc-ike',
    name: 'IPsec IKEv2 PQC Key Exchange',
    description:
      'Log, at the VPN gateways, IKEv2 negotiations that include an additional key exchange transform using ML-KEM (RFC 9370). The IKE_INTERMEDIATE exchange that carries the KE payload is encrypted, so a passive network tap cannot see it. Enables inventory of PQC-protected VPN tunnels and detection of non-PQC IPsec.',
    examplePatterns: [
      'IKEv2 SA proposal with an ML-KEM-768 additional key exchange transform (ADDKE1, Transform Type 6)',
      'IKEv2 negotiation that used an additional key exchange transform with ML-KEM (from gateway logs)',
      'IKEv2 proposal without PQC KEM (HNDL risk for site-to-site VPN)',
    ],
    falsePositiveRisk: 'low',
    detectionCoverage: 88,
    enabled: true,
  },
]

// ── Cipher Suites ─────────────────────────────────────────────────────────────
// certSizeKB for the classical suites is this module's illustrative value. For the
// ML-DSA suites it is the minimum a certificate holding the public key and a signature
// of the same parameter set can have, from FIPS 204 Table 2 (bytes): ML-DSA-65 1,952 +
// 3,309 = 5,261 (5.3KB); ML-DSA-87 2,592 + 4,627 = 7,219 (7.2KB). Hybrid certificates
// also carry the classical key and signature, so they are at least this size.
// No handshake time is simulated: this module reports sizes only.

export const CIPHER_SUITES: CipherSuite[] = [
  {
    id: 'tls13-x25519-aes256',
    name: 'TLS_AES_256_GCM_SHA384 (X25519)',
    type: 'classical',
    keyExchange: 'X25519',
    authentication: 'ECDSA P-256',
    encryption: 'AES-256-GCM',
    certSizeKB: 1.0,
    hardwareOffloadRequired: false,
    quantumSafe: false,
  },
  {
    id: 'tls-rsa-aes128',
    name: 'TLS_RSA_WITH_AES_128_GCM_SHA256',
    type: 'classical',
    keyExchange: 'RSA-2048 (TLS 1.2; removed in TLS 1.3)',
    authentication: 'RSA-2048',
    encryption: 'AES-128-GCM',
    certSizeKB: 1.2,
    hardwareOffloadRequired: false,
    quantumSafe: false,
  },
  {
    id: 'tls13-hybrid-mlkem768',
    name: 'TLS_AES_256_GCM_SHA384 (X25519+ML-KEM-768)',
    type: 'hybrid',
    keyExchange: 'X25519+ML-KEM-768',
    authentication: 'ECDSA P-256 + ML-DSA-65 (hybrid cert)',
    encryption: 'AES-256-GCM',
    certSizeKB: 5.3,
    hardwareOffloadRequired: false,
    quantumSafe: true,
  },
  {
    id: 'tls13-hybrid-mlkem1024',
    name: 'TLS_AES_256_GCM_SHA384 (SecP384r1MLKEM1024)',
    type: 'hybrid',
    keyExchange: 'ECDHE P-384 + ML-KEM-1024',
    authentication: 'ECDSA P-384 + ML-DSA-87 (hybrid cert)',
    encryption: 'AES-256-GCM',
    certSizeKB: 7.2,
    hardwareOffloadRequired: false,
    quantumSafe: true,
  },
  {
    id: 'tls13-pure-mlkem768',
    name: 'TLS_AES_256_GCM_SHA384 (ML-KEM-768 only)',
    type: 'pqc',
    keyExchange: 'ML-KEM-768',
    authentication: 'ML-DSA-65',
    encryption: 'AES-256-GCM',
    certSizeKB: 5.3,
    hardwareOffloadRequired: false,
    quantumSafe: true,
  },
  {
    id: 'tls13-pure-mlkem1024',
    name: 'TLS_AES_256_GCM_SHA384 (ML-KEM-1024 only)',
    type: 'pqc',
    keyExchange: 'ML-KEM-1024',
    authentication: 'ML-DSA-87',
    encryption: 'AES-256-GCM',
    certSizeKB: 7.2,
    hardwareOffloadRequired: false,
    quantumSafe: true,
  },
]

// ── Hardware Tiers ────────────────────────────────────────────────────────────

export const HARDWARE_TIERS: HardwareTier[] = [
  {
    id: 'entry',
    name: 'Entry-Level (Branch/SMB)',
    description: 'Software-only crypto, 1-5 Gbps throughput, no dedicated crypto ASIC.',
    maxConnectionsSec: 5000,
    supportsHardwareOffload: false,
    pqcRecommendation:
      'Enable hybrid TLS for north-south only. Avoid full DPI with PQC until vendor firmware update. Ask the vendor whether the hardware must be replaced, and budget for it if so.',
  },
  {
    id: 'mid-range',
    name: 'Mid-Range (Campus/DC Edge)',
    description: 'Limited crypto acceleration, 10-40 Gbps throughput, NP-class processor.',
    maxConnectionsSec: 50000,
    supportsHardwareOffload: false,
    pqcRecommendation:
      'Pass-through (no decryption) loses Layer 7 visibility. In this module’s simulation, software handling of PQC cipher suites lowers effective connections per second on this tier; treat the simulated factors as illustrations, not measurements. Ask each vendor whether your model and firmware offload ML-KEM. Plan TLS inspection bypass policies for PQC traffic.',
  },
  {
    id: 'high-end',
    name: 'High-End (Enterprise Core)',
    description:
      'Dedicated crypto ASIC, 100+ Gbps throughput, multi-core with hardware TLS offload.',
    maxConnectionsSec: 500000,
    supportsHardwareOffload: true,
    pqcRecommendation:
      'This module’s guidance: dedicated crypto hardware may need a firmware update before it can offload ML-KEM or ML-DSA, so check the vendor documentation for the exact models and firmware you run before planning full PQC TLS inspection.',
  },
]
