// SPDX-License-Identifier: AGPL-3.0-only
import { OPENBAO_SIGNING_RECIPE } from './openBaoSigningContract'
import { getCatalogStatus, type CatalogAvailability } from '@/data/catalogStatus'

export type SecretsProviderPqcStatus = 'ga' | 'partial' | 'planned' | 'none' | 'undocumented'

export type SecretType =
  | 'api-key'
  | 'db-credential'
  | 'tls-cert'
  | 'signing-key'
  | 'encryption-key'
  | 'oauth-token'
  | 'service-account'
  | 'seed-phrase'

export type PQCRiskLevel = 'critical' | 'high' | 'medium' | 'low'
export type HNDLExposure = 'immediate' | 'delayed' | 'none'

export interface SecretCategory {
  id: string
  type: SecretType
  name: string
  description: string
  pqcRisk: PQCRiskLevel
  hndlExposure: HNDLExposure
  transitRisk: string
  atRestRisk: string
  mitigationStrategy: string
  exampleProducts: string[]
}

export interface VaultTransitScenario {
  id: string
  name: string
  classicalMechanism: string
  pqcMechanism: string
  keySize: string
  ciphertextExpansion: string
  description: string
  apiExample: string
}

export interface RotationPolicy {
  id: string
  secretType: string
  ttl: string
  maxTTL: string
  renewalWindow: string
  pqcConsideration: string
  complianceFramework: string
  automationTool: string
}

export interface CloudSecretsProvider {
  id: string
  name: string
  product: string
  type: 'cloud' | 'on-prem' | 'hybrid'
  /**
   * Reference to the product's `software_name` in the central catalog
   * (`pqc_product_catalog_*.csv`). The headline `pqcStatus` is DERIVED from the
   * catalog via `getProviderPqcStatus` — never stored here. The granular detail
   * (pqcAlgorithms / encryptionAtRest / envelope / dynamic secrets / roadmapNote)
   * stays module-authored.
   */
  catalogName: string
  pqcAlgorithms: string[]
  encryptionAtRest: string
  encryptionInTransit: string
  envelopeEncryption: boolean
  dynamicSecrets: boolean
  kubernetesIntegration: string
  fipsMode: boolean
  /** Shown instead of the FIPS tick or cross when a yes/no answer would overstate the source. */
  fipsNote?: string
  roadmapNote: string
}

export interface PipelineIntegrationPattern {
  id: string
  tool: string
  pattern: string
  secretInjection: string
  pqcReady: boolean
  recommendation: string
  codeSnippet: string
}

