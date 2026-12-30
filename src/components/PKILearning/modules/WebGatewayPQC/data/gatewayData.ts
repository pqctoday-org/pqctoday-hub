// SPDX-License-Identifier: AGPL-3.0-only
import { MEASURED_HANDSHAKE_FACTS } from '@/components/PKILearning/common/protocolHandshakes/measuredHandshakeFacts'

// ── Gateway Component Types ─────────────────────────────────────────────────

export interface GatewayComponent {
  id: string
  name: string
  type: 'client' | 'cdn' | 'waf' | 'load-balancer' | 'reverse-proxy' | 'app-server' | 'origin'
  description: string
  iconName: string
  canTerminateTLS: boolean
  canInspectTraffic: boolean
}

export const GATEWAY_COMPONENTS: GatewayComponent[] = [
  {
    id: 'client',
    name: 'Client Browser',
    type: 'client',
    description: 'End-user browser or API client initiating TLS connections',
    iconName: 'Monitor',
    canTerminateTLS: false,
    canInspectTraffic: false,
  },
  {
    id: 'cdn-edge',
    name: 'CDN Edge PoP',
    type: 'cdn',
    description: 'Content delivery edge node (Cloudflare, Akamai, AWS CloudFront)',
    iconName: 'Globe',
    canTerminateTLS: true,
    canInspectTraffic: true,
  },
  {
    id: 'waf',
    name: 'WAF / IDS',
    type: 'waf',
    description: 'Web Application Firewall or Intrusion Detection System',
    iconName: 'Shield',
    canTerminateTLS: true,
    canInspectTraffic: true,
  },
  {
    id: 'load-balancer',
    name: 'Load Balancer',
    type: 'load-balancer',
    description: 'L4/L7 load balancer (F5 BIG-IP, HAProxy, NGINX, AWS ALB)',
    iconName: 'Scale',
    canTerminateTLS: true,
    canInspectTraffic: true,
  },
  {
    id: 'reverse-proxy',
    name: 'Reverse Proxy',
    type: 'reverse-proxy',
    description: 'API gateway or reverse proxy (Kong, Envoy, Traefik)',
    iconName: 'ArrowLeftRight',
    canTerminateTLS: true,
    canInspectTraffic: true,
  },
  {
    id: 'app-server',
    name: 'Application Server',
    type: 'app-server',
    description: 'Backend application (Node.js, Java, .NET, Go)',
    iconName: 'Server',
    canTerminateTLS: true,
    canInspectTraffic: false,
  },
  {
    id: 'origin',
    name: 'Origin Server',
    type: 'origin',
    description: 'Origin backend behind CDN or reverse proxy',
    iconName: 'Database',
    canTerminateTLS: true,
    canInspectTraffic: false,
  },
]

// ── TLS Connection Modes ─────────────────────────────────────────────────────

export type TLSMode =
  | 'pqc-hybrid'
  | 'classical-tls13'
  | 'mtls-classical'
  | 'mtls-pqc-hybrid'
  | 'passthrough'
  | 'plaintext'

export interface TLSModeInfo {
  id: TLSMode
  label: string
  /**
   * true / false when the mode itself fixes the algorithms. null when the mode only forwards a
   * session whose algorithms the two endpoints negotiate end to end (TLS passthrough): the
   * answer is unknown from the topology alone and is left unresolved.
   */
  quantumSafe: boolean | null
  inspectionCapable: boolean
  color: string
  description: string
}

