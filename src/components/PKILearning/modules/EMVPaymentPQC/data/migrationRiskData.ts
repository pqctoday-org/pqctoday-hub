// SPDX-License-Identifier: AGPL-3.0-only
import type { PaymentMigrationVector } from './emvConstants'
import { CARD_REPLACEMENT_WORKED_EXAMPLE } from './cardReplacementScenario'

export const MIGRATION_VECTORS: PaymentMigrationVector[] = [
  {
    id: 'mv-1',
    component: 'hsm-key-wrapping',
    componentLabel: 'Payment HSM Key Wrapping',
    currentCrypto: ['RSA-2048 key transport', 'ECDH P-256 key agreement'],
    vulnerability:
      'Where HSMs use RSA or elliptic-curve keys to move master keys between HSM clusters or to downstream systems, a quantum computer could recover those keys and everything under them. Many payment key hierarchies use symmetric key-encrypting keys instead (EPC 342-08), which Shor\u2019s algorithm does not break.',
    severity: 'critical',
    hndlExposure: true,
    affectedScale: 'All payment HSMs globally (~100,000+ devices)',
    migrationEffort: 3,
    migrationTimeline: '2025-2028',
    pqcSolution: [
      'ML-KEM-768 key encapsulation',
      'Hybrid RSA + ML-KEM during transition',
      'PKCS#11 v3.2 (OASIS Standard, 3 June 2026) defines ML-KEM key-encapsulation mechanisms; confirm how a given payment HSM exposes them',
      'A PCI listing PQC flag records only that PQC support exists; algorithms are in the device PCI HSM Security Policy',
    ],
    dependencies: [],
    networkSpecific: [],
    crossModuleRef: '/learn/hsm-pqc',
  },
  {
    id: 'mv-2',
    component: 'key-injection',
    componentLabel: 'Key Injection Facilities (KIF)',
    currentCrypto: [
      'RSA-2048 key transport (terminal initial-key wrapping, fictional remote key loading case)',
    ],
    vulnerability:
      'In this module\u2019s fictional remote key loading case, the initial DUKPT key derived for a terminal is wrapped with RSA-2048 for transport to it; the Base Derivation Key stays inside the authorised HSM and is never loaded onto the terminal (PCI PIN Security Requirements v3.1, requirement 20-3). Recovering a wrapped initial key exposes that terminal\u2019s keys; recovering the BDK itself would compromise the keys of every terminal that shares it, which is why it is kept in the HSM.',
    severity: 'critical',
    hndlExposure: true,
    affectedScale: 'Millions of terminals worldwide',
    migrationEffort: 4,
    migrationTimeline: '2027-2030',
    pqcSolution: [
      'ML-KEM-768 key encapsulation for terminal initial-key transport: the shared secret goes through a key-derivation function into an authenticated key wrap, with the peer authenticated and the device and key purpose bound in',
      'Requires HSM PQC migration first',
      'Re-keying terminals with new initial keys delivered under the new transport (the BDK is not sent to terminals)',
    ],
    dependencies: ['hsm-key-wrapping'],
    networkSpecific: [],
    crossModuleRef: '/learn/kms-pqc',
  },
  {
    id: 'mv-3',
    component: 'card-personalization',
    componentLabel: 'Card Personalization & Certificate Issuance',
    currentCrypto: [
      'RSA ICC key generation (up to 1984 bits)',
      'RSA certificate signing (Issuer CA)',
      'Symmetric transport keys (3DES/AES) for card master keys',
    ],
    vulnerability:
      'New cards issued with RSA ICC keys remain exposed to a future quantum-capable signature forgery. ' +
      CARD_REPLACEMENT_WORKED_EXAMPLE,
    severity: 'critical',
    hndlExposure: false,
    affectedScale: '~4 billion new cards issued annually',
    migrationEffort: 5,
    migrationTimeline: '2028-2033',
    pqcSolution: [
      'FN-DSA-512 ICC key pairs (smaller than ML-DSA-44; whether it fits depends on the chip and application profile)',
      'Hybrid RSA + FN-DSA dual-certificate cards during transition',
      'ML-DSA-44 Issuer CA certificates',
      'Requires FIPS 206 finalization for FN-DSA',
    ],
    dependencies: ['hsm-key-wrapping', 'key-injection'],
    networkSpecific: [],
    crossModuleRef: '/learn/hybrid-crypto',
  },
  {
    id: 'mv-4',
    component: 'emv-offline-auth',
    componentLabel: 'EMV Offline Authentication (DDA/CDA)',
    currentCrypto: ['RSA certificate chain (3 levels)', 'RSA dynamic signatures'],
    vulnerability:
      'Offline authentication relies on RSA (or ECC) signatures. A cryptographically relevant quantum computer breaking an issuer or payment-system key could let forged cards pass offline checks; breaking one card key only clones that card. EMVCo reports over 15.6 billion EMV Chip cards globally at the end of 2025 (Q2 2026 newsletter, 15 July 2026); that total does not count the RSA-dependent or offline-authentication subset. EMVCo’s 2024 position statement said a realised quantum threat was unlikely prior to 2040 on its then-current projections.',
    severity: 'critical',
    hndlExposure: false,
    affectedScale:
      'Global context: over 15.6 billion EMV Chip cards at end-2025 (EMVCo, 15 July 2026); RSA/offline subset not counted',
    migrationEffort: 5,
    migrationTimeline: '2029-2035',
    pqcSolution: [
      'FN-DSA-512 certificate chain and dynamic signatures',
      'Terminal firmware update for PQC signature verification',
      'Full card fleet replacement (assumed 3-5 year cycle: this module’s estimate, not a sourced figure)',
      'Transition period: accept both RSA and PQC certificates',
    ],
    dependencies: ['hsm-key-wrapping', 'key-injection', 'card-personalization'],
    networkSpecific: [],
  },
  {
    id: 'mv-5',
    component: 'online-authorization',
    componentLabel: 'Online Authorization (TLS)',
    currentCrypto: [
      'TLS 1.2/1.3 ((EC)DHE key exchange, RSA/ECDSA certificate signatures)',
      'ISO 8583 MAC (3DES/AES)',
    ],
    vulnerability:
      'TLS connections between terminals, acquirers, networks, and issuers use (EC)DHE key exchange (RSA key transport in legacy TLS 1.2) and RSA/ECDSA certificate signatures. Quantum computers can break the key exchange, so recorded traffic can be decrypted later (harvest now, decrypt later); breaking the signatures separately allows impersonation, such as a man-in-the-middle on authorization messages, but only at the time the attacker can forge them.',
    severity: 'high',
    hndlExposure: true,
    // Scope stated rather than totalled: the five networks report volume on different bases and
    // periods (purchases, network volume including cash, older undated figures), so no five-network
    // dollar figure is given here. The Network Comparator adds only the comparable purchase rows.
    affectedScale:
      'All online card transactions. The Network Comparator lists each network\u2019s own dated volume figure and adds only the purchase volumes that cover the same period',
    migrationEffort: 3,
    migrationTimeline: '2025-2028',
    pqcSolution: [
      'Hybrid ML-KEM + X25519 TLS 1.3 (already available in major TLS libraries)',
      'ISO 8583 MAC remains AES \u2014 quantum-safe',
      'Use staged interoperability testing before production rollout; no network in this comparator has published a production PQC TLS percentage',
    ],
    dependencies: [],
    networkSpecific: [],
    crossModuleRef: '/learn/tls-basics',
  },
  {
    id: 'mv-6',
    component: 'pin-encryption',
    componentLabel: 'PIN Block Encryption',
    currentCrypto: ['3DES DUKPT (legacy)', 'AES DUKPT (migration underway)'],
    vulnerability:
      'Moving PIN encryption from 3DES to AES is classical modernisation, not a quantum fix: EMVCo states that the choice of symmetric algorithm and key size is driven by classical attack feasibility rather than by Grover\u2019s algorithm, and that even 2-key Triple DES keeps a significant security margin against a Grover attack. Millions of terminals still use 3DES DUKPT. The optional offline enciphered PIN is different: the terminal encrypts it with the card\u2019s RSA public key. In the fictional remote key loading case this module models, the quantum-exposed link for online PIN is the RSA wrapping of the terminal\u2019s initial key at key injection.',
    severity: 'high',
    hndlExposure: true,
    affectedScale: 'Millions of terminals with 3DES DUKPT',
    migrationEffort: 4,
    migrationTimeline: '2026-2030',
    pqcSolution: [
      'Classical modernisation alongside the PQC work: complete 3DES \u2192 AES DUKPT migration (industry direction; the PCI PIN Security v3.1 announcement (March 2021) says the effective dates for ISO Format 4 PIN blocks are suspended and are being reevaluated for the TDEA-to-AES migration, and the PTS listing definitions say POI v5 and higher devices supporting online PIN and HSM v4 and higher devices supporting PIN processing are required to support ISO PIN Block Format 4)',
      'AES-256 is allowed for contingency, but EMVCo sees no need for it on quantum grounds',
      'ML-KEM-768 as the key-establishment step for terminal initial-key transport at KIFs, followed by a KDF and an authenticated key wrap (not direct encryption of the key)',
    ],
    dependencies: ['hsm-key-wrapping', 'key-injection'],
    networkSpecific: [],
  },
  {
    id: 'mv-7',
    component: 'tokenization',
    componentLabel: 'Payment Tokenization (TSP)',
    currentCrypto: [
      'RSA-2048/ECDH key agreement (token provisioning)',
      'AES-256 (token vault)',
      'ECDSA (device attestation)',
    ],
    vulnerability:
      'Token provisioning uses RSA/ECDH for key transport and ECDSA for device attestation. The token vault itself uses AES-256 (quantum-safe), but token-PAN mappings could be exposed via HNDL on TLS channels.',
    severity: 'medium',
    hndlExposure: true,
    affectedScale: 'Billions of tokenized credentials across Apple/Google/Samsung Pay',
    migrationEffort: 3,
    migrationTimeline: '2027-2030',
    pqcSolution: [
      'ML-KEM-768 key agreement for token provisioning',
      'ML-DSA device attestation certificates',
      'Token vault AES-256 remains quantum-safe',
    ],
    dependencies: ['hsm-key-wrapping'],
    networkSpecific: [],
  },
  {
    id: 'mv-8',
    component: 'ecommerce-tls',
    componentLabel: 'E-Commerce Payment Gateway TLS',
    currentCrypto: [
      'TLS 1.2/1.3 ((EC)DHE key exchange, RSA/ECDSA certificate signatures)',
      'Payment gateway certificates',
    ],
    vulnerability:
      'Card-not-present transactions transmit PAN + CVV over TLS. HNDL attacks can harvest encrypted payment data for future decryption.',
    severity: 'high',
    hndlExposure: true,
    affectedScale: '$6+ trillion annual e-commerce transactions',
    migrationEffort: 2,
    migrationTimeline: '2025-2027',
    pqcSolution: [
      'Hybrid ML-KEM TLS 1.3 for payment gateways',
      'Many CDN/cloud providers already support hybrid PQC TLS',
      'Fastest migration path in the payment ecosystem',
    ],
    dependencies: [],
    networkSpecific: [],
    crossModuleRef: '/learn/tls-basics',
  },
  {
    id: 'mv-9',
    component: '3ds-authentication',
    componentLabel: '3-D Secure Authentication',
    currentCrypto: [
      'ES256 (ECDSA P-256) or PS256 (RSA-PSS) issuer-signed token',
      'P-256 Diffie-Hellman key agreement (challenge channel)',
      'TLS (server-to-server)',
      'X.509 certificates',
    ],
    vulnerability:
      "3DS 2.x signing details are not verified here. Open sources describe an issuer-signed token that may use ES256 (ECDSA P-256) or PS256 (RSA-PSS); where it does, Shor's algorithm breaks those signatures. The same sources describe a P-256 Diffie-Hellman key agreement for the challenge channel and device information encrypted to the directory server's public key.",
    severity: 'medium',
    hndlExposure: false,
    affectedScale: 'All 3DS-enabled merchants and issuers globally',
    migrationEffort: 3,
    migrationTimeline: '2027-2030',
    pqcSolution: [
      'If a signing step exists: a PQC signature such as ML-DSA-44, once the specification allows it',
      'Hybrid ML-KEM TLS for 3DS server-to-server links',
      'Requires an EMV 3DS specification update, which EMVCo controls',
    ],
    dependencies: ['ecommerce-tls'],
    networkSpecific: [],
  },
  {
    id: 'mv-10',
    component: 'mobile-wallet-provisioning',
    componentLabel: 'Mobile Wallet Provisioning',
    currentCrypto: ['ECDSA device attestation', 'RSA/ECDH key transport', 'TLS'],
    vulnerability:
      'Device attestation uses ECDSA certificates. Quantum computers could forge device attestation, allowing unauthorized devices to receive payment tokens.',
    severity: 'medium',
    hndlExposure: false,
    affectedScale: 'Billions of active mobile wallet installations',
    migrationEffort: 2,
    migrationTimeline: '2027-2029',
    pqcSolution: [
      'ML-DSA device attestation certificates',
      'ML-KEM key agreement for credential delivery',
      'Apple/Google/Samsung SE hardware may need PQC firmware update',
    ],
    dependencies: ['tokenization'],
    networkSpecific: [],
  },
]