export const SECRET_CATEGORIES: SecretCategory[] = [
  {
    id: 'api-keys',
    type: 'api-key',
    name: 'API Keys & Access Tokens',
    description:
      'Long-lived tokens used to authenticate service-to-service calls, third-party API integrations, and platform access. Often embedded in configuration files or environment variables.',
    pqcRisk: 'critical',
    hndlExposure: 'delayed',
    transitRisk:
      'Tokens transmitted over TLS channels are at risk if the session is recorded and later decrypted by a CRQC. Long-lived tokens amplify this risk since they may still be valid years later.',
    atRestRisk:
      "API keys stored in vault are protected by envelope encryption. If a harvested vault backup holds a DEK protected by an asymmetric step (RSA-OAEP, ECDH-ES), that step must be replaced to prevent offline decryption; a symmetric (AES) KEK is not broken by Shor's algorithm and needs no ML-KEM.",
    mitigationStrategy:
      'Store API keys in a vault whose key-protection steps you have checked: replace asymmetric steps with a post-quantum or hybrid option the product supports, and keep symmetric KEKs. Implement short TTLs (90 days max). Use ML-DSA-signed webhook payloads to authenticate requests.',
    exampleProducts: ['HashiCorp Vault', 'AWS Secrets Manager', 'Azure Key Vault', 'Doppler'],
  },
  {
    id: 'db-credentials',
    type: 'db-credential',
    name: 'Database Credentials',
    description:
      'Username/password or connection string credentials for database access. Often static and long-lived in legacy systems, creating significant HNDL exposure for sensitive data stores.',
    pqcRisk: 'critical',
    hndlExposure: 'immediate',
    transitRisk:
      "A CRQC can decrypt a recorded database connection, including credentials and query results, only if it can break that connection's key exchange: static RSA key transport (TLS 1.2 and earlier) or the (EC)DH values of an ephemeral exchange. An ECDSA or RSA certificate key only authenticates the server; recovering it later does not decrypt recorded traffic.",
    atRestRisk:
      'Static DB credentials stored in vault represent a high-value target. If the vault root key is protected by an asymmetric key-transport step such as RSA-OAEP, its compromise exposes all credentials simultaneously; with a symmetric seal the exposure depends on how the seal is protected.',
    mitigationStrategy:
      'Replace static credentials with dynamic secrets (Vault database engine: TTL 1h, max 24h). Upgrade DB connection TLS to hybrid ML-KEM key exchange. Review how the vault root key is protected and move any asymmetric step to a post-quantum or hybrid option the platform supports.',
    exampleProducts: ['Vault Dynamic Secrets', 'AWS IAM Database Auth', 'Azure Managed Identity'],
  },
  {
    id: 'tls-certs',
    type: 'tls-cert',
    name: 'TLS Certificates & Private Keys',
    description:
      'X.509 certificates and their corresponding private keys used for TLS/mTLS authentication. The private key material is the most sensitive component — compromise enables identity spoofing.',
    pqcRisk: 'critical',
    hndlExposure: 'none',
    transitRisk:
      "Judge confidentiality and authentication separately. A recorded session is decrypted by breaking its key exchange (static RSA key transport in TLS 1.2 and earlier, or the (EC)DH values of an ephemeral exchange), not by recovering the certificate's signing key. The ECDSA or RSA key signs the handshake: if a CRQC recovers it, an attacker can impersonate the server while the certificate is still accepted, but past session keys stay out of reach. Harvested-traffic risk is handled by hybrid post-quantum key exchange.",
    atRestRisk:
      'Private keys stored in vault or HSM need a key-protection mechanism the product actually supports; a post-quantum wrapping option applies only where the vault or HSM documents one. PKCS#12 bundles encrypted with legacy algorithms (3DES, RC4) are immediately vulnerable.',
    mitigationStrategy:
      "For private PKI, plan ML-DSA certificates; public CAs still issue only RSA and ECDSA certificates. Store private keys in HSMs (confirm the module's validated configuration and its post-quantum mechanism support). Automate rotation via ACME/cert-manager.",
    exampleProducts: ['cert-manager', 'Vault PKI Engine', 'AWS ACM', 'Sectigo'],
  },
  {
    id: 'signing-keys',
    type: 'signing-key',
    name: 'Code & Document Signing Keys',
    description:
      'Private keys used to sign software packages, firmware images, container images, and legal documents. Compromise enables supply chain attacks via forged signatures on malicious artifacts.',
    pqcRisk: 'critical',
    hndlExposure: 'none',
    transitRisk:
      'Signatures carry no harvest-now-decrypt-later risk: nothing confidential is recorded. The risk is forgery: once a CRQC can derive the private key from the public key, an attacker can sign new artifacts that verify.',
    atRestRisk:
      'A CRQC could derive an RSA or ECDSA private key from its public key, wherever the private key is stored, so the algorithm has to change. Keeping critical signing keys in an HSM still protects them against theft today.',
    mitigationStrategy:
      'Migrate all signing operations to ML-DSA-87 (FIPS 204 Level 5) for long-term artifacts. Use Sigstore for keyless signing with short-lived certificates (ECDSA P-256 today; ML-DSA is a proposed future upgrade). Store root signing keys in HSMs.',
    exampleProducts: ['Sigstore/Cosign', 'Vault Transit', 'AWS Signer', 'DigiCert ONE'],
  },
  {
    id: 'encryption-keys',
    type: 'encryption-key',
    name: 'Data Encryption Keys (DEKs)',
    description:
      'Symmetric keys used to encrypt data at rest — database columns, file system volumes, object storage blobs, and backup archives. The KEK protecting the DEK is the critical quantum-vulnerable component.',
    pqcRisk: 'critical',
    hndlExposure: 'immediate',
    transitRisk:
      "DEKs transmitted for key distribution (e.g., cloud KMS APIs over TLS) are exposed if the TLS key exchange can be broken later (static RSA key transport, or non-hybrid (EC)DH); the certificate's ECDSA signing key does not decrypt a recorded session. A harvested key distribution session then exposes all data encrypted with that DEK.",
    atRestRisk:
      "DEKs wrapped with RSA-OAEP or ECDH-ES are directly vulnerable to a CRQC. DEKs wrapped under a symmetric AES KEK are not broken by Shor's algorithm. A KEM-derived wrapping key (for example from ML-KEM) can replace the asymmetric step where the product supports it.",
    mitigationStrategy:
      'Find which DEK-protection steps are asymmetric (RSA-OAEP, ECDH-ES, or the TLS channel to the KMS) and migrate those; check symmetric KEK strength against your security profile. AES-256 is the NIST Category 5 key-search reference. Keep evidence about key exchanges, wrapping modes and data retention separate, and prioritize the longest-lived data.',
    exampleProducts: ['AWS KMS', 'Google Cloud KMS', 'Azure Key Vault', 'HashiCorp Vault'],
  },
  {
    id: 'oauth-tokens',
    type: 'oauth-token',
    name: 'OAuth Tokens & JWTs',
    description:
      'Short-lived access tokens and JWTs used for API authorization. The signing key (RS256/ES256) that validates these tokens is the critical quantum-vulnerable component.',
    pqcRisk: 'high',
    hndlExposure: 'delayed',
    transitRisk:
      'OAuth tokens are bearer credentials — a harvested token is usable until expiry. Short TTLs (1h) significantly reduce HNDL risk. The signing key compromise is the greater long-term concern.',
    atRestRisk:
      'OAuth signing keys (JWKs) stored in a vault need key protection you have checked: AES wrapping is not broken by a quantum computer, so only an asymmetric wrapping step needs replacing, where the product supports it. Refresh tokens with long TTLs (30-90 days) represent a higher risk than short-lived access tokens.',
    mitigationStrategy:
      'Move OAuth signing to ML-DSA-65 (FIPS 204) where your provider supports it. Enforce 1h max TTL for access tokens. Use ML-DSA-signed JWTs (algorithm: "ML-DSA-65" in JOSE header). Rotate signing keys every 30 days.',
    exampleProducts: ['Keycloak', 'Auth0', 'AWS Cognito', 'Azure AD B2C', 'Okta'],
  },
  {
    id: 'service-accounts',
    type: 'service-account',
    name: 'Service Account Credentials',
    description:
      'Credentials for non-human identities: Kubernetes service accounts, GCP service account keys, AWS IAM users for CI/CD. Often long-lived and broadly scoped, making them high-value targets.',
    pqcRisk: 'high',
    hndlExposure: 'delayed',
    transitRisk:
      'Service account credentials transmitted over TLS are vulnerable to HNDL. Cloud provider API calls using service account keys over recorded TLS sessions can be replayed after key recovery.',
    atRestRisk:
      'Downloaded service account key files (JSON) rely on the cloud provider RSA key infrastructure for signing. Provider-managed keys offer better protection; downloaded keys should be eliminated.',
    mitigationStrategy:
      'Eliminate static service account keys. Use Workload Identity Federation (GKE, EKS, AKS) with ML-DSA short-lived credential issuance via SPIFFE/SPIRE. Vault Agent sidecar for Kubernetes.',
    exampleProducts: ['SPIFFE/SPIRE', 'Vault Kubernetes Auth', 'AWS IRSA', 'GKE Workload Identity'],
  },
  {
    id: 'seed-phrases',
    type: 'seed-phrase',
    name: 'Crypto Seed Phrases & Wallet Keys',
    description:
      'BIP-39 mnemonic seed phrases and HD wallet private keys for cryptocurrency custody. These derive all child keys — compromise of the seed phrase means total loss of all derived assets.',
    pqcRisk: 'critical',
    hndlExposure: 'immediate',
    transitRisk:
      "A seed phrase sent over a channel with quantum-vulnerable key exchange can be recorded now and decrypted later. The secp256k1 keys derived from BIP-32 HD wallets are directly broken by Shor's algorithm.",
    atRestRisk:
      'BIP-39 seed phrases encrypted with AES-256 but derived from an ECDH/RSA key exchange are vulnerable. Hardware wallet storage is essential; if a seed backup is protected by a public-key step, move that step to ML-KEM-1024 where the product supports it.',
    mitigationStrategy:
      "This module's advice: Store seed phrases in FIPS 140-3 Level 3 HSMs with ML-KEM-1024 wrapping for backup where the HSM supports it. Consider MPC/TSS wallets that eliminate single-point seed phrase exposure. Follow BIP-360, a published draft for a new Bitcoin output type (P2MR); it adds no post-quantum signature.",
    exampleProducts: ['Fireblocks', 'Anchorage Digital', 'Ledger Enterprise', 'Copper ClearLoop'],
  },
]