export const TLS_MODES: TLSModeInfo[] = [
  {
    id: 'pqc-hybrid',
    label: 'PQC Hybrid TLS 1.3',
    quantumSafe: true,
    inspectionCapable: true,
    color: 'text-status-success',
    description: 'X25519MLKEM768 key exchange + ML-DSA/ECDSA certificates',
  },
  {
    id: 'classical-tls13',
    label: 'Classical TLS 1.3',
    quantumSafe: false,
    inspectionCapable: true,
    color: 'text-status-warning',
    description: 'X25519/P-256 key exchange + ECDSA/RSA certificates',
  },
  {
    id: 'mtls-classical',
    label: 'Mutual TLS (Classical)',
    quantumSafe: false,
    inspectionCapable: true,
    color: 'text-status-warning',
    description: 'Client certificate authentication + classical algorithms',
  },
  {
    id: 'mtls-pqc-hybrid',
    label: 'Mutual TLS (PQC Hybrid)',
    quantumSafe: true,
    inspectionCapable: true,
    color: 'text-status-success',
    description: 'Client certificate authentication + hybrid PQC algorithms',
  },
  {
    id: 'passthrough',
    label: 'TLS Passthrough',
    quantumSafe: null,
    inspectionCapable: false,
    color: 'text-muted-foreground',
    description:
      'Gateway forwards the encrypted session without terminating it. The client and the backend negotiate the key exchange and authentication end to end, so whether the session is post-quantum depends on what those two endpoints negotiate, which this topology does not show. The gateway cannot inspect the content.',
  },
  {
    id: 'plaintext',
    label: 'Plaintext (No TLS)',
    quantumSafe: false,
    inspectionCapable: true,
    color: 'text-status-error',
    description: 'Unencrypted connection (internal network only)',
  },
]

// ── Preset Topologies ────────────────────────────────────────────────────────

export interface TopologyConnection {
  from: string
  to: string
  mode: TLSMode
}

export interface TopologyPreset {
  id: string
  name: string
  description: string
  components: string[]
  connections: TopologyConnection[]
}

export const TOPOLOGY_PRESETS: TopologyPreset[] = [
  {
    id: 'simple-proxy',
    name: 'Simple Reverse Proxy',
    description: 'Client \u2192 NGINX/HAProxy \u2192 Application Server',
    components: ['client', 'reverse-proxy', 'app-server'],
    connections: [
      { from: 'client', to: 'reverse-proxy', mode: 'classical-tls13' },
      { from: 'reverse-proxy', to: 'app-server', mode: 'plaintext' },
    ],
  },
  {
    id: 'cdn-waf-lb',
    name: 'CDN + WAF + Load Balancer',
    description: 'Client \u2192 CDN \u2192 WAF \u2192 LB \u2192 Origin',
    components: ['client', 'cdn-edge', 'waf', 'load-balancer', 'origin'],
    connections: [
      { from: 'client', to: 'cdn-edge', mode: 'pqc-hybrid' },
      { from: 'cdn-edge', to: 'waf', mode: 'classical-tls13' },
      { from: 'waf', to: 'load-balancer', mode: 'classical-tls13' },
      { from: 'load-balancer', to: 'origin', mode: 'plaintext' },
    ],
  },
  {
    id: 'enterprise-multi-tier',
    name: 'Multi-tier Enterprise',
    description: 'Client \u2192 CDN \u2192 WAF \u2192 LB \u2192 API GW \u2192 App \u2192 Origin',
    components: [
      'client',
      'cdn-edge',
      'waf',
      'load-balancer',
      'reverse-proxy',
      'app-server',
      'origin',
    ],
    connections: [
      { from: 'client', to: 'cdn-edge', mode: 'pqc-hybrid' },
      { from: 'cdn-edge', to: 'waf', mode: 'classical-tls13' },
      { from: 'waf', to: 'load-balancer', mode: 'classical-tls13' },
      { from: 'load-balancer', to: 'reverse-proxy', mode: 'mtls-classical' },
      { from: 'reverse-proxy', to: 'app-server', mode: 'plaintext' },
      { from: 'app-server', to: 'origin', mode: 'plaintext' },
    ],
  },
  {
    id: 'zero-trust',
    name: 'Zero Trust Mesh',
    description: 'mTLS everywhere: Client \u2192 CDN \u2192 LB \u2192 App (all mTLS PQC)',
    components: ['client', 'cdn-edge', 'load-balancer', 'app-server'],
    connections: [
      { from: 'client', to: 'cdn-edge', mode: 'mtls-pqc-hybrid' },
      { from: 'cdn-edge', to: 'load-balancer', mode: 'mtls-pqc-hybrid' },
      { from: 'load-balancer', to: 'app-server', mode: 'mtls-pqc-hybrid' },
    ],
  },
]

