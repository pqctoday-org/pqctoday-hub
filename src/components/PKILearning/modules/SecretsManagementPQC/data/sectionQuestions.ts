// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'automated-rotation',
    id: 'teams-test-microservices-against-ml-dsa-tokens',
    question:
      'How can teams test microservices against ML-DSA tokens and hybrid PQC vault endpoints in staging?',
    answer: [
      'Staging tests enable ML-DSA (a post-quantum digital signature algorithm) in a non-production vault to verify that gateways and microservices accept larger signatures.',
      'HashiCorp documents that Vault Enterprise 2.2.0 can rotate a Transit signing key to ml-dsa, allowing staging tests with the existing key name.',
      'Teams confirm hybrid TLS (Transport Layer Security, the encrypted network protocol) negotiation by checking handshake logs or packet captures for X25519MLKEM768.',
      'IETF RFC 9958 notes that larger post-quantum messages can increase handshake latency, and Go 1.24 documents GODEBUG tlsmlkem=0 as a fallback for buggy servers.',
    ],
  },
  {
    section: 'automated-rotation',
    id: 'secret-rotation-lambda-time-out-after-enabling',
    question:
      'Why can a secret rotation Lambda time out after enabling PQC signing and larger certificate chains?',
    answer: [
      'Secret rotation Lambda functions can time out because post-quantum signatures and certificate chains add payload size, handshake latency, and processing work beyond tight limits.',
      'IETF RFC 9958 explains that post-quantum cryptography uses larger keys and signatures than traditional algorithms, and larger messages can increase handshake latency and fragmentation.',
      'AWS documents that Lambda functions default to a three-second timeout and can time out when constrained by memory, CPU, or unexpectedly large payloads.',
      'AWS also notes that unhandled downstream API errors or slow endpoints can appear as Lambda timeouts, and recommends adding memory and setting appropriate timeouts.',
    ],
  },
  {
    section: 'automated-rotation',
    id: 'vault-transit-let-applications-switch-ml-dsa',
    question:
      'How does Vault Transit let applications switch to ML-DSA or SLH-DSA without rewriting code?',
    answer: [
      'HashiCorp Vault Enterprise lets applications switch to ML-DSA or SLH-DSA (stateless post-quantum signature algorithms) by rotating a named Transit key to a new algorithm version.',
      'HashiCorp documents that Vault Enterprise 2.2.0 added the POST /transit/keys/:name/algorithm endpoint so one named key can hold multiple algorithm versions with matching digital-signature usage.',
      'After rotation, applications keep calling the same /transit/sign/:name and /transit/verify/:name endpoints without changing downstream key configuration, while new requests use the new algorithm.',
      'Because IETF RFC 9958 notes that post-quantum signatures are much larger than classical ones, callers and verifiers still need to accept larger signature payloads.',
    ],
  },
  {
    section: 'automated-rotation',
    id: 'teams-rotate-root-kek-re-wrap-existing',
    question:
      'How can teams rotate a root KEK and re-wrap existing secrets without taking production apps offline?',
    answer: [
      'Zero-downtime rotation of a root key encryption key (KEK, the wrapping key) adds a new key version while keeping older versions active for decryption.',
      'HashiCorp and AWS document that new writes immediately use the newest key version while existing ciphertexts continue decrypting transparently with their original key version.',
      'A background job then calls Vault transit/rewrap or AWS KMS ReEncrypt to re-encrypt wrapped keys under the newest version without revealing plaintext.',
      'Once all ciphertexts reference the new version, operators raise min_decryption_version in Vault or disable and schedule destruction of the old key version in cloud KMS.',
    ],
  },
  {
    section: 'hndl-risk',
    id: 'realistic-worst-case-breach-recorded-vault-traffic',
    question:
      'What is the realistic worst-case breach if recorded Vault traffic is decrypted ten years later?',
    answer: [
      'Decrypting recorded Vault traffic ten years later exposes every plaintext secret and payload returned over that TLS (encrypted network) session, even if short-lived leases already expired.',
      'Google Cloud notes that breaking classical TLS key exchange reveals the session symmetric keys and exposes the application-layer traffic in plaintext years later.',
      'The realistic worst case is exposure of permanent or unrotated secrets, such as root credentials or master encryption keys that can still unlock archived data.',
      'IETF RFC 9958 explains that harvested data stays vulnerable for its entire sensitivity lifetime, and the UK NCSC notes such storage targets very high-value information.',
    ],
  },
  {
    section: 'hndl-risk',
    id: 'hybrid-post-quantum-tls-like-x25519mlkem768-protect',
    question:
      'How does hybrid post-quantum TLS like X25519MLKEM768 protect an AWS Secrets Manager API call?',
    answer: [
      'X25519MLKEM768 protects an AWS Secrets Manager API call by combining classical X25519 key exchange with post-quantum ML-KEM-768 (a key encapsulation mechanism) during the TLS 1.3 handshake.',
      'IETF RFC 10024 specifies that client and server concatenate the 32-byte ML-KEM shared secret and the 32-byte X25519 shared secret into one 64-byte shared secret.',
      'IETF RFC 9958 explains that this hybrid shared secret feeds the TLS 1.3 key schedule so session confidentiality holds as long as at least one algorithm remains secure.',
      'AWS states that Secrets Manager endpoints support hybrid post-quantum TLS 1.3 to protect retrieved secrets against both current classical attacks and future quantum computer threats.',
    ],
  },
  {
    section: 'hndl-risk',
    id: 'developers-just-double-api-key-password-lengths',
    question: 'Can developers just double API key and password lengths to make them quantum-proof?',
    answer: [
      'No, doubling API key or password lengths does not make them quantum-proof because it does nothing to protect the public-key cryptography carrying or wrapping those secrets.',
      "IETF RFC 9958 explains that Grover's algorithm gives only a theoretical quadratic speedup, which led to the common misconception that symmetric key lengths must be doubled.",
      "By contrast, IETF RFC 9958 states that Shor's algorithm breaks classical public-key schemes like RSA, Diffie-Hellman, and elliptic curves, and larger key pairs cannot stop it.",
      'Therefore, secrets sent over classical TLS or wrapped with classical public keys still require replacing vulnerable public-key algorithms with post-quantum cryptography.',
    ],
  },
  {
    section: 'hndl-risk',
    id: 'post-quantum-secrets-management-urgency-real-engineering',
    question:
      'Is post-quantum secrets management urgency real engineering risk now or mostly vendor hype ahead of 2030?',
    answer: [
      'Starting post-quantum secrets management work now is genuine long-term engineering risk management rather than hype, even though no code-breaking quantum computer exists today.',
      "The UK National Cyber Security Centre notes that today's quantum computers cannot break public-key cryptography, yet migrating to post-quantum cryptography is a multi-year mass technology change.",
      'To manage multi-year lead times, the UK NCSC sets milestones for completing discovery by 2028, executing highest-priority migrations by 2031, and finishing full migration by 2035.',
      'IETF RFC 9958 adds that every day without quantum-safe key exchange leaves sensitive encrypted traffic exposed to harvest-now-decrypt-later collection for future decryption.',
    ],
  },
  {
    section: 'hndl-risk',
    id: 'stored-secrets-such-as-root-ca-keys',
    question:
      'Which stored secrets, such as root CA keys, JWT signing keys, or master KEKs, face quantum decryption?',
    answer: [
      'Only secrets protected by classical public-key encryption or classical TLS key exchange face quantum decryption, not symmetric master KEKs (key encryption keys) or signing keys themselves.',
      'The UK National Cyber Security Centre states that symmetric algorithms such as AES are not significantly impacted by quantum computers when used with suitable key sizes.',
      'Google Cloud and the UK NCSC explain that digital signature keys, such as root certificate authority or JWT signing keys, face future forgery rather than retroactive decryption.',
      'By contrast, classical public-key key agreement or asymmetric key wrapping exposes recorded sessions or asymmetrically wrapped keys to later quantum decryption.',
    ],
  },
  {
    section: 'kubernetes-cicd',
    id: 'teams-update-kubernetes-secrets-store-csi-drivers',
    question:
      'How should teams update Kubernetes Secrets Store CSI drivers and sidecar agents to negotiate hybrid PQC TLS?',
    answer: [
      'Negotiating hybrid post-quantum TLS in Kubernetes requires updating the Secrets Store CSI Driver, provider plugins, and Vault Agent sidecar images to Go 1.24+ or OpenSSL 3.5+ builds.',
      'Go 1.24 enabled the hybrid post-quantum X25519MLKEM768 key exchange by default in crypto/tls, and OpenSSL 3.5 likewise enabled X25519MLKEM768 key shares by default.',
      'AWS states that upgrading the AWS Secrets Store CSI Driver provider to version 2.0.0 or later enables and prefers hybrid post-quantum key exchange by default on EKS.',
      'The backing secret store endpoint also needs ML-KEM enabled, and handshake logs such as AWS CloudTrail tlsDetails.keyExchange confirm X25519MLKEM768 when no proxy terminates TLS.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'aws-secrets-manager-clients-lambda-extensions-sdk',
    question:
      'Which AWS Secrets Manager clients, Lambda extensions, and SDK versions support hybrid ML-KEM TLS by default?',
    answer: [
      'AWS states that the Workload Credentials Provider (v2.0.0+), AWS Parameters and Secrets Lambda Extension (v19+), and Secrets Manager CSI Driver (v2.0.0+) prefer hybrid ML-KEM TLS by default.',
      'AWS documents out-of-the-box default support in AWS SDK for Go (Go 1.24+), Node.js (v22.20+ and v24.9.0+), Rust (after August 29, 2025), and Kotlin (v1.5.78+ on Linux).',
      'AWS also states that AWS CLI v2.34.54+ on Linux bundles OpenSSL 3.5.6 for default support, while Python Boto3, PHP, Ruby, and .NET rely on OpenSSL 3.5+.',
      'For AWS SDK for Java v2, AWS documents opting in to the AWS Common Runtime HTTP client (defaulting to PQ TLS in v2.35.11+), or running on JDK 27.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'cryptographic-inventory-cbom-evidence-auditors-expect-pqc',
    question:
      'What cryptographic inventory or CBOM evidence do auditors expect for PQC-ready cloud secret stores?',
    answer: [
      'Auditors may ask for a cryptographic inventory, for example a Cryptography Bill of Materials (CBOM), listing algorithms, keys, certificates and software components, plus provider readiness roadmaps.',
      'OWASP CycloneDX states that a CBOM catalogs cryptographic assets and their relationships to software components so organizations can assess resilience against quantum threats and streamline compliance.',
      'CISA, NSA, and NIST recommend preparing a cryptographic inventory and Quantum-Readiness Roadmap to identify vulnerable systems and plan post-quantum migration.',
      'To prove hybrid TLS in transit for cloud secret stores, AWS documents CloudTrail tlsDetails.keyExchange logs showing values such as X25519MLKEM768 for API calls.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'vendors-call-cloud-secret-store-quantum-safe',
    question:
      'When vendors call a cloud secret store quantum-safe, what part of the system actually changed?',
    answer: [
      'Cloud providers mainly upgraded the TLS (Transport Layer Security) key exchange on API endpoints to hybrid ML-KEM to protect secrets in transit from harvest-now-decrypt-later attacks.',
      'AWS states that Secrets Manager added hybrid post-quantum TLS 1.3 on service endpoints, while secrets at rest remain encrypted with symmetric AES-256 data keys managed by KMS.',
      'Both AWS and the UK National Cyber Security Centre note that symmetric encryption like AES-256 is already considered quantum-resistant, so at-rest secret storage did not change.',
      'Post-quantum algorithms such as ML-DSA or ML-KEM added inside cloud KMS services serve signing or key-encapsulation workloads rather than replacing symmetric secret-store encryption.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 're-encrypting-millions-stored-secrets-new-post',
    question:
      'Does re-encrypting millions of stored secrets with a new post-quantum KEK trigger a huge spike in cloud KMS API charges?',
    answer: [
      'Re-encrypting millions of secrets all at once increases cloud key management service (KMS) API charges and can trigger request throttling.',
      'Google Cloud states that rotating a key is free, but re-encrypting data under the new version bills per 10,000 cryptographic operations at $0.03.',
      'Amazon Web Services excludes asymmetric key requests from its 20,000-request monthly free tier, and its example bills symmetric requests at $0.03 per 10,000.',
      'Amazon Web Services also throttles traffic that exceeds per-second request quotas, which default to 1,000 requests per second for ML-KEM keys.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'happens-older-client-sdk-legacy-appliance-connects',
    question:
      'What happens if an older client SDK or legacy appliance connects to an endpoint requiring post-quantum TLS?',
    answer: [
      'The connection fails during the Transport Layer Security (TLS) handshake when the server requires post-quantum key exchange and the older client supports none.',
      'Under TLS 1.3 (IETF RFC 8446, now replaced by RFC 9846), a server without a key exchange group in common must abort the handshake with an alert.',
      'OpenBao documents that operators can enforce post-quantum key exchange server-side with tls_key_exchange_preferences, whereas default Go servers only prefer post-quantum when both sides support it.',
      'Cloudflare notes that hybrid setups offering both classical and post-quantum groups fall back to traditional key agreement when a peer lacks post-quantum support.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'much-extra-latency-hybrid-ml-kem-tls',
    question:
      'How much extra latency does hybrid ML-KEM TLS add to high-frequency secret fetches in serverless functions or microservices?',
    answer: [
      'Hybrid ML-KEM TLS adds negligible latency when connections are reused, though every new handshake adds sub-millisecond compute time and extra bytes.',
      'Amazon Web Services reports that hybrid ML-KEM transfers roughly 1,600 additional bytes and takes 80 to 150 microseconds more compute time per handshake.',
      'In AWS KMS GenerateDataKey benchmarks, Amazon Web Services measured a 2.3 percent throughput drop without connection reuse and only 0.05 percent with reuse.',
      'For serverless functions, Amazon Web Services advises initializing SDK clients outside the handler and using keep-alive directives so warm execution environments reuse persistent connections.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'ml-kem-768-ml-kem-1024-compare',
    question: 'How do ML-KEM-768 and ML-KEM-1024 compare in CPU overhead on a busy secrets proxy?',
    answer: [
      'ML-KEM-1024 needs roughly half again as much CPU time per operation as ML-KEM-768, yet both still run faster on CPUs than classical X25519.',
      "Cloudflare's benchmarks show ML-KEM-768 at about 29,000 client and 45,000 server operations per second, versus 20,000 client and 30,000 server operations for ML-KEM-1024.",
      'Cloudflare notes that even ML-KEM-1024 is typically significantly faster than X25519 at 19,000 operations per second, while exact speeds vary by hardware platform.',
      'NIST FIPS 203 recommends ML-KEM-768 as the default parameter set for its security margin and performance balance, reserving ML-KEM-1024 when higher security is required.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'api-gateway-reverse-proxy-start-dropping-requests',
    question:
      'Why did an API gateway and reverse proxy start dropping requests after enabling hybrid ML-KEM on Vault TLS?',
    answer: [
      'Hybrid ML-KEM enlarges the ClientHello (the opening TLS handshake message) past one network packet, causing buggy proxies, load balancers, or firewalls to drop connections.',
      'Cloudflare explains that some middleboxes assume a ClientHello fits in one packet, allocate a small 1,000-byte buffer, or read only a single TCP packet.',
      'Cloudflare also notes that some servers and proxies fail because they do not handle HelloRetryRequest (a TLS 1.3 handshake retry message) properly.',
      'Cloudflare states that debugging starts by identifying every load balancer, router, and software hop along the path, then fixing or upgrading the broken component.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'under-cnsa-2-0-us-defense-contracts',
    question:
      'Under CNSA 2.0 for US defense contracts, must secret stores enforce AES-256, ML-KEM-1024, and ML-DSA-87?',
    answer: [
      "Yes for U.S. National Security Systems (NSS), where NSA's Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) specifies AES-256, ML-KEM-1024, and ML-DSA-87.",
      "NSA's CNSA 2.0 TLS 1.3 profile states that compliant systems must use AES-256-GCM for encryption, ML-KEM-1024 for key establishment, and ML-DSA-87 for digital signatures.",
      'Because AES-256 is already part of CNSA 2.0, secret stores using AES-256 for symmetric encryption already satisfy the symmetric algorithm requirement.',
      "NSA's profile notes that CNSA 2.0 protects U.S. national security information and will not be appropriate for all use cases, so other data owners should assess risk.",
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'pci-dss-hipaa-eu-dora-require-post',
    question:
      'Do PCI DSS, HIPAA, or EU DORA require post-quantum upgrades for API key storage and secret rotation yet?',
    answer: [
      'No, neither PCI DSS, HIPAA, nor EU DORA mandates immediate post-quantum algorithm upgrades for API key storage or secret rotation today.',
      'In December 2026, the PCI Security Standards Council stated it is not changing acceptable cryptographic minimums, while Requirement 12.3.3 requires an inventory, trend monitoring, and a response plan.',
      'NIST SP 800-66 Revision 2 explains that the HIPAA Security Rule is technology-neutral and built on risk analysis rather than mandated algorithm lists.',
      "The European Supervisory Authorities' DORA technical standards require documented encryption and key-lifecycle policies with flexible mitigation and monitoring for cryptographic threats, including quantum advancements.",
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'moving-secret-wrapping-signing-keys-pqc-capable',
    question:
      'Will moving secret wrapping and signing keys to PQC-capable HSMs or cloud Managed HSM tiers significantly raise monthly bills?',
    answer: [
      'Yes, moving from standard multi-tenant cloud KMS tiers to dedicated Hardware Security Modules (HSMs) or Managed HSM pools adds substantial fixed hourly or monthly charges.',
      'Google Cloud bills software Cloud KMS key versions at $0.06 per month, whereas one Single-tenant Cloud HSM instance costs $3,500 per month regardless of usage.',
      'Amazon Web Services charges $1 per month per AWS KMS key, while AWS CloudHSM adds an hourly fee for every HSM launched until termination.',
      'Microsoft Azure Key Vault bills standard vault secrets per 10,000 transactions, whereas Managed HSM pools add an hourly usage fee per pool.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'wrapping-data-encryption-keys-secret-store-symmetric',
    question:
      'When wrapping Data Encryption Keys in a secret store, is symmetric AES-256 Key Wrap better than asymmetric ML-KEM wrapping?',
    answer: [
      'Symmetric AES-256 wrapping is usually better when services can call the KMS directly, whereas asymmetric ML-KEM wrapping fits external writers holding only a public key.',
      'NIST IR 8547 states that 128-bit or stronger symmetric standards resist quantum attacks and do not need replacement during post-quantum migration.',
      'Amazon Web Services notes that integrated cloud services use symmetric KMS keys, while asymmetric ML-KEM lets external clients download a public key to encapsulate secrets offline.',
      'ML-KEM also adds larger ciphertext (encrypted key payload) overhead, at 1,088 bytes for ML-KEM-768 and 1,568 bytes for ML-KEM-1024 under NIST FIPS 203.',
    ],
  },
  {
    section: 'provider-roadmaps',
    id: 'rfp-questions-tell-whether-secrets-management-vendor',
    question:
      'What RFP questions tell whether a secrets management vendor has real NIST-standard PQC?',
    answer: [
      'A secrets management request for proposal can ask which boundaries use NIST post-quantum algorithms versus symmetric encryption, and what is shipping versus planned.',
      'CISA, NSA, and NIST advise asking vendors for migration roadmaps charting timelines for testing post-quantum algorithms and integrating them into on-premises and cloud products.',
      'Buyers can verify whether Transport Layer Security (TLS), the network encryption protocol, supports hybrid key exchange like X25519MLKEM768 alongside symmetric at-rest encryption.',
      'AWS documents that AWS KMS cannot import key material into ML-DSA or ML-KEM keys, so buyers can also ask which post-quantum key types a product can import.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'key-wrapping-secret-vault-quantum-computing-threaten',
    question: 'What is key wrapping in a secret vault, and why does quantum computing threaten it?',
    answer: [
      'Key wrapping encrypts one cryptographic key under another key for safe storage or transport, and quantum computing threatens asymmetric public-key wrapping methods.',
      "When a vault uses RSA or elliptic-curve public keys to wrap a data key, Shor's algorithm, a quantum factoring and discrete-logarithm method, can break them.",
      'With a future quantum computer, an attacker who recorded wrapped keys could recover the private key and decrypt the protected data later.',
      "Symmetric key wrapping with 256-bit AES faces only Grover's quantum search speedup, which IETF notes is far less severe than Shor's algorithm.",
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'crypto-agility-mean-secrets-management-platform-business',
    question: 'What does crypto-agility mean for a secrets management platform in business terms?',
    answer: [
      'In business terms, crypto-agility means a secrets platform can swap encryption, signing, and wrapping algorithms through policy and configuration without interrupting running applications.',
      'NIST defines crypto agility as the capability to replace and adapt cryptographic algorithms across protocols, software, hardware, and infrastructures without interrupting a running system.',
      'In practice, NIST states that agile organizations can turn off weak algorithms quickly and adopt new ones without making major infrastructure changes.',
      'NIST notes that designing systems up front for larger key sizes is generally more cost-effective than replacing rigid hardware or software later.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'internal-secret-stores-run-hybrid-classical-plus',
    question:
      'Should internal secret stores run hybrid classical-plus-PQC now or wait for pure PQC?',
    answer: [
      'Internal secret stores can run hybrid key exchange now for network traffic while planning a later move to pure post-quantum algorithms once standards mature.',
      'A hybrid scheme pairs a classical algorithm with a post-quantum algorithm, protecting connections against harvest-now-decrypt-later collection while preserving interoperability.',
      'The UK National Cyber Security Centre notes that hybrid schemes cost more and add maintenance complexity, yet help with phased rollouts and implementation security.',
      'NIST expects hybrids to be temporary measures, and the UK National Cyber Security Centre recommends using them as an interim step toward pure post-quantum algorithms.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'envelope-encryption-work-replacing-rsa-oaep-aes',
    question:
      'How does envelope encryption work when replacing RSA-OAEP with AES-KW or ML-KEM in a cloud KMS?',
    answer: [
      'In envelope encryption, replacing RSA-OAEP with symmetric AES Key Wrap (AES-KW) wraps the data key directly, whereas ML-KEM adds an encapsulation step to derive a wrapping key.',
      'NIST SP 800-38F specifies AES-KW as a symmetric authenticated-encryption mode that protects the confidentiality and integrity of cryptographic keys under one shared key.',
      'AWS documents that Encapsulate uses an ML-KEM public key, a post-quantum key encapsulation mechanism, to generate a 32-byte shared secret and ciphertext.',
      'IETF RFC 9629 explains that a key derivation function turns that shared secret into a key-encryption key to wrap the data key, and recipients later decapsulate the ciphertext.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'oversized-ml-dsa-signatures-wrapped-keys-break',
    question:
      'Can oversized ML-DSA signatures or wrapped keys break JWT headers, HTTP limits, or database columns?',
    answer: [
      'Yes, kilobyte-sized ML-DSA signatures and ML-KEM ciphertexts can push encoded JSON Web Tokens (JWTs) past default HTTP header limits and overflow fixed-size database columns.',
      'NIST FIPS 204 defines ML-DSA signatures from 2,420 to 4,627 bytes, while NIST FIPS 203 defines ML-KEM ciphertexts from 768 to 1,568 bytes.',
      'IETF RFC 4648 base64url encoding turns every three bytes into four characters, so oversized token headers can trigger NGINX 400 errors above 8 kilobytes or HTTP 431 rejections.',
      'NIST IR 8547 states that applications and services must be modified to handle larger post-quantum key and signature sizes, preventing truncation or schema failures.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'post-quantum-secrets-management-mean-secret-just',
    question:
      'What does post-quantum secrets management mean when a secret is just a password or API key?',
    answer: [
      'Post-quantum secrets management does not migrate a password or API key string itself; it upgrades the asymmetric cryptography wrapping, transmitting, and authenticating that secret.',
      'Cloud secret stores already encrypt secret values with symmetric AES-256 data keys, which NIST states remain far less vulnerable to quantum attacks than public-key schemes.',
      'Migration instead targets quantum-vulnerable public-key layers such as Transport Layer Security (TLS) API connections, asymmetric key wrapping, and digital signatures verifying workloads.',
      'HashiCorp documents dynamic credentials generated on demand and AWS documents periodic secret rotation, both of which shorten secret lifetimes to cut exposure.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'difference-secrets-value-envelope-key-transport-channel',
    question:
      "What is the difference between a secret's value, its envelope key, and the transport channel in a PQC migration?",
    answer: [
      "A secret's value is plain application data like a password, its envelope key encrypts that data at rest, and the transport channel encrypts API traffic.",
      'The secret value has no cryptographic algorithm to migrate, so teams limit its exposure with periodic rotation or dynamically generated credentials.',
      'Google Cloud documents that envelope encryption protects data with a local data encryption key wrapped under a master key, which resists quantum attacks when symmetric AES-256.',
      'AWS documents that classical TLS transport channels use quantum-vulnerable key exchange, so teams migrate transport connections using hybrid post-quantum TLS.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'teams-avoid-vault-auto-unseal-lockouts-during',
    question: 'How can teams avoid Vault auto-unseal lockouts during a cloud KMS or HSM upgrade?',
    answer: [
      'HashiCorp documents preventing auto-unseal lockouts by keeping existing seals available during migrations, taking cluster backups beforehand, and configuring extra seals for failover.',
      'HashiCorp warns that recovery keys cannot decrypt the Vault root key, so losing access to the cloud KMS key or HSM prevents unsealing the cluster.',
      'HashiCorp advises creating a backup before starting seal migration and states that the service backing auto-unseal must remain available throughout the migration.',
      'HashiCorp documents storing cluster snapshots outside the cluster for disaster recovery and using Seal High Availability in Vault 1.16 or higher to configure extra failover seals.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'future-quantum-computers-crack-stolen-backups-secret',
    question:
      'Can future quantum computers crack stolen backups of a secret vault sealed with classical crypto?',
    answer: [
      "Usually no for the vault data itself, because stolen backups become quantum-vulnerable only if the vault's unseal or root key was wrapped using classical public-key cryptography.",
      "HashiCorp documents that Vault's security barrier encrypts all stored data with 256-bit AES in Galois Counter Mode (GCM), a symmetric cipher.",
      "IETF RFC 9958 explains that Shor's algorithm does not break symmetric AES ciphers, and NIST states that approved 128-bit or stronger symmetric ciphers resist known quantum attacks.",
      'However, if an auto-unseal key or backup key was wrapped under classical RSA or elliptic-curve cryptography, NIST warns attackers could harvest it today and decrypt it later.',
    ],
  },
  {
    section: 'secrets-vs-keys',
    id: 'hashicorp-vaults-barrier-encryption-shamir-unseal-hold',
    question:
      "How do HashiCorp Vault's barrier encryption and Shamir unseal hold up against Shor's and Grover's algorithms?",
    answer: [
      "Both HashiCorp Vault's AES-256-GCM barrier encryption and its Shamir's Secret Sharing unseal mechanism hold up well against Shor's and Grover's quantum algorithms.",
      "HashiCorp documents that Vault's security barrier encrypts all stored data with 256-bit AES in Galois Counter Mode (GCM), a symmetric block cipher.",
      "IETF RFC 9958 explains that Shor's algorithm targets public-key math rather than AES, while Grover's quantum search offers only a theoretical quadratic speedup that leaves AES-256 secure.",
      "NIST IR 8214 explains that Shamir's scheme is information-theoretically secure, meaning incomplete sets of shares reveal zero information regardless of quantum power, unlike asymmetric auto-unseal.",
    ],
  },
]