export const VAULT_TRANSIT_SCENARIOS: VaultTransitScenario[] = [
  {
    id: 'symmetric-encrypt',
    name: 'Symmetric Encryption',
    classicalMechanism: 'AES-256-GCM',
    pqcMechanism: 'AES-256-GCM',
    keySize: '32 B symmetric key (unchanged)',
    ciphertextExpansion:
      'Sample 32 B plaintext + 16 B authentication tag = 48 B; nonce and Vault encoding are additional',
    description:
      'Vault transit can encrypt using AES-256-GCM directly. This does not imply an RSA wrapping layer or a native ML-KEM transit key. For the separate application-side PQC envelope below, ML-KEM establishes a secret, HKDF derives a symmetric encryption key, and AEAD authenticates the data and metadata.',
    apiExample: `# On an isolated test Vault with transit enabled:
vault write transit/keys/sample-aes type=aes256-gcm96
vault write transit/encrypt/sample-aes plaintext=$(printf '0123456789abcdef0123456789abcdef' | base64 | tr -d '\n')
# Vault returns its versioned ciphertext format, not a raw 48 B object.
# Run the separate browser envelope exercise for ML-KEM + HKDF + AEAD.`,
  },
  {
    id: 'key-wrapping',
    name: 'Key Wrapping / KEM',
    classicalMechanism: 'RSA-OAEP-2048',
    pqcMechanism: 'ML-KEM-768',
    keySize: 'Raw RSA modulus 256 B versus ML-KEM-768 encapsulation key 1,184 B; encodings differ',
    ciphertextExpansion:
      'RSA-2048 ciphertext 256 B versus ML-KEM-768 ciphertext 1,088 B; KEM does not directly encrypt a chosen DEK',
    description:
      'RSA-OAEP can transport chosen key bytes. ML-KEM instead establishes a shared secret; an application must derive and use a symmetric wrapping or encryption key under a defined envelope profile. The browser sample below executes that KEM/KDF/AEAD composition and rejects altered inputs. Vault KV stores the resulting envelope as opaque data; it does not implement the ML-KEM operation.',
    apiExample: `# Classical RSA key creation and encryption on a test Vault:
vault write transit/keys/sample-rsa type=rsa-2048
vault write transit/encrypt/sample-rsa plaintext=$(printf '0123456789abcdef0123456789abcdef' | base64 | tr -d '\n')

# Run the Hub envelope exercise and download fictional-envelope.json.
# On a test Vault with a KV v2 mount named sample-secrets:
vault kv put -mount=sample-secrets fictional-envelope @fictional-envelope.json
vault kv get -format=json -mount=sample-secrets fictional-envelope
# KV persists fields only. It neither encapsulates nor decapsulates ML-KEM.
# The sample does not export its ephemeral recipient private key.`,
  },
  {
    id: 'sign-verify',
    name: 'Sign & Verify',
    classicalMechanism: 'ECDSA P-256',
    pqcMechanism: 'ML-DSA-65',
    keySize: '1,952 B (ML-DSA-65 public key) vs 64 B (P-256)',
    ciphertextExpansion: '3,309 B (ML-DSA-65 signature) vs 64 B (ECDSA signature)',
    description:
      'ML-DSA-65 signatures are 51.7x larger than ECDSA P-256 signatures. This has significant impact on JWTs, code signing payloads, TLS certificate sizes, and API response headers. Applications that embed signatures in URLs or HTTP headers require protocol changes.',
    apiExample: OPENBAO_SIGNING_RECIPE,
  },
  {
    id: 'mac',
    name: 'MAC / HMAC',
    classicalMechanism: 'HMAC-SHA256',
    pqcMechanism: 'HMAC-SHA256 (already quantum-safe)',
    keySize: '256-bit HMAC key (unchanged)',
    ciphertextExpansion: '0 B additional (HMAC already quantum-safe)',
    description:
      "HMAC-SHA256 is based on symmetric cryptography and is not broken by Shor's algorithm.",
    apiExample: `# HMAC-SHA256 — no algorithm change needed
vault write transit/keys/hmac-key type=hmac key_size=32
vault write transit/hmac/hmac-key \\
  input=$(base64 <<< "message to authenticate") \\
  algorithm=sha2-256
# Returns: 32 B HMAC (256-bit, quantum-safe)

# Evaluate the actual seal/key-protection and transport configuration.
# A symmetric key hierarchy does not itself require an ML-KEM wrapping step.`,
  },
]