// ── TLS Termination Patterns ─────────────────────────────────────────────────

export interface TerminationStep {
  label: string
  encrypted: boolean
  algorithm: string
}

export interface TerminationPattern {
  id: string
  name: string
  description: string
  gatewayHoldsKey: boolean
  wafCanInspect: boolean
  certsRequired: number
  /** TLS sessions the pattern shows (a passthrough pattern has one, end to end) */
  tlsSessions: number
  /** Measured seven-message handshake bytes for all of the pattern's TLS sessions */
  handshakeBytes: { classical: number; pqcHybrid: number }
  steps: TerminationStep[]
}

/** Handshake bytes for a number of TLS sessions, from the retained TLS capture. */
function sessionBytes(sessions: number) {
  return {
    classical: sessions * MEASURED_HANDSHAKE_FACTS.classical.totalBytes,
    pqcHybrid: sessions * MEASURED_HANDSHAKE_FACTS.hybrid.totalBytes,
  }
}

export const TERMINATION_PATTERNS: TerminationPattern[] = [
  {
    id: 'terminate-inspect',
    name: 'Terminate & Inspect',
    description:
      'Gateway terminates TLS, inspects plaintext, forwards to backend (usually in plaintext).',
    gatewayHoldsKey: true,
    wafCanInspect: true,
    certsRequired: 1,
    tlsSessions: 1,
    handshakeBytes: sessionBytes(1),
    steps: [
      { label: 'Client \u2192 Gateway', encrypted: true, algorithm: 'TLS 1.3' },
      { label: 'Gateway decrypts & inspects', encrypted: false, algorithm: 'Plaintext' },
      { label: 'Gateway \u2192 Backend', encrypted: false, algorithm: 'Plaintext / Internal TLS' },
    ],
  },
  {
    id: 'passthrough',
    name: 'TLS Passthrough',
    description:
      'Gateway forwards encrypted traffic to backend without decryption. No inspection possible.',
    gatewayHoldsKey: false,
    wafCanInspect: false,
    certsRequired: 0,
    tlsSessions: 1,
    handshakeBytes: sessionBytes(1),
    steps: [
      { label: 'Client \u2192 Gateway (encrypted)', encrypted: true, algorithm: 'TLS 1.3' },
      {
        label: 'Gateway forwards (no decryption)',
        encrypted: true,
        algorithm: 'TLS 1.3 (pass-through)',
      },
      { label: 'Backend terminates TLS', encrypted: true, algorithm: 'TLS 1.3' },
    ],
  },
  {
    id: 're-encrypt',
    name: 'Re-encrypt Backend',
    description: 'Gateway terminates client TLS, then establishes a new TLS session to backend.',
    gatewayHoldsKey: true,
    wafCanInspect: true,
    certsRequired: 2,
    tlsSessions: 2,
    handshakeBytes: sessionBytes(2),
    steps: [
      { label: 'Client \u2192 Gateway (TLS 1)', encrypted: true, algorithm: 'TLS 1.3' },
      { label: 'Gateway decrypts & inspects', encrypted: false, algorithm: 'Plaintext' },
      { label: 'Gateway \u2192 Backend (TLS 2)', encrypted: true, algorithm: 'TLS 1.3' },
    ],
  },
  {
    id: 'split-tls',
    name: 'Split TLS',
    description:
      'Different CAs/algorithms for client-facing (public CA) and backend-facing (internal CA) TLS.',
    gatewayHoldsKey: true,
    wafCanInspect: true,
    certsRequired: 2,
    tlsSessions: 2,
    handshakeBytes: sessionBytes(2),
    steps: [
      { label: 'Client \u2192 Gateway (Public CA)', encrypted: true, algorithm: 'TLS 1.3' },
      { label: 'Gateway decrypts', encrypted: false, algorithm: 'Plaintext' },
      {
        label: 'Gateway \u2192 Backend (Internal CA)',
        encrypted: true,
        algorithm: 'TLS 1.3 (may differ)',
      },
    ],
  },
]

