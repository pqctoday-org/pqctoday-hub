// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'envelope',
    id: 'aws-kms-encapsulate-decapsulate-replace-encrypt-decrypt',
    question:
      'How do AWS KMS Encapsulate and Decapsulate replace Encrypt and Decrypt in envelope encryption?',
    answer: [
      'AWS KMS Encapsulate and Decapsulate replace single-step Encrypt and Decrypt calls in envelope encryption, where one key protects a data key, with a multi-step client workflow.',
      'AWS states that Encapsulate uses an ML-KEM post-quantum public key to return a random 32-byte shared secret and its encapsulated ciphertext, rather than encrypting plaintext directly.',
      'AWS documents that callers use that shared secret directly or run a key derivation function to derive symmetric keys for encrypting data outside KMS.',
      'AWS states that the recipient calls Decapsulate with the encapsulated ciphertext to recover the same 32-byte shared secret, whereas Encrypt directly encrypts plaintext up to 4,096 B.',
    ],
  },
  {
    section: 'cloud-responsibility',
    id: 'difference-byok-hyok-external-key-manager-planning',
    question:
      'What is the difference between BYOK, HYOK, and an external key manager when planning for quantum-safe keys?',
    answer: [
      'Bring your own key (BYOK) imports externally generated key material into a cloud KMS, whereas hold your own key (HYOK) keeps key material outside the cloud.',
      'Application-level HYOK, such as Microsoft Purview Double Key Encryption, protects data with one key in your own service and a second key stored in Azure.',
      'Cloud-integrated external key managers, including AWS KMS external key stores and Google Cloud EKM, keep keys in an external system while cloud KMS delegates cryptographic operations.',
      'For quantum-safe planning, AWS restricts external key stores to 256-bit AES symmetric keys, while Google Cloud EKM limits keys to symmetric encryption and asymmetric signing.',
    ],
  },
  {
    section: 'cloud-responsibility',
    id: 'quantum-ready-cloud-kms-automatically-make-every',
    question:
      'Does a quantum-ready cloud KMS automatically make every customer database in that cloud safe?',
    answer: [
      'No, a quantum-ready cloud KMS does not automatically protect every customer database across existing storage, backups, network connections, and application encryption.',
      'AWS documents that Amazon RDS encrypts database storage, logs, backups, and snapshots at rest with AES-256, and existing unencrypted instances cannot be modified to enable encryption.',
      'AWS states that post-quantum KMS keys protect data and signatures, while client-to-database SSL or TLS connections are configured separately for each database engine.',
      'Under the AWS Shared Responsibility Model, customers remain responsible for managing their own data, including encryption options and access permissions.',
    ],
  },
  {
    section: 'cloud-responsibility',
    id: 'kms-api-calls-face-harvest-now-decrypt',
    question: 'Why do KMS API calls face harvest-now-decrypt-later risk even with AES-256?',
    answer: [
      'Even when a key management service wraps data keys with quantum-resistant 256-bit AES encryption, API responses still return plaintext keys over the network.',
      'AWS states that GenerateDataKey returns a plaintext copy of the data key, while Decrypt returns decrypted plaintext data to the caller.',
      'AWS states that without post-quantum Transport Layer Security (TLS, the network encryption protocol), attackers can record classical traffic today and decrypt it later with quantum computers.',
    ],
  },
  {
    section: 'cloud-responsibility',
    id: 'network-attacker-downgrade-hybrid-post-quantum-tls',
    question:
      'Can a network attacker downgrade hybrid post-quantum TLS calls to classical encryption?',
    answer: [
      'No, a network attacker cannot silently strip hybrid post-quantum key exchange during a Transport Layer Security (TLS) 1.3 handshake without detection.',
      'Under RFC 9846, the CertificateVerify and Finished handshake messages authenticate the handshake transcript and keys, and recipients must terminate the connection if verification fails.',
      'Under RFC 9846, TLS 1.3 servers negotiating TLS 1.2 or lower must also embed a downgrade sentinel in the ServerHello random value so clients detect version downgrades.',
      'Because the IETF hybrid design draft allows fallback if a client accepts classical groups, OpenSSL lets clients restrict supported groups with SSL_CTX_set1_groups_list to block classical connections.',
    ],
  },
  {
    section: 'cloud-responsibility',
    id: 'teams-use-cloud-native-kms-post-quantum',
    question: 'Should teams use cloud-native KMS post-quantum features or an external key manager?',
    answer: [
      'Cloud-native key management services provide built-in post-quantum algorithms with lower operational risk, while external key managers add latency, availability, and licensing costs.',
      'AWS states that AWS KMS supports native post-quantum keys, while external key stores support only symmetric keys and shift latency, availability, and licensing costs onto customers.',
      'Google Cloud states that external key managers introduce reliability, availability, and latency risks over the internet, and suggests Cloud KMS or Cloud HSM when tolerance is low.',
      "HashiCorp states that Vault's key management engine provides a consistent workflow across cloud KMS providers, while Vault Enterprise Transit supports migrating classical signing keys to post-quantum ML-DSA.",
    ],
  },
  {
    section: 'cloud-responsibility',
    id: 'must-developers-still-update-sdks-after-provider',
    question:
      'What must developers still update in SDKs after a provider enables post-quantum TLS?',
    answer: [
      'Developers still have to upgrade client software development kits (SDKs), language runtimes, or system TLS libraries so applications actually negotiate hybrid post-quantum connections.',
      'AWS states that Go 1.24 and Node.js 22.20 enable hybrid post-quantum TLS by default, while Java SDK v2 provides an opt-in AWS Common Runtime HTTP client.',
      'AWS states that Python on Linux requires OpenSSL 3.5 or newer with a post-quantum system policy, and larger handshakes need testing across network locations.',
      'Applications that use post-quantum KMS keys also derive symmetric keys from ML-KEM shared secrets and compute a 64-byte message representation externally when signing larger messages with ML-DSA.',
    ],
  },
  {
    section: 'cloud-responsibility',
    id: 'teams-verify-sdks-negotiate-hybrid-post-quantum',
    question: 'How can teams verify that SDKs negotiate hybrid post-quantum TLS with KMS?',
    answer: [
      "For AWS KMS, AWS states that teams can confirm hybrid post-quantum TLS by checking CloudTrail's tlsDetails keyExchange field for hybrid algorithms such as X25519MLKEM768.",
      'AWS states that teams can also create a CloudWatch metric filter and alarm to catch direct AWS KMS calls whose keyExchange value omits MLKEM.',
      'On the client side, AWS states that teams can verify their OpenSSL version is at least 3.5 and confirm X25519MLKEM768 appears in the TLS handshake.',
      'To inspect any KMS endpoint including Google Cloud KMS, OpenSSL provides the s_client diagnostic tool, a generic TLS client for testing remote servers.',
    ],
  },
  {
    section: 'kms-provider-landscape',
    id: 'fedramp-require-fips-140-3-validation-ml',
    question: 'Does FedRAMP require FIPS 140-3 validation for ML-KEM in a cloud KMS?',
    answer: [
      'Under FedRAMP Consolidated Rules for 2026, Class D cloud providers must use modules validated by the NIST Cryptographic Module Validation Program (CMVP) to protect federal data.',
      'Class C providers should use CMVP-validated modules or update streams, while Class A and Class B providers may use them.',
      'FedRAMP specifies that new algorithms added in an update stream, such as ML-KEM, a post-quantum key exchange method, do not fall within the prior module validation.',
      'For hybrids before validation completes, NIST allows combining a shared secret from an approved classical SP 800-56A or SP 800-56B scheme with another secret using SP 800-56C.',
    ],
  },
  {
    section: 'kms-provider-landscape',
    id: 'ml-kem-ml-dsa-keys-raise-monthly',
    question: 'Will ML-KEM or ML-DSA keys raise monthly AWS KMS or Google Cloud KMS bills?',
    answer: [
      'Adopting ML-KEM key exchange or ML-DSA signing keys can raise AWS KMS bills over symmetric keys, while Google Cloud KMS keeps its standard software key rates.',
      'AWS states that each KMS key costs $1 per month regardless of type, with separate asymmetric keys created for ML-DSA signing and ML-KEM key encapsulation.',
      'AWS excludes asymmetric key requests from its 20,000-request monthly free tier, showing $0.15 per 10,000 asymmetric signing requests versus $0.03 per 10,000 symmetric requests.',
      'Google Cloud states that software-protected asymmetric and symmetric keys have the same price, at $0.06 per active key version monthly and $0.03 per 10,000 operations.',
    ],
  },
  {
    section: 'kms-provider-landscape',
    id: 'post-quantum-algorithms-hit-hsm-throughput-limits',
    question:
      'Will post-quantum algorithms hit HSM throughput limits or cloud KMS rate quotas faster?',
    answer: [
      'At default settings, the AWS KMS quota is a lower ceiling than a Thales Luna 8 HSM: AWS allows 1,000 ML-DSA signing requests a second, while every Luna 8 model is rated at 1,100 or more for ML-DSA-65.',
      "AWS gives ML-KEM, RSA and elliptic-curve keys the same 1,000, and Google Cloud's default for software-backed keys averages 1,000 operations a second; you can ask either provider for more.",
      'Post-quantum signing does reduce what an HSM can do: Thales rates the Luna 100 at 1,100 ML-DSA-65 signatures a second against 9,700 for RSA-2048, and the Luna 190 at 18,000 against 145,000 (maximums per crypto module).',
      'These HSM figures are for Luna 8 only, not older models, and keys held in a cloud HSM have separate limits.',
    ],
  },
  {
    section: 'kms-provider-landscape',
    id: 'aws-kms-google-cloud-kms-azure-managed',
    question:
      'How do AWS KMS, Google Cloud KMS, and Azure Managed HSM compare on post-quantum support and multi-region replication?',
    answer: [
      'AWS documents that AWS KMS supports ML-DSA signing and ML-KEM key encapsulation, a post-quantum key-exchange method, with multi-Region key replication across all asymmetric key usages.',
      'Google Cloud documents ML-DSA, SLH-DSA, ML-KEM, and X-Wing hybrid keys at the software protection level only, which can be created in multi-region and global locations.',
      'Microsoft states that Azure Managed HSM supports only RSA, elliptic curve, and AES hardware keys, with multi-region replication limited to one additional Azure region.',
    ],
  },
  {
    section: 'kms-provider-landscape',
    id: 'hashicorp-vault-transit-post-quantum-envelope-encryption',
    question:
      'Can HashiCorp Vault Transit do post-quantum envelope encryption, or only ML-DSA and SLH-DSA signing?',
    answer: [
      'HashiCorp documents that Vault Transit has no ML-KEM key-encapsulation type and offers ML-DSA, SLH-DSA, and hybrid keys only for post-quantum digital signatures in Vault Enterprise.',
      'HashiCorp states that Transit envelope encryption, which wraps data encryption keys with a central key, applies to symmetric keys such as aes256-gcm96 or chacha20-poly1305.',
      'NIST states that approved symmetric algorithms with at least 128 bits of classical security meet post-quantum requirements, so AES-256 envelope encryption already resists quantum attacks.',
    ],
  },
  {
    section: 'rotation',
    id: 'kms-key-rotation-avoid-re-encrypting-terabytes',
    question: 'How does KMS key rotation avoid re-encrypting terabytes of existing blobs?',
    answer: [
      'Envelope encryption separates bulk data encryption from key wrapping, so rotating a wrapping key does not force re-encrypting stored files.',
      'Google Cloud explains that a data encryption key encrypts the data itself, while a central key encryption key wraps that smaller key.',
      'Google Cloud states that rotation creates a new active version without re-encrypting data or disabling previous versions, though asymmetric keys require manual rotation.',
      'Microsoft explains that only the data encryption keys are re-wrapped under the new key version, and old versions must stay enabled until re-wrapping finishes.',
    ],
  },
  {
    section: 'rotation',
    id: 'bsi-anssi-require-hybrid-key-wrapping-kms',
    question: 'Do BSI or ANSSI require hybrid key wrapping in KMS instead of pure ML-KEM?',
    answer: [
      "Germany's BSI and France's ANSSI strongly recommend hybrid post-quantum schemes for most use cases, rather than issuing a KMS-specific mandate for hybrid key wrapping.",
      'A hybrid scheme combines a deployed classical algorithm with a post-quantum algorithm so protection holds even if one component is broken.',
      "BSI's 2026 technical guideline considers ML-KEM, a post-quantum key encapsulation method, suitable for long-term confidentiality, yet currently recommends quantum-safe methods only in hybrid mode.",
      'BSI also defines key wrapping as symmetric encryption protecting keys during transport or storage, while its hybrid recommendation targets asymmetric key agreement.',
    ],
  },
  {
    section: 'rotation',
    id: 'many-years-data-confidentiality-make-post-quantum',
    question: 'How many years of data confidentiality make post-quantum key wrapping urgent?',
    answer: [
      'There is no fixed year threshold; urgency begins when confidentiality lifetime (X), migration time (Y), and algorithm trust time (T) exceed quantum-break time (Z).',
      'The European Telecommunications Standards Institute warns that whenever X plus Y plus T exceeds Z, data protected by public-key cryptography is at risk and needs immediate action.',
      'Confidentiality needs vary from minutes for short-lived network data to decades for health records, making long-lived secrets the earliest priority.',
      "Eighteen European security agencies, including Germany's BSI and France's ANSSI, recommend protecting the most sensitive data against store-now, decrypt-later attacks by the end of 2030.",
    ],
  },
  {
    section: 'rotation',
    id: 'rotating-cloud-kms-wrapping-key-automatically-re',
    question: 'Does rotating a cloud KMS wrapping key automatically re-wrap old data keys?',
    answer: [
      'No, rotating a cloud key management service (KMS) wrapping key does not automatically re-wrap existing data keys under the new key version.',
      'Amazon Web Services states that key rotation neither rotates the data keys a KMS key generated nor re-encrypts any data that key protects.',
      'Google Cloud states that rotation creates a new active key version without re-encrypting existing data or disabling old versions, and asymmetric keys cannot rotate automatically.',
      'Amazon Web Services provides the ReEncrypt operation so applications can explicitly decrypt and re-encrypt ciphertexts under a new key after manual rotation.',
    ],
  },
  {
    section: 'rotation',
    id: 'quantum-computers-close-enough-justify-cloud-kms',
    question:
      'Are quantum computers close enough to justify cloud KMS changes now, or can small teams wait until 2030?',
    answer: [
      'No cryptographically relevant quantum computer exists yet, but NIST IR 8547 warns that encrypted data already faces harvest-now, decrypt-later collection for future decryption.',
      'The UK National Cyber Security Centre sets 2028 for cryptographic discovery and initial planning, 2031 for highest-priority migrations, and 2035 for full transition.',
      'The UK National Cyber Security Centre notes that small businesses using commodity IT receive vendor updates, while custom software should follow the same timetable.',
      'AWS states that data encrypted under 256-bit AES-GCM, its default symmetric cloud key management service algorithm, is already considered quantum resistant.',
    ],
  },
  {
    section: 'rotation',
    id: 'organization-inventory-quantum-vulnerable-asymmetric-keys-ac',
    question:
      'How can an organization inventory quantum-vulnerable asymmetric keys across AWS, Azure, and Google Cloud vaults?',
    answer: [
      'AWS documents calling ListKeys per Region to list key management service keys and DescribeKey to inspect each KeySpec field distinguishing key types.',
      'Microsoft documents running az keyvault key list to list vault or hardware security module keys and az keyvault key show for asymmetric key details.',
      'Google Cloud documents listing keyring keys with gcloud kms keys list and using its Asymmetric PQC insights chart to inventory classical asymmetric keys.',
    ],
  },
  {
    section: 'rotation',
    id: 'under-nist-ir-8547-2030-2035-deadlines',
    question:
      'Under NIST IR 8547, do the 2030 and 2035 deadlines apply to RSA key wrapping inside a cloud KMS?',
    answer: [
      'Yes for RSA key transport (sending a secret key using RSA), which NIST IR 8547 deprecates after 2030 and disallows after 2035.',
      'By contrast, NIST IR 8547 treats symmetric key wrapping separately and does not expect to transition away from symmetric cryptography standards during migration.',
      'NIST IR 8547 provides the technical framework for federal high value assets and serves as a blueprint for critical infrastructure and other organizations.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'rotation',
    id: 'pci-dss-4-0-1-hipaa-dora',
    question:
      'Do PCI DSS 4.0.1, HIPAA, or DORA mandate post-quantum KMS keys or only a cryptographic inventory today?',
    answer: [
      'None of the three mandates post-quantum key management service keys today, and only PCI DSS 4.0.1 explicitly requires a cryptographic cipher suite and protocol inventory.',
      'The PCI Security Standards Council is not changing acceptable algorithms yet, while Requirement 12.3.3 requires an up-to-date inventory of cryptographic cipher suites and protocols.',
      'NIST SP 800-66 Rev. 2 explains that the HIPAA Security Rule is technology-neutral and requires assessing whether addressable safeguards are reasonable and appropriate.',
      "The European Supervisory Authorities' DORA technical standards require documented encryption policies using a flexible mitigation and monitoring approach for threats including quantum advancements.",
    ],
  },
  {
    section: 'rotation',
    id: 'practical-first-step-migrating-multi-cloud-kms',
    question:
      'What is the practical first step for migrating multi-cloud KMS keys to post-quantum cryptography?',
    answer: [
      'The practical first step is running cryptographic discovery to build a unified inventory of every quantum-vulnerable public-key algorithm across all cloud accounts.',
      'CISA, NSA, and NIST state that teams should correlate this inventory with existing asset records and prioritize high-impact systems and data needing long-term confidentiality.',
      'Those agencies also recommend engaging each cloud provider to review its post-quantum readiness roadmap, since algorithm support differs across platforms.',
      'AWS documents post-quantum ML-KEM encryption and ML-DSA signing keys, Google Cloud lists them under software keys, and Microsoft documents RSA, elliptic curve, and quantum-resistant symmetric AES keys.',
    ],
  },
  {
    section: 'rotation',
    id: 'migrate-kms-signing-keys-ml-dsa-before',
    question: 'Why migrate KMS signing keys to ML-DSA before a quantum computer exists?',
    answer: [
      'Although digital signatures are not exposed to harvest-now-decrypt-later attacks like encryption, early migration to ML-DSA, a post-quantum signing standard, protects long-lived trust anchors and complex infrastructure.',
      'NIST states that devices unable to update verification code after manufacture should require quantum-resistant code signatures if they will still operate when quantum computers arrive.',
      'The UK National Cyber Security Centre notes that replacing an enterprise public key infrastructure (PKI) root of trust and reissuing certificates across an ecosystem takes years.',
      'NIST adds that adopting larger post-quantum keys and signatures requires refactoring code, updating protocols and libraries, and conducting extensive compatibility testing well ahead of deadlines.',
    ],
  },
  {
    section: 'rotation',
    id: 'teams-migrate-millions-rsa-oaep-wrapped-deks',
    question:
      'How can teams migrate millions of RSA-OAEP wrapped DEKs to ML-KEM or AES-256 with zero downtime?',
    answer: [
      'Zero-downtime migration keeps the original RSA key encryption key (KEK) enabled for reads while switching new writes to an AES-256 or post-quantum ML-KEM KEK.',
      'AWS documents that applications must track the key ID and algorithm for asymmetric ciphertexts, because AWS KMS cannot store that metadata in them.',
      'Background jobs then re-wrap stored data encryption keys (DEKs) to the new KEK, using APIs like AWS ReEncrypt for AES-256 while staying within KMS throttling quotas.',
      'Google Cloud notes that re-encrypting removes reliance on old keys, and teams must verify the old RSA key is no longer used before destroying it.',
    ],
  },
  {
    section: 'envelope',
    id: 'aes-256-s3-buckets-databases-need-re',
    question: 'Do AES-256 S3 buckets and databases need re-encryption for post-quantum safety?',
    answer: [
      'No, bulk data encrypted at rest with 256-bit Advanced Encryption Standard (AES-256), a symmetric cipher, does not need re-encryption for quantum safety.',
      'AWS states that its 256-bit symmetric encryption for data at rest is unaffected by quantum computers, so existing customer data needs no re-encryption.',
      'However, RFC 9958 warns that public-key algorithms like RSA and Elliptic Curve Diffie-Hellman (ECDH) are vulnerable when attackers harvest encrypted data today.',
      'AWS explains that when data encryption keys are wrapped under vulnerable public keys, envelope encryption lets teams re-encrypt only those data keys.',
    ],
  },
  {
    section: 'envelope',
    id: 'post-quantum-kms-upgrades-needed-aes-256',
    question:
      'Why are post-quantum KMS upgrades needed if AES-256 envelope encryption is quantum-resistant?',
    answer: [
      'Symmetric 256-bit Advanced Encryption Standard (AES-256) envelope encryption is already quantum-resistant, but cloud key management systems still need post-quantum upgrades for public-key operations.',
      'AWS states that Transport Layer Security (TLS), which protects API traffic in transit, adds hybrid Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) exchange against harvest-now-decrypt-later attacks.',
      'Google Cloud states that quantum-safe key import uses Hybrid Public Key Encryption (HPKE) in transit, while AWS states ML-KEM keys establish shared secrets between parties.',
      'AWS states that its key management service also adds Module-Lattice-Based Digital Signature Algorithm (ML-DSA) keys for quantum-resistant digital signatures and long-lived roots of trust.',
    ],
  },
  {
    section: 'envelope',
    id: 'local-data-key-caching-crypto-materials-manager',
    question:
      'Can local data key caching with a Crypto Materials Manager cut KMS costs with ML-KEM wrapping?',
    answer: [
      'Yes, with a custom keyring, because AWS states that a caching cryptographic materials manager (caching CMM) caches data keys returned by any underlying CMM to reduce costs.',
      'AWS Encryption SDK does not list a built-in Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) keyring, though AWS states that developers can write their own compatible custom keyrings.',
      'AWS states that the caching CMM enforces security limits including a required maximum age, an optional maximum number of encrypted messages, and an optional byte limit.',
      'AWS warns that plaintext data keys stay cached in memory by default, so teams should minimize cache lifetime and limit data exposed during a compromise.',
    ],
  },
  {
    section: 'envelope',
    id: 'envelope-encryption-kms-deks-differ-from-keks',
    question: 'What is envelope encryption in a KMS, and how do DEKs differ from KEKs?',
    answer: [
      'Envelope encryption encrypts plaintext data locally with a data encryption key (DEK) and then wraps that DEK under a key encryption key (KEK).',
      'Google Cloud explains that the DEK encrypts the data itself, while the KEK wraps the DEK and never leaves the key management service.',
      'Google Cloud adds that one central KEK can protect many DEKs, allowing each data object to have its own DEK without overloading the service.',
    ],
  },
  {
    section: 'envelope',
    id: 'fields-belong-envelope-metadata-header-rotate-from',
    question:
      'What fields belong in an envelope metadata header to rotate from RSA to ML-KEM safely?',
    answer: [
      'Standard envelope headers store a format version number, an algorithm or suite identifier, a key identifier, and key derivation and wrapping parameters so older readers remain compatible.',
      'RFC 9629 specifies assigning a higher format version number only when new syntax is used, preserving interoperability with existing readers during migration.',
      'For key encapsulation, RFC 9629 records the recipient key identifier, the key encapsulation mechanism (KEM) algorithm, the key derivation function (KDF), and the key-wrapping algorithm.',
      'AWS documents a similar envelope header containing a format version, an algorithm identifier, and extensible key provider identifiers that can carry multiple encrypted data keys.',
    ],
  },
  {
    section: 'envelope',
    id: 'harvest-now-decrypt-later-matter-files-private',
    question: 'Why does harvest now, decrypt later matter for files in a private cloud bucket?',
    answer: [
      'Private cloud buckets still face harvest now, decrypt later risk because attackers can steal encrypted copies and wait for quantum computers to break vulnerable keys.',
      'NSA and CISA report that overly permissive access controls and poor credential hygiene let malicious actors gain unauthorized access and reach sensitive stored data.',
      "The UK National Cyber Security Centre (NCSC) notes that data flowing between physical data centers often crosses networks outside a provider's physical security boundary.",
      'AWS states that modern symmetric encryption at rest remains quantum-resistant, whereas Google Cloud notes classical asymmetric key wrapping in transit can be harvested and broken later.',
    ],
  },
  {
    section: 'envelope',
    id: 'breaks-first-cloud-kms-powerful-quantum-computer',
    question:
      'What breaks first in a cloud KMS when a powerful quantum computer arrives: backups, API traffic, or signatures?',
    answer: [
      'Recorded classical application programming interface (API) traffic and copied backups with RSA or elliptic-curve wrapped keys are exposed first through harvest now, decrypt later attacks.',
      'Stored backups protected only by symmetric encryption such as AES-256 resist quantum attacks because symmetric ciphers are far less vulnerable to known quantum algorithms.',
      'Digital signatures, which verify who signed a message or file, are not vulnerable to harvest now, decrypt later attacks according to NIST IR 8547.',
      'The UK NCSC explains that an attacker only threatens classical digital signatures after actually possessing a cryptanalytically relevant quantum computer capable of forging signatures.',
    ],
  },
  {
    section: 'rotation',
    id: 'after-multiple-rotations-across-algorithms-kms-know',
    question:
      'After multiple rotations across algorithms, how does a KMS know which key version and cipher wrapped an old record?',
    answer: [
      'A cloud key management system (KMS) or encryption library embeds metadata, including key identifiers and algorithm identifiers, inside the ciphertext envelope alongside the encrypted data key.',
      'AWS states that for symmetric KMS keys, AWS KMS adds metadata to the ciphertext blob and automatically selects the exact rotated key version used for encryption.',
      'AWS documents that in client-side envelope encryption, the AWS Encryption SDK message header stores an algorithm identifier, key provider information, and the encrypted data keys.',
      'AWS states that when an asymmetric KMS key encrypted a record, the caller must supply the KMS key and encryption algorithm because raw asymmetric ciphertext omits metadata.',
    ],
  },
  {
    section: 'envelope',
    id: 'key-wrapping-cloud-providers-advertising-post-quantum',
    question:
      'What is key wrapping, and why are cloud providers advertising post-quantum key wrapping now?',
    answer: [
      'Key wrapping means encrypting one cryptographic key with another key to store it or send it safely, using either symmetric or asymmetric cryptography.',
      'Google Cloud notes that traditional key import uses classical asymmetric wrapping in transit, which a future quantum computer could break if adversaries intercept and store it today.',
      'Cloud providers now promote post-quantum key wrapping and encapsulation with ML-KEM, a NIST standard key encapsulation mechanism, to help mitigate harvest now, decrypt later attacks on wrapped keys.',
      'Standards add a deadline too: NIST IR 8547 deprecates quantum-vulnerable public-key cryptography after 2030 and disallows its use under NIST standards after 2035.',
    ],
  },
  {
    section: 'envelope',
    id: 'symmetric-aes-256-kms-wrapping-kept-instead',
    question:
      'When should symmetric AES-256 KMS wrapping be kept instead of switching to asymmetric ML-KEM wrapping?',
    answer: [
      'Symmetric AES-256 wrapping fits workloads calling a cloud key management service (KMS) directly, while asymmetric ML-KEM wrapping fits external clients holding only a public key.',
      'Amazon Web Services states that 256-bit AES symmetric keys, which use one secret key, remain quantum resistant and support integrated services and automatic rotation.',
      'Amazon Web Services documents that asymmetric keys, which pair a public key with a private key, suit users outside the cloud who cannot call the KMS.',
      'Amazon Web Services states that ML-KEM, a post-quantum key establishment standard, lets clients download the public key to encapsulate secrets outside AWS KMS.',
    ],
  },
  {
    section: 'envelope',
    id: 'switching-kms-post-quantum-wrapping-matter-30',
    question:
      'Does switching a KMS to post-quantum wrapping matter for 30-year medical archives already written?',
    answer: [
      'Switching matters for existing archives only if classical public-key wrapping protected them, and re-wrapping protects stored copies only against future theft.',
      'NIST states that current applications can continue using AES, and Amazon Web Services states that AES-256-GCM, a symmetric cipher, protects data now and in the future.',
      'Google Cloud notes that quantum computers could break classical public-key algorithms like RSA, leaving stored data exposed to attackers who collect ciphertexts for future decryption.',
      'Google Cloud documents that rotating a KMS key does not re-encrypt existing data, so re-wrapping keys removes reliance on old key versions.',
    ],
  },
  {
    section: 'envelope',
    id: 'post-quantum-key-wrapping-differ-from-symmetric',
    question:
      'What is post-quantum key wrapping, and how does it differ from symmetric AES-256 cloud KMS wrapping?',
    answer: [
      'Post-quantum key wrapping uses a public key to derive a fresh wrapping key, while symmetric AES-256 cloud KMS wrapping encrypts data keys directly inside the service.',
      'RFC 9629 explains that a key encapsulation mechanism (KEM), a public-key method for sending a random secret, feeds that shared secret into a key derivation function.',
      'RFC 9629 states that this derived key encryption key then wraps the data key without requiring the sender and recipient to be online together.',
      'Google Cloud documents that symmetric envelope encryption instead wraps a data encryption key (DEK) with a stored KMS key, and Amazon Web Services defaults to AES-256-GCM.',
    ],
  },
  {
    section: 'envelope',
    id: 'much-bigger-encrypted-data-key-blob-ml',
    question:
      'How much bigger is an encrypted data key blob with ML-KEM-768 or X-Wing, and how does that affect database storage?',
    answer: [
      'Replacing a 40-byte symmetric wrapped key with ML-KEM-768 or X-Wing expands the raw key blob to 1,128 B or 1,160 B before metadata.',
      'Google Cloud lists ciphertexts of 1,088 B for ML-KEM-768 and 1,120 B for X-Wing, a hybrid combining ML-KEM-768 with X25519.',
      'RFC 3394 specifies that AES Key Wrap adds one 64-bit integrity block, turning a 32-byte data encryption key into a 40-byte wrapped value.',
      'Storing that blob per database row adds over one kilobyte per record, and RFC 4648 Base64 text encoding expands every three binary bytes into four characters.',
    ],
  },
  {
    section: 'envelope',
    id: 'there-compact-ml-kem-format-fits-varchar',
    question: 'Is there a compact ML-KEM format that fits in a VARCHAR(512) column?',
    answer: [
      'No compact format fits ML-KEM, a post-quantum key encapsulation mechanism, into a 512-character column because its ciphertexts are fixed at 768, 1,088, or 1,568 B.',
      'Base64 text encoding expands every three bytes into four characters, and AWS KMS rejects truncated blobs when their length mismatches the key spec.',
      'Databases can store raw binary bytes without text expansion by changing the column to variable-length binary types such as MySQL VARBINARY or PostgreSQL bytea.',
      'Alternatively, AWS states that symmetric AES-256-GCM keys, which use one shared secret for encryption, are quantum-resistant and protect generated data keys directly.',
    ],
  },
  {
    section: 'hybrid-wrap',
    id: 'google-cloud-kms-offer-x-wing-alongside',
    question:
      'Why does Google Cloud KMS offer X-Wing alongside ML-KEM-768 and ML-KEM-1024, and which should a team pick?',
    answer: [
      'Google Cloud offers X-Wing, ML-KEM-768, and ML-KEM-1024 to support both hybrid and pure post-quantum key encapsulation, and marks X-Wing as its recommended option.',
      'X-Wing combines post-quantum ML-KEM-768 with classical X25519 in a hybrid scheme designed by its authors to suit the vast majority of use cases.',
      'For pure NIST FIPS 203 standards without a classical component, NIST recommends ML-KEM-768 as the default parameter set for balanced security and performance.',
      'NIST defines ML-KEM-1024 at security category 5 when higher security is required, and NSA selected ML-KEM-1024 for its CNSA 2.0 national security suite.',
    ],
  },
  {
    section: 'hybrid-wrap',
    id: 'cryptographers-find-flaw-ml-kem-after-wrapping',
    question:
      'If cryptographers find a flaw in ML-KEM after wrapping millions of keys, how badly are they exposed?',
    answer: [
      'With pure ML-KEM alone, attackers who captured wrapped keys could decrypt them if a flaw breaks ML-KEM, whereas a hybrid scheme limits that exposure.',
      'In a hybrid scheme pairing classical and post-quantum algorithms, RFC 9794 states that confidentiality holds against classical attackers as long as the classical part survives.',
      'Operationally, AWS and Google Cloud both state that rotating a key management key does not automatically re-encrypt or re-wrap existing protected data keys.',
      'When unauthorized use of a key is suspected, Google Cloud advises re-encrypting the data it protects, then disabling the prior version or scheduling its destruction.',
    ],
  },
  {
    section: 'hybrid-wrap',
    id: 'trade-offs-pure-ml-kem-1024-hybrid',
    question:
      'What are the trade-offs between pure ML-KEM-1024 and hybrid X-Wing for long-lived KMS key wrapping?',
    answer: [
      'Pure ML-KEM-1024 provides NIST security category 5 with a 1,568-byte ciphertext, while hybrid X-Wing pairs category 3 ML-KEM-768 with classical X25519 and has a 1,120-byte ciphertext.',
      'X-Wing hedges against a flaw in ML-KEM because hybrid schemes remain secure against classical attackers if the classical component stays unbroken.',
      "Government guidance splits: NSA selected pure ML-KEM-1024 for its CNSA 2.0 suite, while Germany's BSI prioritizes hybrid post-quantum solutions for key establishment.",
      'Cloud support differs: Google Cloud offers X-Wing and ML-KEM, AWS KMS offers hardware-backed pure ML-KEM without X-Wing, and Microsoft Azure Key Vault lists classical and AES keys.',
    ],
  },
  {
    section: 'key-escrow-recovery',
    id: 'organizations-handle-long-term-cold-archives-old',
    question:
      'How should organizations handle long-term cold archives and old database backups when retiring RSA-wrapped data keys?',
    answer: [
      'When cold archives use a quantum-safe symmetric cipher like AES-256, teams can re-wrap stored data keys under a new wrapping key.',
      'AWS states that its ReEncrypt operation changes the KMS key protecting ciphertext, while key rotation alone cannot fix a compromised data key.',
      'For stored archives, NIST SP 800-57 recommends keeping the private key-transport key archived as long as protected keys need access.',
      'NIST SP 800-57 requires destroying all copies of a private or secret key once they are no longer needed for archival or recovery.',
    ],
  },
  {
    section: 'key-escrow-recovery',
    id: 'happens-encrypted-historical-records-old-rsa-wrapping',
    question:
      'What happens to encrypted historical records if an old RSA wrapping key is accidentally disabled or deleted during migration?',
    answer: [
      'Disabling an old RSA wrapping key temporarily blocks decrypting historical records until re-enabled, while deleting it makes records unrecoverable without a backup.',
      'AWS states that disabling a KMS key stops cryptographic operations until re-enabled, making it a safe, reversible step before deletion.',
      'AWS states that deletion is irreversible and requires a 7 to 30 day waiting period during which teams can cancel deletion.',
      'Google Cloud similarly states that destroyed key versions cannot decrypt data unless previously imported key material is re-imported.',
    ],
  },
  {
    section: 'key-escrow-recovery',
    id: 'happens-old-encrypted-records-post-quantum-kms',
    question:
      'What happens to old encrypted records if a post-quantum KMS key version is accidentally scheduled for deletion after rotation?',
    answer: [
      'Old records encrypted under a post-quantum key version cannot be decrypted while scheduled for deletion because key requests fail.',
      'Google Cloud states that rotating a key does not re-encrypt older data, so previous key versions remain needed until data is re-encrypted.',
      'Google Cloud states that a scheduled key version waits for a configurable period, defaulting to 30 days, when administrators can restore it.',
      'Google Cloud warns that once destroyed, encrypted data becomes permanently unrecoverable unless previously imported key material is re-imported.',
    ],
  },
  {
    section: 'key-hierarchy',
    id: 'dedicated-hsms-cloudhsm-clusters-run-out-key',
    question:
      'Will dedicated HSMs or CloudHSM clusters run out of key storage slots sooner with larger post-quantum keys?',
    answer: [
      'Dedicated hardware security modules (HSMs), tamper-resistant key appliances, can fill memory sooner, while AWS CloudHSM clusters enforce fixed key count limits.',
      'AWS states that hsm2m.medium CloudHSM clusters enforce a fixed limit of 16,666 total keys, with asymmetric keys capped at 3,333 per cluster.',
      'Thales states that Luna HSM partitions allocate storage in bytes and store both expanded and seed forms of ML-KEM private keys.',
      'Thales offers Scalable Key Storage for encrypted external keys, and Google Cloud notes that envelope encryption, wrapping many data keys under one key, limits stored keys.',
    ],
  },
  {
    section: 'key-hierarchy',
    id: 'cloud-kms-post-quantum-cryptography-change',
    question: 'What does a cloud KMS do, and how does post-quantum cryptography change it?',
    answer: [
      'AWS states that its key management service (KMS) creates, manages, uses, and deletes cryptographic keys internally so unencrypted keys never leave the service.',
      'AWS adds that key policies let administrators ensure only trusted users have access to those keys.',
      'Google Cloud notes that symmetric AES-256 stays quantum-safe, while vulnerable RSA and elliptic curve keys give way to separate post-quantum algorithms for shared secrets and signatures.',
      'Post-quantum adoption also brings larger keys and signatures, new key-encapsulation operations that establish shared secrets, and updated hardware security modules (HSMs) that protect keys.',
    ],
  },
  {
    section: 'key-hierarchy',
    id: 'post-quantum-frameworks-focus-heavily-key-management',
    question:
      'Why do post-quantum frameworks focus heavily on key management beyond website certificates?',
    answer: [
      'Post-quantum frameworks prioritize key management because encryption keys protect long-lived confidential data that attackers can copy today and decrypt once a quantum computer arrives.',
      'Website certificates usually authenticate short-lived connections, whereas signatures on firmware, software, and certificates embedded in hardware devices may need to hold for decades.',
      'IETF RFC 9958 notes that even short-lived certificate systems rely on long-lived root keys that are hard to update or replace on devices already in the field.',
      'Moving to post-quantum signatures also requires broad infrastructure changes across certificate authorities, trust anchors, and key-storage devices called hardware security modules (HSMs).',
    ],
  },
  {
    section: 'key-hierarchy',
    id: 'organizations-choose-ml-dsa-slh-dsa-kms',
    question:
      'How should organizations choose between ML-DSA and SLH-DSA for KMS code-signing and root keys?',
    answer: [
      'NIST designates ML-DSA, a mathematical lattice signature standard, as the primary choice for most signing, while hash-based SLH-DSA acts as a backup if lattice math weakens.',
      'IETF RFC 9958 explains that SLH-DSA relies only on established hash functions, one-way data fingerprints, and avoids tracking one-time signing states.',
      'Compared with ML-DSA, SLH-DSA offers smaller public keys, but produces much larger signatures with slower signing and slower verification.',
      'The UK NCSC recommends ML-DSA-65 for most general signing, and notes that slower hash-based SLH-DSA fits firmware and software signing when speed is not a bottleneck.',
    ],
  },
  {
    section: 'key-hierarchy',
    id: 'you-use-ml-kem-versus-ml-dsa',
    question: 'When should you use ML-KEM versus ML-DSA or SLH-DSA inside a cloud KMS?',
    answer: [
      'They serve different jobs inside a cloud key management service (KMS): ML-KEM establishes shared secret keys, whereas ML-DSA and SLH-DSA create and verify digital signatures.',
      'AWS states that an ML-KEM key pair seals, or encapsulates, a shared secret with the public key so the KMS private key can unlock, or decapsulate, it.',
      'For digital signatures, NIST designates lattice-based ML-DSA (FIPS 204) as the primary standard, while stateless hash-based SLH-DSA (FIPS 205) serves as a backup built on different math.',
      'The UK NCSC notes that ML-DSA suits general signing, while SLH-DSA trades larger signatures and slower speed for hash-based security in software and firmware signing.',
    ],
  },
  {
    section: 'kmip',
    id: 'automatic-yearly-key-rotation-aws-kms-cloud',
    question:
      'Does automatic yearly key rotation in AWS KMS or Cloud KMS make existing encrypted data quantum-safe?',
    answer: [
      'No, automatic key rotation in AWS KMS and Google Cloud KMS only creates fresh key material for new encryptions and never re-encrypts existing data.',
      'AWS states that automatic key rotation works only on symmetric encryption KMS keys, not on asymmetric keys such as RSA or elliptic curve keys.',
      'Google Cloud likewise states that Cloud KMS does not support automatic rotation for asymmetric keys, and older key versions remain active until destroyed.',
      'Rotating keys also cannot protect encrypted data an attacker already stored for future quantum decryption, which IETF RFC 9958 calls a harvest now, decrypt later attack.',
    ],
  },
  {
    section: 'rotation',
    id: 'automatic-key-rotation-schedules-configured-today-so',
    question:
      'How should automatic key rotation schedules be configured today so switching to post-quantum wrapping later causes zero downtime?',
    answer: [
      'Automatic rotation replaces key material within one algorithm, so zero-downtime migration to post-quantum wrapping depends on key indirection and version tracking.',
      'AWS advises referencing keys through aliases, which are friendly names pointing to a key, so applications can change target keys without code edits.',
      'Microsoft advises using versionless key addresses for new wraps while storing versioned key addresses with data so older versions still unwrap legacy keys.',
      'Google Cloud and Microsoft note that rotating keys leaves previous versions active, and old versions must stay enabled until re-wrapping finishes.',
    ],
  },
  {
    section: 'kmip',
    id: 'kmip-3-0-pkcs-11-3-2',
    question:
      'How do KMIP 3.0 and PKCS#11 3.2 represent ML-KEM wrapping keys and handle key attributes across HSMs?',
    answer: [
      'OASIS PKCS#11 3.2 represents ML-KEM keys with type CKK_ML_KEM and attribute CKA_PARAMETER_SET, while OASIS KMIP 3.0 lists ML-KEM-512, ML-KEM-768, and ML-KEM-1024 as separate algorithms.',
      'OASIS PKCS#11 3.2 requires CKA_ENCAPSULATE set to CK_TRUE on public keys and CKA_DECAPSULATE set to CK_TRUE on private keys for encapsulation and decapsulation.',
      'OASIS KMIP 3.0 checks the Cryptographic Usage Mask during Encapsulate and Decapsulate operations, though its defined mask values cover Wrap Key, Unwrap Key, and Key Agreement.',
      'OASIS PKCS#11 3.2 and KMIP 3.0 both warn that hardware security modules (HSMs) may reject private keys with only a seed or expanded key, recommending both.',
    ],
  },
  {
    section: 'key-hierarchy',
    id: 'crypto-agility-mean-kms-key-hierarchy-beyond',
    question:
      'What does crypto-agility mean for a KMS key hierarchy beyond swapping an algorithm name?',
    answer: [
      'Crypto-agility in a key management system (KMS) hierarchy means designing key separation, data formats, and lifecycles so algorithms can change without breaking stored data.',
      'NIST SP 800-57 states that a single key shall serve only one purpose, separating key wrapping from digital signatures, with distinct originator and recipient usage periods.',
      'NIST CSWP 39 notes that post-quantum public keys, signatures, and ciphertexts are larger than classical ones, requiring flexible storage and explicit algorithm or version identifiers.',
      'NIST CSWP 39 and Google Cloud note that retiring an algorithm for new encryption still requires keeping older key versions active to decrypt stored data.',
    ],
  },
  {
    section: 'kms-provider-landscape',
    id: 'specific-post-quantum-capabilities-rfp-require-buying',
    question:
      'What specific post-quantum capabilities should an RFP require when buying an enterprise KMS or cloud HSM?',
    answer: [
      'CISA highlights NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA) for post-quantum encryption and signing, and notes checking secondary features like firmware updates.',
      'NIST validates cryptographic modules under FIPS 140-3, including self-tests and key generation checks for FIPS 203, FIPS 204, and FIPS 205.',
      'OASIS KMIP 3.0 adds ML-KEM, ML-DSA, SLH-DSA, hybrid algorithms such as X25519MLKEM768, and Encapsulate and Decapsulate operations for vendor-neutral interoperability.',
      'Google Cloud documents quantum-safe key import using Hybrid Public Key Encryption (HPKE), a public-key wrapping standard, with ML-KEM or hybrid X-Wing to protect keys in transit.',
    ],
  },
  {
    section: 'kms-provider-landscape',
    id: 'azure-managed-hsm-compare-native-ml-kem',
    question: 'How does Azure Managed HSM compare on native ML-KEM wrapping versus AES-KW?',
    answer: [
      'Azure Key Vault Managed HSM offers no native ML-KEM, a post-quantum key encapsulation method, so symmetric AES key wrapping serves as its quantum-resistant option.',
      'Microsoft states that Managed HSM supports only RSA, Elliptic Curve, and symmetric AES keys, and that all keys are protected inside hardware security modules.',
      'Microsoft states that 256-bit oct-HSM symmetric keys, which stay inside the hardware module, support AES-KW key wrapping and are quantum-resistant under federal guidance.',
      'Microsoft documents that get operations never return symmetric key material, so callers cannot wrap keys locally with a public key as they can with asymmetric schemes.',
    ],
  },
]