export const ROTATION_POLICIES: RotationPolicy[] = [
  {
    id: 'api-key-rotation',
    secretType: 'API Keys & Access Tokens',
    ttl: '90 days',
    maxTTL: '180 days',
    renewalWindow: '14 days before expiry',
    pqcConsideration:
      "This module's advice: the longer an API key lives, the more likely it still works when a recorded session is decrypted, so keep the lifetime short. Check whether the vault's key-protection steps are asymmetric; a symmetric KEK needs no ML-KEM.",
    complianceFramework: 'PCI DSS v4.0.1 Req. 8.6.3',
    automationTool: 'Vault Dynamic Secrets + Vault Agent',
  },
  {
    id: 'db-credential-rotation',
    secretType: 'Database Credentials',
    ttl: '8 hours',
    maxTTL: '24 hours',
    renewalWindow: '1 hour before expiry (auto-renew)',
    pqcConsideration:
      'Short-lived dynamic credentials remove the later-reuse risk of the credential itself. Data in a recorded database session still needs hybrid post-quantum key exchange (ML-KEM). Use Vault database engine with lease management.',
    complianceFramework: 'NIST SP 800-57 Part 1 Rev. 5',
    automationTool: 'Vault Database Secrets Engine',
  },
  {
    id: 'tls-cert-rotation',
    secretType: 'TLS Certificates',
    ttl: '90 days',
    maxTTL: '90 days',
    renewalWindow: '30 days before expiry',
    pqcConsideration:
      'ML-DSA certificates are much larger than ECDSA ones, so test size limits. Automate renewal, because rotating certificates by hand does not scale. Both cert-manager and the Vault PKI engine support ML-DSA keys for private PKI.',
    complianceFramework: "CA/Browser Forum Baseline Requirements, Let's Encrypt",
    automationTool: 'cert-manager + Vault PKI Engine + ACME',
  },
  {
    id: 'signing-key-rotation',
    secretType: 'Code Signing Keys',
    ttl: '1 year',
    maxTTL: '2 years',
    renewalWindow: '90 days before expiry',
    pqcConsideration:
      'ML-DSA-87 keys are recommended for code signing (long artifact lifetimes require maximum security level). Plan for re-signing old artifacts with new keys during rotation.',
    complianceFramework: 'CNSA 2.0, NIST SP 800-57 Part 3',
    automationTool: 'Vault Transit Engine + Sigstore',
  },
  {
    id: 'dek-rotation',
    secretType: 'Data Encryption Keys (DEKs)',
    ttl: '30 days',
    maxTTL: '90 days',
    renewalWindow: '7 days before expiry',
    pqcConsideration:
      "AES-256-GCM DEKs are not broken by Shor's algorithm; only an asymmetric wrapping step needs a post-quantum replacement. Moving a DEK to a new KEK is a re-wrap operation (decrypt the DEK with the old KEK, wrap it with the new one) and needs no data re-encryption, whereas rotating the DEK itself means re-encrypting the data. Rotating a KEK does not always re-wrap existing DEKs: AWS KMS key rotation, for example, leaves the data keys it already generated unchanged. Check what your KMS or vault documents.",
    complianceFramework: 'NIST SP 800-57 Part 1, FIPS 140-3',
    automationTool: 'AWS KMS Key Rotation / Google Cloud KMS / Azure Key Vault',
  },
  {
    id: 'oauth-token-rotation',
    secretType: 'OAuth Signing Keys (JWKs)',
    ttl: '1 hour (tokens), 30 days (signing keys)',
    maxTTL: '24 hours (refresh tokens)',
    renewalWindow: 'Tokens: auto-refresh; Keys: 7 days before expiry',
    pqcConsideration:
      'Access token TTL of 1h means HNDL risk is low for individual tokens. The signing key is the critical component — migrate to ML-DSA-65 and keep jwks_uri cached for up to 24h to handle rotation lag.',
    complianceFramework: 'RFC 9700 (OAuth 2.0 Security BCP), RFC 9964 (ML-DSA for JOSE)',
    automationTool: 'Keycloak / Auth0 Key Rotation / Vault OIDC Provider',
  },
]