// ── Handshake Size Calculator Types ─────────────────────────────────────────

export interface GatewayKEMOption {
  id: string
  name: string
  category: 'classical' | 'pqc' | 'hybrid'
  publicKeyBytes: number
  ciphertextBytes: number
}

export const GATEWAY_KEM_OPTIONS: GatewayKEMOption[] = [
  {
    id: 'x25519',
    name: 'X25519',
    category: 'classical',
    publicKeyBytes: 32,
    ciphertextBytes: 32,
  },
  {
    id: 'ml-kem-768',
    name: 'ML-KEM-768',
    category: 'pqc',
    publicKeyBytes: 1184,
    ciphertextBytes: 1088,
  },
  {
    id: 'x25519-ml-kem-768',
    name: 'X25519MLKEM768',
    category: 'hybrid',
    publicKeyBytes: 1216,
    ciphertextBytes: 1120,
  },
  {
    id: 'ml-kem-1024',
    name: 'ML-KEM-1024',
    category: 'pqc',
    publicKeyBytes: 1568,
    ciphertextBytes: 1568,
  },
]

export interface GatewaySigOption {
  id: string
  name: string
  category: 'classical' | 'pqc' | 'hybrid'
  publicKeyBytes: number
  signatureBytes: number
}

export const GATEWAY_SIG_OPTIONS: GatewaySigOption[] = [
  {
    id: 'ecdsa-p256',
    name: 'ECDSA P-256',
    category: 'classical',
    publicKeyBytes: 64,
    signatureBytes: 64,
  },
  {
    id: 'rsa-2048',
    name: 'RSA-2048',
    category: 'classical',
    publicKeyBytes: 256,
    signatureBytes: 256,
  },
  {
    id: 'ml-dsa-44',
    name: 'ML-DSA-44',
    category: 'pqc',
    publicKeyBytes: 1312,
    signatureBytes: 2420,
  },
  {
    id: 'ml-dsa-65',
    name: 'ML-DSA-65',
    category: 'pqc',
    publicKeyBytes: 1952,
    signatureBytes: 3309,
  },
  {
    id: 'ecdsa-ml-dsa-44',
    name: 'ECDSA + ML-DSA-44',
    category: 'hybrid',
    publicKeyBytes: 1377, // RFC 10073 composite payload, excluding SubjectPublicKeyInfo
    signatureBytes: 2492, // RFC 10073 maximum; the DER ECDSA component varies
  },
]

// ── Mitigation Options ───────────────────────────────────────────────────────

export interface HandshakeMitigation {
  id: string
  name: string
  effect: string
  description: string
  applicability: string
}

/** Effects have distinct boundaries; no percentage discounts are compounded. */
export const HANDSHAKE_MITIGATIONS_NOTE =
  'Compare exact captured messages with certificate-only modeled variants. Compression and raw public keys count their negotiation framing; transport, connection reuse, resumption and MTC are compared separately.'
