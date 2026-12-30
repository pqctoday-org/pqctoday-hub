// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'byok-hyok',
    id: 'aws-kms-ml-kem-keys-work-application',
    question:
      'How do AWS KMS ML-KEM keys work with application-level envelope encryption for Amazon RDS or DynamoDB?',
    answer: [
      'AWS KMS ML-KEM keys do not encrypt data keys directly; instead, applications encapsulate a random shared secret to derive a wrapping key.',
      'AWS states that Encapsulate uses an ML-KEM public key to return a random 32-byte shared secret and ciphertext, which Decapsulate later recovers.',
      'Neither the AWS Database Encryption SDK for Amazon DynamoDB nor the AWS Encryption SDK lists a built-in ML-KEM keyring for client-side encryption.',
      'AWS documents that both libraries let developers write compatible custom keyrings, which applications can use with Amazon RDS or DynamoDB.',
    ],
  },
  {
    section: 'byok-hyok',
    id: 'teams-use-hybrid-x25519-plus-ml-kem',
    question:
      'Should teams use hybrid X25519 plus ML-KEM or pure ML-KEM for protecting database master keys now?',
    answer: [
      'The choice depends on whether an organization prioritizes defense-in-depth with hybrid schemes or strict compliance and hardware support with pure ML-KEM.',
      'NIST IR 8547 allows composite hybrid key establishment under SP 800-56C so derived keys stay secure if at least one component algorithm remains unbroken.',
      "By contrast, NSA's Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) profile specifies pure ML-KEM-1024 for key establishment in National Security Systems.",
      'Cloud support differs: Google Cloud KMS lists the X-Wing hybrid of ML-KEM-768 with X25519, while AWS KMS protects its ML-KEM keys in FIPS 140-3 Level 3 hardware.',
    ],
  },
  {
    section: 'byok-hyok',
    id: 'switching-cloud-database-customer-managed-post-quantum',
    question:
      'Will switching a cloud database to customer-managed post-quantum KMS keys raise monthly KMS bills?',
    answer: [
      'Envelope encryption and local data-key caching keep key management service (KMS) API call volume low, though asymmetric request pricing can raise bills over symmetric keys.',
      'Google Cloud documents that Cloud SQL interacts with customer-managed encryption keys during instance creation, backups, restores, clones, and updates rather than on every database query.',
      'For client-side encryption, AWS documents that caching data keys or using the AWS KMS Hierarchical keyring reduces KMS API calls per record.',
      'AWS charges $1 per month per key and excludes asymmetric requests from its 20,000-request free tier, whereas Google Cloud prices software asymmetric and symmetric keys identically.',
    ],
  },
  {
    section: 'byok-hyok',
    id: 'happens-running-cloud-database-external-kms-fails',
    question:
      'What happens to a running cloud database if an external KMS fails or a wrapping key is revoked?',
    answer: [
      'A running cloud database can briefly survive transient key management outages using cached keys, but prolonged outages or revoked wrapping keys make the database inaccessible.',
      'Microsoft documents that Azure SQL gives a 24-hour buffer for network outages unless failover clears the cache, but marks databases inaccessible after 30 minutes for key vault errors.',
      'AWS documents that when an Amazon RDS KMS key is disabled, an instance with backups enabled enters the inaccessible-encryption-credentials-recoverable state two hours after detection.',
      'Google Cloud documents that Cloud SQL suspends an instance when its key is disabled, resumes it within 10 minutes once re-enabled, and cannot recover destroyed keys.',
    ],
  },
  {
    section: 'byok-hyok',
    id: 'could-ml-kem-implicit-rejection-cause-database',
    question:
      'Could ML-KEM implicit rejection cause a database to silently use a corrupted wrapped data key?',
    answer: [
      'No, a database will not silently use a garbage key when ML-KEM is paired with an authenticated key-wrapping algorithm that checks integrity.',
      'AWS documents that ML-KEM Decapsulate uses implicit rejection, returning a 32-byte pseudorandom value even when the ciphertext was altered or created with another key.',
      'Because that wrong shared secret derives the wrong key-encryption key, unwrapping the data encryption key (DEK) with an authenticated wrap algorithm detects the mismatch.',
      'RFC 5649 specifies that AES Key Wrap with Padding verifies an integrity check value and must return an error if any integrity check fails.',
    ],
  },
  {
    section: 'byok-hyok',
    id: 'key-encapsulation-mechanism-like-ml-kem-differ',
    question:
      'What is a key encapsulation mechanism like ML-KEM, and how does it differ from RSA key wrapping?',
    answer: [
      'A key encapsulation mechanism (KEM) like ML-KEM uses a public key to generate a random shared secret, rather than directly encrypting a caller-chosen database key as RSA does.',
      'NIST FIPS 203 defines a KEM as a set of algorithms that two parties use to establish a shared secret key over a public channel for symmetric cryptography.',
      "NIST IR 8547 defines key transport as a sender selecting a secret key and sending it, and notes that classical RSA key transport is vulnerable to Shor's algorithm.",
      'By contrast, ML-KEM is a module-lattice post-quantum algorithm whose shared secret feeds a key derivation function to produce a symmetric key that wraps the database key.',
    ],
  },
  {
    section: 'byok-hyok',
    id: 'developers-migrate-custom-key-wrapping-code-from',
    question: 'How do developers migrate custom key-wrapping code from RSA-OAEP to ML-KEM?',
    answer: [
      'Custom code replaces direct RSA-OAEP encryption by running ML-KEM encapsulation, deriving a key-encryption key through a key derivation function (KDF), and wrapping the data key symmetrically.',
      'RFC 9629 specifies feeding the KEM shared secret into a KDF to produce a pairwise key-encryption key that encrypts and integrity-protects the data key.',
      'Alternatively, Hybrid Public Key Encryption (HPKE) in RFC 9180 bundles KEM encapsulation, key derivation, and authenticated symmetric encryption into one public-key encryption scheme.',
      'The RFC 9629 structure carries its own version number, and a higher number will be assigned whenever that structure is updated.',
    ],
  },
  {
    section: 'compliance',
    id: 'fips-140-3-validated-hsms-cloud-kms',
    question:
      'When will FIPS 140-3 validated HSMs and cloud KMS modules with ML-KEM be required for federal databases?',
    answer: [
      'Civilian federal deadlines center on December 31, 2030 for high-value systems and covered contractors, with prioritized migration running from 2028 through 2030.',
      'Executive Order 14412 directs agencies to transition high-value assets and high-impact systems to post-quantum key establishment by December 31, 2030.',
      'Executive Order 14412 also directs a proposed Federal Acquisition Regulation rule requiring covered contractors to comply with applicable NIST post-quantum standards by December 31, 2030.',
      'NIST FIPS 140-3 Implementation Guidance already specifies ML-KEM algorithm self-tests for module validation, and AWS states AWS KMS already protects ML-KEM keys in FIPS 140-3 Level 3 hardware.',
    ],
  },
  {
    section: 'compliance',
    id: 'nist-ir-8547s-2030-2035-deadlines-mean',
    question:
      "What do NIST IR 8547's 2030 and 2035 deadlines mean for existing RSA-wrapped database TDE certificates?",
    answer: [
      'NIST IR 8547 deprecates quantum-vulnerable public-key algorithms such as RSA after 2030 and disallows them for protecting new data under NIST standards after 2035.',
      "Under NIST's definition, a deprecated algorithm may still be used with some security risk, so the data owner must decide whether to keep RSA-protected transparent data encryption (TDE).",
      'After 2035, RSA is no longer allowed for this purpose under NIST standards, so databases that follow them need post-quantum or symmetric TDE protectors before then.',
      'For legacy backups, NIST IR 8547 defines legacy use separately so an older algorithm may still process already protected ciphertext only for decryption.',
    ],
  },
  {
    section: 'encryption-layers',
    id: 'cross-region-database-replication-traffic-bigger-harvest',
    question:
      'Why is cross-region database replication traffic a bigger harvest-now-decrypt-later target than storage disks?',
    answer: [
      'Cross-region database replication travels across external network links where adversaries can passively record classical Transport Layer Security (TLS) handshakes, unlike encrypted cloud storage disks.',
      'AWS documents that cross-Region read replicas send changes over a secure communications channel between regions, whereas storage disks use symmetric AES-256 encryption that Google Cloud classifies as quantum-safe.',
      'NIST IR 8547 warns that harvest-now-decrypt-later attacks target network communications encrypted with classical public-key exchange so attackers can decrypt captured traffic once quantum computers arrive.',
      'To counter that threat on replication links, IETF RFC 10024 defines hybrid post-quantum TLS 1.3 key agreement mechanisms such as X25519MLKEM768 combining ECDHE with ML-KEM.',
    ],
  },
  {
    section: 'encryption-layers',
    id: 'hybrid-post-quantum-tls-handshake-protect-managed',
    question: 'How does a hybrid post-quantum TLS handshake protect managed PostgreSQL queries?',
    answer: [
      'A hybrid post-quantum Transport Layer Security (TLS) 1.3 handshake combines classical key exchange with ML-KEM, a quantum-resistant key encapsulation method, to build shared session keys.',
      'Under IETF RFC 10024, client and server concatenate both shared secrets in groups like X25519MLKEM768, preserving classical protection while defending against future quantum computers.',
      'PostgreSQL documents that TLS connections encrypt all data sent across the network, covering passwords, database queries, and returned query results.',
      'Amazon Web Services documents that RDS for PostgreSQL 18 and later accepts hybrid ML-KEM groups in its ssl_groups parameter, and that those groups require TLS 1.3.',
    ],
  },
  {
    section: 'encryption-layers',
    id: 'teams-inventory-rsa-ecc-across-databases',
    question: 'How can teams inventory RSA and ECC across databases?',
    answer: [
      'Teams can start by querying database catalog views to list Transparent Data Encryption (TDE) protectors, certificates, asymmetric keys, and column master keys.',
      'Microsoft documents that SQL Server exposes these assets through sys.dm_database_encryption_keys, sys.certificates, and sys.column_master_keys, plus backup encryption certificates and client connection details in sys.dm_exec_connections.',
      'Database teams also inspect external key management systems and TLS settings like PostgreSQL ssl_groups to find where classical RSA or elliptic-curve keys remain active.',
      'CISA, NSA, and NIST advise preparing a cryptographic inventory and engaging technology vendors to track quantum-vulnerable algorithms across the supply chain.',
    ],
  },
  {
    section: 'encryption-layers',
    id: 'key-wrapping-mean-database-protection',
    question: 'What does key wrapping mean for database protection?',
    answer: [
      'Key wrapping means encrypting a database data encryption key (DEK) with a higher-level key encryption key (KEK) so the DEK can be stored safely.',
      'Google Cloud explains that storing wrapped DEKs near the encrypted data lets one central key protect many data keys without overloading the key service.',
      'Microsoft states that changing the wrapping protector re-encrypts only the DEK, which finishes online without re-encrypting the underlying database files.',
    ],
  },
  {
    section: 'encryption-layers',
    id: 'cloud-kms-envelope-encryption-work-database-columns',
    question: 'How does cloud KMS envelope encryption work for database columns?',
    answer: [
      'Envelope encryption protects a database column by encrypting the column value locally with a data encryption key (DEK) and wrapping that DEK in a cloud KMS.',
      'Google Cloud documents that on write, the application generates a DEK locally, encrypts the data, wraps the DEK under a central KMS key, and stores both.',
      'Google Cloud explains that on read, the application retrieves the ciphertext and wrapped DEK, calls Cloud KMS to unwrap the DEK, and decrypts the column locally.',
    ],
  },
  {
    section: 'encryption-layers',
    id: 'transparent-data-encryption-called-transparent',
    question: 'What is transparent data encryption, and why is it called transparent?',
    answer: [
      'Transparent Data Encryption (TDE) is real-time encryption of database data files, transaction logs, and backups on storage media, protecting data at rest.',
      'Microsoft explains that TDE encrypts pages before writing them to disk and decrypts them automatically when reading them into memory.',
      'It is called transparent because applications, queries, and authorized users access data normally without modifying existing application code.',
    ],
  },
  {
    section: 'encryption-layers',
    id: 'always-encrypted-client-side-field-encryption-worth',
    question:
      'When is Always Encrypted or client-side field encryption worth the complexity over TDE?',
    answer: [
      'SQL Server Always Encrypted or client-side field encryption is worth the added complexity when sensitive columns need protection from database administrators and cloud operators.',
      'Microsoft explains that plain TDE protects stored files against offline theft, whereas Always Encrypted keeps encryption keys inside client applications and away from the database engine.',
      'Microsoft and MongoDB note that this separation adds driver and key-management overhead and restricts sorting, filtering, and indexing unless secure enclaves or queryable encryption are used.',
    ],
  },
  {
    section: 'online-migration',
    id: 'column-encryption-schemas-store-key-metadata-swap',
    question:
      'How should column encryption schemas store key metadata to swap wrapping algorithms?',
    answer: [
      'Teams can avoid rewriting every row by storing wrapped data encryption keys in a separate key-metadata table or vault rather than embedding them in data rows.',
      'Microsoft documents that SQL Server Always Encrypted stores encrypted column key values in a catalog table alongside key identifiers, an algorithm name, and a wide binary column.',
      'MongoDB similarly stores wrapped data encryption keys in a separate Key Vault collection so KeyVault.rewrapManyDataKey can rotate wrapping keys without re-encrypting document fields.',
    ],
  },
  {
    section: 'online-migration',
    id: 'larger-ml-kem-wrapped-column-keys-bloat',
    question: 'Will larger ML-KEM wrapped column keys bloat database rows and indexes?',
    answer: [
      'No, larger ML-KEM ciphertexts do not bloat database rows or indexes when wrapped column keys are stored once in key metadata rather than per row.',
      'Microsoft documents that Always Encrypted stores only the version byte, authentication tag, initialization vector, and AES-256 ciphertext in each table cell, keeping wrapped keys in catalog metadata.',
      'MongoDB likewise keeps wrapped data encryption keys in a separate Key Vault collection, so larger ML-KEM ciphertexts grow only that small metadata store.',
    ],
  },
  {
    section: 'online-migration',
    id: 'rotating-tde-master-key-sql-server-oracle',
    question: 'Does rotating a TDE master key in SQL Server or Oracle re-encrypt data on disk?',
    answer: [
      'Rotating only the transparent data encryption (TDE) master key re-wraps the data encryption key instead of re-encrypting every terabyte of data on disk.',
      'Oracle states that rekeying the TDE master encryption key does not require re-encrypting stored data, because only the data encryption key wrappers are re-encrypted.',
      'Microsoft documents that rotating a TDE protector is an online operation that decrypts and re-encrypts only the database encryption key, not the entire database.',
      'Microsoft tracks a separate protection change state in SQL Server when swapping only the server certificate or asymmetric key that encrypts the database encryption key.',
    ],
  },
  {
    section: 'online-migration',
    id: 'tde-database-restores-fail-after-certificate-rotation',
    question:
      'Why do TDE database restores fail after certificate rotation, and how can teams prevent it?',
    answer: [
      'Database restores fail on a disaster-recovery server because older backups still require the pre-rotation transparent data encryption (TDE) certificate or protector that encrypted their data key.',
      'Microsoft explains that changing a TDE protector does not update older database backups, so each backup still needs the protector used when it was created.',
      "Microsoft states that moving or restoring a TDE database requires installing the certificate and private key in the destination server's master database.",
      'Microsoft recommends keeping all previous key versions available for older backups and verifying that databases use the new protector before deleting or disabling old keys.',
    ],
  },
  {
    section: 'queryable-pqc',
    id: 'deterministic-column-encryption-compare-randomized-authentic',
    question:
      'How does deterministic column encryption compare to randomized authenticated encryption against quantum adversaries?',
    answer: [
      'Deterministic column encryption shares the same quantum-resistant symmetric ciphers as randomized authenticated encryption, but leaks equality and frequency patterns even to classical attackers.',
      'Microsoft explains that deterministic encryption always produces the same ciphertext for identical plaintext, letting unauthorized users guess values from patterns in small value sets.',
      'MongoDB states that randomized encryption outputs a different ciphertext for every identical plaintext input, providing the strongest confidentiality guarantees against frequency analysis.',
      "Against quantum brute-force search via Grover's algorithm, which offers a quadratic speedup, NIST states that parallelization limits keep AES-192 and AES-256 safe for a very long time.",
    ],
  },
]