export const CLOUD_SECRETS_PROVIDERS: CloudSecretsProvider[] = [
  {
    id: 'hashicorp-vault',
    name: 'HashiCorp',
    product: 'Vault Enterprise',
    type: 'on-prem',
    catalogName: 'HashiCorp Vault',
    pqcAlgorithms: [
      'ML-DSA (Enterprise transit sign/verify)',
      'SLH-DSA (Enterprise transit sign/verify)',
      'ML-DSA (PKI secrets engine, from Vault 2.2.0)',
      'ML-KEM (no transit key type documented)',
    ],
    encryptionAtRest: 'AES-256-GCM with Shamir Secret Sharing for unseal keys',
    encryptionInTransit:
      'TLS 1.3 (the Vault 1.19.4 and 1.20.0 changelogs list X25519MLKEM768 in the Go TLS stack; TLS hybrid groups come from RFC 10024 and RFC 9954, not HPKE)',
    envelopeEncryption: true,
    dynamicSecrets: true,
    kubernetesIntegration: 'vault-agent-injector / Vault Secrets Operator (VSO)',
    fipsMode: true,
    roadmapNote:
      'The Vault transit documentation lists ml-dsa, slh-dsa and hybrid sign/verify key types as Enterprise features, and Vault 2.2.0 added ML-DSA keys to the PKI secrets engine. No ML-KEM transit key type or PQC seal support is documented yet. In 2024 HashiCorp announced plans to add all three NIST algorithms to transit.',
  },
  {
    id: 'aws-secrets-manager',
    name: 'Amazon Web Services',
    product: 'AWS Secrets Manager',
    type: 'cloud',
    catalogName: 'AWS Secrets Manager',
    pqcAlgorithms: [
      'Inherits AWS KMS hybrid post-quantum TLS (ML-KEM in transit); AWS KMS also offers ML-KEM key specs (ML_KEM_512/768/1024) for key establishment',
      'ML-DSA-44/65/87 signing key specs (GA June 2025)',
    ],
    encryptionAtRest: 'AWS KMS envelope encryption (AES-256-GCM)',
    encryptionInTransit: 'TLS 1.3 with hybrid ML-KEM (via AWS SDK)',
    envelopeEncryption: true,
    dynamicSecrets: false,
    kubernetesIntegration: 'Secrets Store CSI Driver + AWS provider / External Secrets Operator',
    fipsMode: true,
    roadmapNote:
      'No native dynamic secrets. PQC comes via the KMS endpoint hybrid ML-KEM TLS (data in transit); AWS KMS offers ML-KEM key specs (ML_KEM_512/768/1024) for key establishment. AWS lists hybrid post-quantum key exchange as launched on Secrets Manager FIPS and non-FIPS endpoints in commercial and US GovCloud Regions (AWS PQ readiness page, read 8 November 2026).',
  },
  {
    id: 'azure-key-vault',
    name: 'Microsoft Azure',
    product:
      'Azure Key Vault (vaults for secrets, keys and certificates; Managed HSM for keys only)',
    type: 'cloud',
    catalogName: 'Azure Managed HSM',
    pqcAlgorithms: ['None — RSA-HSM / EC-HSM / oct-HSM key types only (no NIST PQC)'],
    encryptionAtRest:
      'AES oct-HSM keys (128, 192 or 256 bits) and RSA-HSM keys (2,048, 3,072 or 4,096 bits) on FIPS 140-3 Level 3 validated hardware',
    encryptionInTransit: 'TLS 1.3',
    envelopeEncryption: true,
    dynamicSecrets: false,
    kubernetesIntegration:
      'Azure Key Vault Provider for Secrets Store CSI Driver / External Secrets Operator',
    fipsMode: true,
    roadmapNote:
      "Secrets are stored in Key Vault vaults; Managed HSM holds keys only. Checked on 23 December 2026 against Microsoft's documentation: it lists no ML-KEM or ML-DSA key type (Managed HSM offers RSA-HSM, EC-HSM and oct-HSM). Microsoft's SymCrypt and CNG post-quantum support is covered separately in its quantum-safe program roadmap.",
  },
  {
    id: 'gcp-secret-manager',
    name: 'Google Cloud',
    product: 'GCP Secret Manager',
    type: 'cloud',
    catalogName: 'GCP Secret Manager',
    pqcAlgorithms: [
      'None in Secret Manager itself; Cloud KMS offers ML-DSA, SLH-DSA and ML-KEM, generally available per Google’s 29 July 2026 announcement',
    ],
    encryptionAtRest: 'Google-managed keys with AES-256, optionally Cloud KMS CMEK',
    encryptionInTransit: 'TLS 1.3 (hybrid ML-KEM key exchange when the client supports it)',
    envelopeEncryption: true,
    dynamicSecrets: false,
    kubernetesIntegration: 'External Secrets Operator + GCP provider / Config Connector',
    fipsMode: false,
    fipsNote: 'Relies on validated modules',
    roadmapNote:
      'Cloud KMS PQC keys (ML-DSA, SLH-DSA and ML-KEM, generally available) are for your own signing and key-encapsulation use.',
  },
  {
    id: 'delinea-secret-server',
    name: 'Delinea',
    product: 'Secret Server (Privileged Access)',
    type: 'hybrid',
    catalogName: 'Delinea Secret Server',
    pqcAlgorithms: ['ML-KEM-1024 (QuantumLock, opt-in, off by default)'],
    encryptionAtRest:
      'AES-256 with DoubleLock; QuantumLock can protect the private key for a secret with ML-KEM-1024 (opt-in) instead of RSA-2048',
    encryptionInTransit: 'TLS 1.2/1.3',
    envelopeEncryption: true,
    dynamicSecrets: true,
    kubernetesIntegration: 'External Secrets Operator',
    fipsMode: false,
    fipsNote: 'No validation listed',
    roadmapNote:
      'Checked 24 December 2026: QuantumLock uses RSA-2048 by default, or ML-KEM-1024 when Quantum Safe Encryption is turned on. It first shipped in March 2024. Older documentation and the user interface call the algorithm Kyber-1024.',
  },
]