export const HANDSHAKE_MITIGATIONS: HandshakeMitigation[] = [
  {
    id: 'compression',
    name: 'Certificate Compression (RFC 8879)',
    effect: 'Certificate only',
    description:
      'Compress the Certificate body; count CompressedCertificate framing and the client offer. The selected exact samples save 181 B with RSA authentication or 175 B with ML-DSA-65, not a universal percentage.',
    applicability: 'Requires both peers to negotiate support.',
  },
  {
    id: 'rpk',
    name: 'Raw public key alternative',
    effect: 'Same leaf key',
    description:
      'Replace the chain with the same leaf SPKI, preserve CertificateVerify, and count certificate-type negotiation.',
    applicability: 'Requires negotiated support and an external identity-to-key trust binding.',
  },
  {
    id: 'psk',
    name: 'Session Resumption (PSK)',
    effect: 'Not counted here',
    description:
      'A returning client can authenticate with a PSK instead of a fresh Certificate and CertificateVerify. Ticket identity, binder, mode and selection framing still need accounting.',
    applicability:
      'A usable prior ticket and negotiated support are required; not a first connection.',
  },
  {
    id: 'mtc',
    name: 'Merkle Tree Certificates',
    effect: 'Estimate only',
    description:
      'Compare authenticated certificate components and proof/trust assumptions in the MTC module, separately from this captured TLS budget.',
    applicability: 'No negotiated MTC handshake capture is supplied here.',
  },
  {
    id: 'http3-quic',
    name: 'HTTP/3 (QUIC)',
    effect: 'Transport',
    description:
      'Changes transport and packetization, not the cryptographic message bytes in this comparison.',
    applicability:
      'Requires compatible endpoints; latency and transport overhead need separate measurement.',
  },
  {
    id: 'connection-coalescing',
    name: 'Connection Coalescing',
    effect: 'Connection count',
    description:
      'Can reuse an existing compatible connection. Change the explicit new-handshakes/sec input to compare traffic; do not discount bytes per handshake.',
    applicability: 'Origin compatibility and connection reuse must be established separately.',
  },
]

// ── Gateway Vendor Data ──────────────────────────────────────────────────────

export interface GatewayVendor {
  id: string
  name: string
  category: 'load-balancer' | 'cdn' | 'waf' | 'reverse-proxy' | 'api-gateway' | 'sase'
  pqcStatus: 'production' | 'planned' | 'no-roadmap'
  pqcVersion: string
  algorithms: string[]
  fipsStatus: string
  notes: string
}

export const GATEWAY_VENDORS: GatewayVendor[] = [
  {
    id: 'f5-big-ip',
    name: 'F5 BIG-IP',
    category: 'load-balancer',
    pqcStatus: 'production',
    pqcVersion: '17.5.1 (F5 configuration guide)',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'FIPS 140-3 (#5487; no PQC algorithms listed)',
    notes: 'Enterprise ADC. Hybrid PQC TLS for client and server connections.',
  },
  {
    id: 'nginx-plus',
    name: 'NGINX Plus',
    category: 'reverse-proxy',
    pqcStatus: 'production',
    pqcVersion: 'With OpenSSL 3.5+ (initial support in R33)',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'FIPS 140-3 (OpenSSL)',
    notes:
      'Commercial NGINX. R33 added initial PQC support through the OQS provider, which is experimental. For production, use R36 or later on an operating system with OpenSSL 3.5+.',
  },
  {
    id: 'nginx-oss',
    name: 'NGINX (Open Source)',
    category: 'reverse-proxy',
    pqcStatus: 'production',
    pqcVersion: 'With OpenSSL 3.5+',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'No',
    notes:
      'Native ML-KEM (X25519MLKEM768) requires OpenSSL 3.5+; OpenSSL 3.2–3.4 need the external OQS provider. No vendor support.',
  },
  {
    id: 'haproxy',
    name: 'HAProxy',
    category: 'load-balancer',
    pqcStatus: 'production',
    pqcVersion: 'Community 3.3+ / Enterprise 3.2+',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'No',
    notes:
      'Hybrid PQC ships in the HAProxy Technologies builds with AWS-LC (Enterprise, or the Community Performance Packages). A self-built HAProxy depends on the TLS library it links.',
  },
  {
    id: 'envoy',
    name: 'Envoy Proxy',
    category: 'reverse-proxy',
    pqcStatus: 'production',
    pqcVersion: '1.40+ (on by default)',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'BoringCrypto',
    notes:
      'Cloud-native proxy. Envoy 1.40.0 (13 October 2026) added X25519MLKEM768 to the default curves for client and upstream connections, via BoringSSL. Underpins Istio service mesh.',
  },
  {
    id: 'kong',
    name: 'Kong API Gateway',
    category: 'api-gateway',
    pqcStatus: 'production',
    pqcVersion: '3.17 Enterprise (21 December 2026)',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'FIPS 140-3 (OpenSSL FIPS Provider 3.5.9)',
    notes:
      'API gateway built on NGINX. The Kong Gateway Enterprise 3.17.0.0 changelog (21 December 2026) adds post-quantum TLS in FIPS and non-FIPS mode; ssl_curves and proxy_ssl_curves set the groups for each direction.',
  },
  {
    id: 'traefik',
    name: 'Traefik',
    category: 'reverse-proxy',
    pqcStatus: 'production',
    pqcVersion: '3.5+ (Go 1.24 stdlib)',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'No',
    notes:
      'Kubernetes ingress. Traefik 3.5 added X25519MLKEM768; the Go 1.24 stdlib (Feb 2025) enabled it by default.',
  },
  {
    id: 'cloudflare-edge',
    name: 'Cloudflare Edge',
    category: 'cdn',
    pqcStatus: 'production',
    pqcVersion: 'Current',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'Not stated',
    notes:
      'Cloudflare says it enabled post-quantum encryption for all websites and APIs in 2022 (its post names no algorithm), and that 73% of human connections to its network use post-quantum encryption (Cloudflare blog, December 2026).',
  },
  {
    id: 'aws-cloudfront',
    name: 'AWS CloudFront',
    category: 'cdn',
    pqcStatus: 'production',
    pqcVersion: 'All existing security policies (AWS, 5 September 2025)',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'Not recorded in this module',
    notes:
      'AWS announced on 5 September 2025 that CloudFront supports hybrid post-quantum key establishment for client-to-edge connections across all existing TLS security policies, enabled by default with no customer configuration (AWS).',
  },
  {
    id: 'aws-alb',
    name: 'AWS ALB/NLB',
    category: 'load-balancer',
    pqcStatus: 'production',
    pqcVersion: 'Current',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'FIPS 140-3 (AWS-LC)',
    notes:
      'Managed cloud load balancer. PQ-TLS is opt-in for existing listeners: select a post-quantum security policy (AWS, 21 November 2025). No application code change is needed.',
  },
  {
    id: 'imperva-waf',
    name: 'Imperva WAF',
    category: 'waf',
    pqcStatus: 'production',
    pqcVersion: 'GA from early 2026',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'Not stated',
    notes:
      'Enterprise WAF under Thales portfolio. Hybrid TLS with X25519 plus ML-KEM-768 for client-to-Imperva connections reached general availability at the start of 2026, and Imperva-to-origin connections followed on 4 October 2026 (Imperva).',
  },
  {
    id: 'cloudflare-zt',
    name: 'Cloudflare Zero Trust',
    category: 'sase',
    pqcStatus: 'production',
    pqcVersion: 'Current',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'No',
    notes: 'SASE with ML-KEM hybrid TLS active on global network. WARP client PQC tunnels.',
  },
  {
    id: 'zscaler',
    name: 'Zscaler ZTE',
    category: 'sase',
    pqcStatus: 'production',
    pqcVersion: 'Inline inspection, announced Feb 2026',
    algorithms: ['Hybrid PQC key exchange'],
    fipsStatus: 'No',
    notes:
      'Cloud SASE. ZIA inline inspection supports hybrid PQC key exchange (Zscaler, 17 February 2026); the Hub catalogue rates the product partial.',
  },
  {
    id: 'palo-alto',
    name: 'Palo Alto PAN-OS',
    category: 'waf',
    pqcStatus: 'production',
    pqcVersion: '12.1 Orion',
    algorithms: ['ML-KEM'],
    fipsStatus: 'Per release: CMVP #5326 covers 11.1 and 11.2, not 12.1',
    notes: 'Cipher proxy for automated PQC translation. Quantum readiness dashboard.',
  },
  {
    id: 'apache-httpd',
    name: 'Apache HTTP Server',
    category: 'reverse-proxy',
    pqcStatus: 'production',
    pqcVersion: 'With OpenSSL 3.5+',
    algorithms: ['X25519MLKEM768'],
    fipsStatus: 'No',
    notes:
      'PQC via mod_ssl; native ML-KEM key exchange requires OpenSSL 3.5+ (3.2–3.4 need the OQS provider). Widely deployed web server.',
  },
  {
    id: 'broadcom-avi',
    name: 'Broadcom Avi / NSX ALB',
    category: 'load-balancer',
    pqcStatus: 'production',
    pqcVersion: '31.2.1 (introduced)',
    algorithms: ['ML-KEM (pure and hybrid)', 'ML-DSA'],
    fipsStatus: 'Partial (PQC not supported in FIPS mode)',
    notes:
      'VMware NSX Advanced Load Balancer (formerly Avi Networks). Avi 31.2.1 introduced PQC support: pure ML-KEM, hybrid KEMs and the ML-DSA signature algorithm (Broadcom documentation). The Avi documentation says PQC is not supported when FIPS mode is enabled or on Intel QAT hosts.',
  },
]