// ── Catalog-derived headline status ───────────────────────────────────────────
// A provider's overall PQC status is the SINGLE SOURCE OF TRUTH in the central
// product catalog. Map catalog availability → this module's display vocabulary.
const AVAIL_TO_PQC: Record<CatalogAvailability, SecretsProviderPqcStatus> = {
  available: 'ga',
  partial: 'partial',
  roadmap: 'planned',
  // Pre-shared-key-only is not PQC support: treated like a roadmap item.
  psk: 'planned',
  none: 'none',
  unverified: 'undocumented',
}

/** Headline PQC status for a secrets provider, derived live from the central catalog. */
export function getProviderPqcStatus(p: CloudSecretsProvider): SecretsProviderPqcStatus {
  const status = getCatalogStatus(p.catalogName)
  return status ? AVAIL_TO_PQC[status.availability] : 'undocumented'
}

export const GITLAB_VAULT_SAMPLE_SETUP = `#!/bin/sh
set -eu
# Vault 1.21.0 JWT/KV-v2 API sample; use the fictional fixture administrator token.
# Configure a test issuer at the shown placeholder URL; never substitute a production token.
# The fixture has a declared KV-v2 mount at secret/ (the pinned dev server supplies it).
vault kv put secret/db password=fictional-example-password
vault auth enable jwt
vault write auth/jwt/config \\
  oidc_discovery_url="https://gitlab.example.com" \\
  bound_issuer="https://gitlab.example.com"
vault policy write gitlab-ci-db - <<'HCL'
path "secret/data/db" {
  capabilities = ["read"]
}
HCL
vault write auth/jwt/role/gitlab-ci - <<'JSON'
{
  "role_type": "jwt",
  "policies": [
    "gitlab-ci-db"
  ],
  "user_claim": "sub",
  "bound_audiences": [
    "https://vault.example.com"
  ],
  "bound_claims": {
    "project_id": "42"
  },
  "token_ttl": "30m",
  "token_explicit_max_ttl": 1800
}
JSON`