// ── Gateway Capacity Benchmarks ──────────────────────────────────────────────

export interface GatewayBenchmark {
  name: string
  classicalHandshakesPerSec: number
  pqcHybridHandshakesPerSec: number
  notes: string
}

/**
 * The numbers in the capacity table below
 * are illustrative scenario inputs for the workshop tools. They are not measurements, vendor
 * specifications or published benchmarks, and no source or test conditions are given for them.
 */
export const GATEWAY_FIGURES_NOTE =
  "Illustrative scenario figures, not measurements or vendor specifications: for the capacity table's handshake rates no benchmark source or test conditions are supplied. Real handshake rates, latency, memory use and TLS-inspection limits depend on the gateway model and software version, the cipher and certificate mix, session resumption and the traffic profile, so measure your own gateway and inspection path with a post-quantum handshake instead of assuming a uniform buffer size or performance."

export const TERMINATION_BYTES_NOTE = `Handshake bytes are the measured seven-message totals from the Hub's sample capture (${MEASURED_HANDSHAKE_FACTS.classical.label}: ${MEASURED_HANDSHAKE_FACTS.classical.totalBytes.toLocaleString('en-US')} B; ${MEASURED_HANDSHAKE_FACTS.hybrid.label}: ${MEASURED_HANDSHAKE_FACTS.hybrid.totalBytes.toLocaleString('en-US')} B) multiplied by the TLS sessions the pattern shows (Terminate & Inspect counts the client leg only; a TLS-protected backend leg would add one more). They are sample profiles, not a standard or a vendor claim, and no handshake time was measured.`

export const GATEWAY_BENCHMARKS: GatewayBenchmark[] = [
  {
    name: 'Hardware-accelerated appliance (illustrative)',
    classicalHandshakesPerSec: 140000,
    pqcHybridHandshakesPerSec: 90000,
    notes: 'Illustrative figure; hardware SSL offload scenario',
  },
  {
    name: 'Software proxy, 32 cores (illustrative)',
    classicalHandshakesPerSec: 50000,
    pqcHybridHandshakesPerSec: 28000,
    notes: 'Illustrative figure; software-only scenario',
  },
  {
    name: 'Software load balancer, 16 cores (illustrative)',
    classicalHandshakesPerSec: 30000,
    pqcHybridHandshakesPerSec: 18000,
    notes: 'Illustrative figure; software load balancer scenario',
  },
  {
    name: 'Sidecar proxy, 8 cores (illustrative)',
    classicalHandshakesPerSec: 25000,
    pqcHybridHandshakesPerSec: 16000,
    notes: 'Illustrative figure; sidecar proxy scenario',
  },
  {
    name: 'Managed cloud load balancer (illustrative)',
    classicalHandshakesPerSec: 100000,
    pqcHybridHandshakesPerSec: 100000,
    notes: 'Illustrative figure; managed service whose capacity the provider sets',
  },
]