export const PIPELINE_INTEGRATION_PATTERNS: PipelineIntegrationPattern[] = [
  {
    id: 'kubernetes-vault-agent',
    tool: 'Kubernetes',
    pattern: 'Vault Agent Sidecar Injector',
    secretInjection:
      'Vault Agent runs as a sidecar container, authenticates via Kubernetes Service Account JWT, and writes secrets to a shared in-memory tmpfs volume at /vault/secrets/',
    pqcReady: false,
    recommendation:
      'Enable Kubernetes encryption-at-rest for etcd using a KMS v2 provider, and check which key types its plugin supports (a post-quantum key type only if the plugin documents it). External Secrets Operator is GitOps-friendly, but it creates Kubernetes Secrets that are stored in etcd; the Vault Agent sidecar instead renders secrets to a shared memory volume that lives with the pod.',
    codeSnippet: `# vault-agent-config.hcl
auto_auth {
  method "kubernetes" {
    mount_path = "auth/kubernetes"
    config = {
      role = "my-app-role"
    }
  }
}

template {
  destination = "/vault/secrets/db-credentials"
  contents = <<EOT
{{- with secret "database/creds/my-role" -}}
DB_USERNAME={{ .Data.username }}
DB_PASSWORD={{ .Data.password }}
{{- end }}
EOT
}

# Pod annotation for auto-injection
# vault.hashicorp.com/agent-inject: "true"
# vault.hashicorp.com/role: "my-app-role"
# vault.hashicorp.com/agent-inject-secret-db-credentials: "database/creds/my-role"`,
  },
  {
    id: 'github-actions-oidc',
    tool: 'GitHub Actions',
    pattern: 'OIDC + Vault JWT Auth',
    secretInjection:
      'GitHub Actions requests a short-lived OIDC JWT from GitHub, presents it to Vault JWT auth method, receives a Vault token scoped to the repository/branch/environment. Secrets are fetched within the job and never stored in GitHub.',
    pqcReady: false,
    recommendation:
      "The OIDC JWT is signed with GitHub's RSA key — plan for ML-DSA-signed OIDC tokens when GitHub updates their JWKS. Use Vault namespaces to isolate production secrets from CI. Set max_lease_ttl=15m for job duration.",
    codeSnippet: `# .github/workflows/deploy.yml
jobs:
  deploy:
    permissions:
      id-token: write  # Required for OIDC
      contents: read
    steps:
      - name: Import Vault Secrets
        uses: hashicorp/vault-action@v4
        with:
          url: https://vault.example.com
          method: jwt
          role: github-ci-role
          jwtGithubAudience: vault.example.com
          secrets: |
            secret/data/prod/app API_KEY | APP_API_KEY ;
            database/creds/readonly username | DB_USER ;
            database/creds/readonly password | DB_PASS

# Matching Vault JWT role (auth method configured for GitHub's issuer):
# vault write auth/jwt/role/github-ci-role \\
#   role_type="jwt" \\
#   bound_subject="repo:OWNER@OWNER-ID/REPO@REPO-ID:ref:refs/heads/main" \\
#   bound_audiences="vault.example.com" \\
#   user_claim="sub" \\
#   token_policies="ci-deploy" \\
#   token_ttl=15m
# Repositories created before 15 July 2026 keep the older subject,
# repo:OWNER/REPO:ref:refs/heads/main, unless they opted in to the new one.`,
  },
  {
    id: 'gitlab-ci-tokens',
    tool: 'GitLab CI',
    pattern: 'GitLab CI ID Tokens + Vault JWT Auth',
    secretInjection:
      'GitLab CI/CD issues a short-lived ID token for the job’s configured audience. Vault JWT auth checks its signature, issuer, audience and project claim before issuing a scoped Vault token. This fictional project 42 sample reads a password from an explicitly declared KV-v2 mount.',
    pqcReady: false,
    recommendation:
      'GitLab ID tokens use RS256 (RSA). Evaluate signing-algorithm support in your identity provider and Vault before planning a PQC transition. Configure the issuer, audience and project binding for your environment, grant only the needed secret path, and cap the Vault token lifetime to the job’s needs; this sample caps it at 30 minutes.',
    codeSnippet: `# GitLab 17+ ID tokens; Vault CLI/server API 1.21.0.
# Fictional project 42; GitLab issues this job ID token for the configured Vault audience.
variables:
  VAULT_ADDR: "https://vault.example.com"
fetch-secrets:
  image: hashicorp/vault:1.21.0
  id_tokens:
    VAULT_ID_TOKEN:
      aud: https://vault.example.com
  script:
    - set -eu
    - VAULT_TOKEN="$(vault write -field=token auth/jwt/login role=gitlab-ci jwt="$VAULT_ID_TOKEN")"
    - export VAULT_TOKEN
    - DB_PASSWORD="$(vault kv get -field=password secret/db)"
    - export DB_PASSWORD
    - test -n "$DB_PASSWORD"
# Consume DB_PASSWORD within this job; no secret-bearing dotenv artifact is published.`,
  },
  {
    id: 'terraform-vault-provider',
    tool: 'Terraform',
    pattern: 'Vault Provider + Dynamic Credentials',
    secretInjection:
      'Terraform uses the Vault provider to read secrets at plan/apply time. HCP Terraform integrates with Vault via Vault-backed dynamic credentials, generating short-lived cloud provider credentials (AWS STS, GCP tokens, Azure SPs) for each Terraform run.',
    pqcReady: false,
    recommendation:
      'Never store Vault tokens in Terraform state. Use Vault dynamic credentials for cloud provider auth — eliminates static cloud API keys in CI. Secrets read through data sources are saved in state and plan files: encrypt state with the backend’s AES-256 encryption, restrict access to it, and use TLS with hybrid key exchange where the backend offers it.',
    codeSnippet: `# main.tf — Vault provider with dynamic credentials
terraform {
  required_providers {
    vault = { source = "hashicorp/vault", version = "~> 5.0" }
  }
}

provider "vault" {
  address = var.vault_addr
  # Add an auth_login block here (AWS IAM or Kubernetes); without one the provider needs a token
}

# Read static secret
data "vault_kv_secret_v2" "app_config" {
  mount = "secret"
  name  = "prod/app-config"
}

# Generate dynamic AWS credentials
data "vault_aws_access_credentials" "deploy" {
  backend = "aws"
  role    = "deploy-role"
  type    = "sts"  # Short-lived STS token (15min-1h)
}

provider "aws" {
  access_key = data.vault_aws_access_credentials.deploy.access_key
  secret_key = data.vault_aws_access_credentials.deploy.secret_key
  token      = data.vault_aws_access_credentials.deploy.security_token
}

# Secrets read through data sources are saved in the state file
# and in plan files. Protect both.`,
  },
]

export const HNDL_RISK_LABELS: Record<PQCRiskLevel, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export const PQC_STATUS_LABELS: Record<SecretsProviderPqcStatus, string> = {
  ga: 'GA',
  partial: 'Partial',
  planned: 'Planned',
  none: 'None documented',
  undocumented: 'Not documented',
}