// ── Topology Analysis Helpers ────────────────────────────────────────────────

export interface TopologyAnalysis {
  vulnerableSegments: number
  /** segments whose algorithms the topology does not fix (for example TLS passthrough) */
  unresolvedSegments: number
  totalSegments: number
  certsNeeded: number
  /** 'unresolved' when no segment is known to be vulnerable but some are not determined */
  hndlExposure: 'high' | 'medium' | 'low' | 'unresolved'
  recommendations: string[]
}

/**
 * Shown when every segment in the sketched topology uses a PQC mode. It describes the modeled
 * key exchange only; the page marks it with a check icon by matching this exact text.
 */
export const ALL_SEGMENTS_PQC_NOTE =
  'Every segment in this topology uses a PQC hybrid mode, which covers the key exchange. Check each endpoint\u2019s certificates and signatures separately. Consider certificate compression (RFC 8879) to reduce handshake overhead.'

export function analyzeTopology(connections: TopologyConnection[]): TopologyAnalysis {
  const totalSegments = connections.length
  const vulnerableSegments = connections.filter((c) => {
    const mode = TLS_MODES.find((m) => m.id === c.mode)
    return mode?.quantumSafe === false
  }).length
  const unresolvedSegments = connections.filter((c) => {
    const mode = TLS_MODES.find((m) => m.id === c.mode)
    return mode?.quantumSafe === null
  }).length

  const certsNeeded = connections.filter(
    (c) => c.mode !== 'passthrough' && c.mode !== 'plaintext'
  ).length

  const vulnerableRatio = totalSegments > 0 ? vulnerableSegments / totalSegments : 0
  const hndlExposure: 'high' | 'medium' | 'low' | 'unresolved' =
    vulnerableRatio > 0.5
      ? 'high'
      : vulnerableRatio > 0
        ? 'medium'
        : unresolvedSegments > 0
          ? 'unresolved'
          : 'low'

  const recommendations: string[] = []
  const internetFacing = connections[0]
  if (internetFacing) {
    const mode = TLS_MODES.find((m) => m.id === internetFacing.mode)
    if (mode?.quantumSafe === false) {
      recommendations.push(
        'Upgrade the client-facing connection to PQC Hybrid first \u2014 this is your highest HNDL exposure point.'
      )
    }
  }

  const passthroughConns = connections.filter((c) => c.mode === 'passthrough')
  if (passthroughConns.length > 0) {
    recommendations.push(
      'TLS passthrough segments prevent WAF/IDS inspection, and they do not by themselves make the session quantum-vulnerable or quantum-safe: the client and backend negotiate the key exchange and authentication end to end, so check what they actually negotiate. Terminating at the gateway would add inspection but also puts plaintext at the gateway, and the client-facing and backend-facing sessions then have to be migrated separately.'
    )
  }

  const plaintextConns = connections.filter((c) => c.mode === 'plaintext')
  if (plaintextConns.length > 0) {
    recommendations.push(
      'Plaintext segments are vulnerable to internal network attacks. Consider mTLS for zero-trust architecture.'
    )
  }

  if (vulnerableSegments === 0 && unresolvedSegments === 0 && totalSegments > 0) {
    recommendations.push(ALL_SEGMENTS_PQC_NOTE)
  }

  return {
    vulnerableSegments,
    unresolvedSegments,
    totalSegments,
    certsNeeded,
    hndlExposure,
    recommendations,
  }
}
