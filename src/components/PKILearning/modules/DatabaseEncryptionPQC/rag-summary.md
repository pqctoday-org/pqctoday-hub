# Database Encryption & PQC — RAG Summary

## Module Overview

**ID**: `database-encryption-pqc`
**Track**: Infrastructure
**Level**: Intermediate
**Duration**: 75 min
**Workshop Steps**: 5

This module covers quantum-safe migration for database encryption layers, TDE key management, BYOK/HYOK architecture, queryable encryption compatibility, and regulatory compliance for enterprise database fleets.

---

## TDE Migration Steps

Transparent Data Encryption (TDE) encrypts database files on disk. Cipher and mode vary by product and configuration; AES-256 is one common option and retains a 128-bit margin against generic quantum search. Review key establishment, DEK wrapping, KMS links and TLS separately. An ML-KEM wrapping workflow is a design proposal unless the named product documents support.

**6-step migration procedure:**

1. **Inventory & Key Hierarchy Audit** — Enumerate all encrypted databases using `sys.dm_database_encryption_keys` (SQL Server) or `V$ENCRYPTED_TABLESPACES` (Oracle). Record the key that protects each data key: SQL Server TDE uses an RSA certificate or asymmetric key; Oracle TDE, pg_tde and MongoDB encrypted storage use a symmetric master or principal key; MongoDB field encryption depends on the KMS provider. Generate CBOM.

2. **PQC-Capable External KMS Setup** — Configure AWS KMS, or a KMS that offers a KMIP v2.1 endpoint. AWS KMS has ML-DSA signing keys, ML-KEM key specs and hybrid post-quantum TLS. Its import wrapping keys are RSA (SM2 in the China Regions). Decapsulate returns the shared secret to the caller, and AWS KMS has no KMIP endpoint. Check the Region: the AWS KMS TLS page says all endpoints support hybrid TLS, while the Infrastructure security page excludes the China Regions and the FIPS endpoints in AWS GovCloud (US). Object type: ML-KEM key (the Cryptographic Algorithm value ML-KEM is defined in KMIP 3.0, Committee Specification Draft 02, not in KMIP 2.1).

3. **Master Key Rotation** — Generate ML-KEM-1024 key pair in HSM. Use ML-KEM.Encaps to produce a shared secret, derive a key-encryption key from it (KDF; this is this module's design, since FIPS 203 says the shared secret can be used directly as a key in symmetric-key cryptography), and wrap the existing 256-bit DEK with that key; store the KEM ciphertext (1,568 B) plus the wrapped DEK alongside the old RSA entry during transition.

4. **Data-key rewrite, only when the DEK changes** — Oracle: `ALTER TABLESPACE <name> ENCRYPTION ONLINE REKEY` changes/re-encrypts the tablespace and builds replacement datafiles (needs free space). SQL Server: `ALTER DATABASE ENCRYPTION KEY REGENERATE WITH ALGORITHM = AES_256` starts database encryption work and has operation restrictions. MongoDB Enterprise's `security.kmip.rotateMasterKey: true` rotates the KMIP master key and re-encrypts the internal keystore while leaving database keys unchanged. MongoDB Queryable Encryption/CSFLE uses the separate `KeyVault.rewrapManyDataKey()` API to re-wrap field DEKs. Do not assume zero downtime; test workload, availability and recovery for the product/version.

5. **Integrity Verification** — DBCC CHECKDB (SQL Server) / Oracle RMAN validation. Test ML-KEM ciphertext decapsulation end-to-end.

6. **Decommission Classical Keys** — Mark RSA keys as DEACTIVATED (not deleted — needed for old backups). Enforce ML-KEM-only policy for new key wrapping.

**Key insight**: Shor's algorithm does not break AES, while Grover's algorithm reduces effective key-search strength. Keep the data cipher and the asymmetric key-management path as separate migration questions; do not assume that replacing a DEK protector leaves data files, service availability or KMS integration unchanged.

---

## BYOK/HYOK Patterns

The three patterns differ in key custody and revocation, not in a measured PQC readiness score; this module gives no readiness percentage for them.

### Provider-Managed (the weakest customer control)

- Cloud provider generates and stores all key material
- No customer control over PQC migration timeline
- Key custody sits with the provider; regulated entities rely on provider controls for key-lifecycle requirements (for example DORA RTS 2024/1774 Article 7)

### BYOK — Bring Your Own Key

- Here, the customer generates a key in an on-premises HSM and uploads the wrapped key to the cloud KMS
- ML-KEM-1024 wrapping for import is a design target: AWS KMS creates ML-KEM keys, but its import wrapping keys are RSA (SM2 in the China Regions); Google Cloud KMS offers ML-KEM and X-Wing key import in Preview, for software keys only, using HPKE; check Azure per service
- Cloud KMS keeps a usable copy of the imported key material until it expires or is deleted — residual exposure
- Satisfies most regulatory BYOK requirements

### HYOK — Hold Your Own Key

- Customer key never leaves on-premises infrastructure
- Cloud database receives the plaintext DEK after the on-premises unwrap
- On-prem key manager or HSM: for example Thales CipherTrust, Entrust DataControl, Utimaco
- ML-KEM-1024 PKCS#11 v3.2 mechanisms: `CKM_ML_KEM_KEY_PAIR_GEN`, `CKM_ML_KEM`
- Key flow: ML-KEM-1024.Encaps(ek) → KEM ciphertext (1,568 B) + shared_secret → HKDF-SHA-256 → 256-bit wrapping key → AES-256-KW(DEK)
- A design for keeping key custody with the customer; no regulation named in this module requires HYOK (DORA RTS 2024/1774 Articles 6 and 7 require a key-management policy and key-lifecycle controls)

---

## Queryable Encryption PQC Compatibility

| Scheme                      | Equality | Range   | Prefix  | PQC Ready                 |
| --------------------------- | -------- | ------- | ------- | ------------------------- |
| MongoDB FLE 2.0             | 7.0+     | 8.0+    | GA 9.0  | No PQC statement cited    |
| SQL Server Always Encrypted | ✓        | Enclave | Enclave | No PQC statement cited    |
| pg_tde (Percona)            | ✗        | ✗       | ✗       | Not applicable (TDE only) |

**MongoDB FLE 2.0** uses structured encryption over fully randomized ciphertext for equality and range queries. Equality queries match search tags made with a pseudo-random function, a symmetric method that quantum computers do not break. How data keys are wrapped depends on the KMS provider; replacing an RSA wrap with ML-KEM-1024 is this module's projection, not a MongoDB statement.

**SQL Server Always Encrypted** with secure enclaves (VBS; also Intel SGX in Azure SQL Database until 31 October 2027) supports range queries inside the enclave. CMK wrapping uses RSA-OAEP (RSA-2048/4096) (not sourced in the Library).

**PQC challenge**: Range-query encryption (structured encryption range schemes; MongoDB uses fully randomized ciphertext, not order-preserving encryption) is not yet standardized for PQC. Search tags for equality queries (pseudo-random function) are already quantum-safe.

---

## Compliance Requirements

### GDPR Art. 32

- GDPR Article 32(1) names "the state of the art" among the factors for appropriate technical and organizational measures; it prescribes no algorithm and no date
- HYOK keeps key custody with the controller; this module does not present it as required
- This module advises that databases retaining PII beyond 2030 prioritize ML-KEM DEK wrapping

### HIPAA § 164.312(a)(2)(iv)

- Prioritize ePHI datasets whose confidentiality requirements extend for decades; retention depends on record type and jurisdiction.
- HIPAA does not prescribe ML-KEM or a PQC migration date. The Security Rule requires risk analysis and treats encryption as an addressable implementation specification.
- Apply federal NSS requirements only where the system is in scope; do not generalize them to healthcare databases as a sector.

### DORA Art. 9 (Digital Operational Resilience Act)

- Applies from 17 January 2025 to EU financial entities
- RTS 2024/1774 Article 6: a policy on encryption and cryptographic controls, with provisions for updating or changing, where necessary, the cryptographic technology on the basis of developments in cryptanalysis; Article 7: key-lifecycle controls
- The RTS names no algorithm and does not name HYOK; a PQC-capable HSM for financial databases is this module's recommendation

### PCI DSS v4 Req. 3.5

- Strong cryptography for PAN at rest; key management processes
- PCI SSC monitoring ANSI X9.146 quantum-safe framework
- DUKPT upgrade needed for card infrastructure (10-15 year lifecycle HSMs)

### CNSSP 15 / CNSA 2.0

- CNSA 2.0 for National Security Systems: ML-KEM-1024 for key establishment (NSA CNSA 2.0 FAQ, v2.2)
- New NSS acquisitions: CNSA 2.0 required from 1 January 2027 (CNSSP 15)
- Equipment and services that cannot support CNSA 2.0: phased out by 31 December 2030 unless excepted
- CNSA 2.0 algorithms mandated for use in NSS by 31 December 2031
- SLH-DSA is not part of CNSA and is not approved for any use in NSS

---

## Vendor Timelines

No vendor PQC dates for databases are cited in this module; any vendor date or roadmap shown elsewhere in it is this module's projection. Oracle states that Oracle AI Database 26ai supports ML-KEM and an ML-KEM and ECDHE based hybrid for key-exchange secrets for TLS sessions.

---

## Key Technical Facts

- **AES-256 and quantum search**: Grover's algorithm reduces generic key-search strength to roughly 128 bits; the database engine's actual cipher and mode depend on product and configuration. A data-key protector change does not itself establish that the data cipher or file was changed.
- **ML-KEM parameter sets**: FIPS 203 recommends ML-KEM-768 as its default parameter set. CNSA 2.0 requires ML-KEM-1024 for applicable National Security Systems use. Check the policy and integration instead of treating one set as universal.
- **ML-KEM-1024 sizes**: Encapsulation key: 1,568 B; ciphertext: 1,568 B. If a design stores one ciphertext with each wrapped DEK, overhead scales with the key count and serialization format; this module does not present it as a supported engine feature or measured estimate.
- **Key rotation distinctions**: Oracle online tablespace rekeying creates replacement datafiles and needs free space; SQL Server DEK regeneration invokes database encryption work and has operation restrictions. MongoDB Enterprise `security.kmip.rotateMasterKey` re-encrypts its internal keystore and leaves database keys unchanged; MongoDB `KeyVault.rewrapManyDataKey` re-wraps client-side DEKs. Verify operation, workload, availability and recovery behavior for the named product/version.
- **HNDL risk**: Database backups captured today with RSA-wrapped DEKs may be decryptable after a CRQC arrives. Priority: databases with long data retention (healthcare, financial records, classified).
- **KMIP 2.1**: Key Management Interoperability Protocol version 2.1 (published Dec 2020, latest ratified OASIS standard); ML-KEM, ML-DSA and SLH-DSA Cryptographic Algorithm values are defined in KMIP 3.0 (Committee Specification Draft 02, May 2026), which is not ratified; KMIP 2.1 has none. Thales CipherTrust Manager’s release notes list ML-KEM on its web interface from v2.20.0; HashiCorp Vault Enterprise documents post-quantum signatures (ML-DSA and SLH-DSA) in its transit engine, not ML-KEM key wrapping.

## Common Questions

- **How do AWS KMS ML-KEM keys work with application-level envelope encryption for Amazon RDS or DynamoDB?** — AWS KMS ML-KEM keys do not encrypt data keys directly; instead, applications encapsulate a random shared secret to derive a wrapping key. AWS states that Encapsulate uses an ML-KEM public key to return a random 32-byte shared secret and ciphertext, which Decapsulate later recovers. Neither the AWS Database Encryption SDK for Amazon DynamoDB nor the AWS Encryption SDK lists a built-in ML-KEM keyring for client-side encryption. AWS documents that both libraries let developers write compatible custom keyrings, which applications can use with Amazon RDS or DynamoDB.
- **Should teams use hybrid X25519 plus ML-KEM or pure ML-KEM for protecting database master keys now?** — The choice depends on whether an organization prioritizes defense-in-depth with hybrid schemes or strict compliance and hardware support with pure ML-KEM. NIST IR 8547 allows composite hybrid key establishment under SP 800-56C so derived keys stay secure if at least one component algorithm remains unbroken. By contrast, NSA's Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) profile specifies pure ML-KEM-1024 for key establishment in National Security Systems. Cloud support differs: Google Cloud KMS lists the X-Wing hybrid of ML-KEM-768 with X25519, while AWS KMS protects its ML-KEM keys in FIPS 140-3 Level 3 hardware.
- **Will switching a cloud database to customer-managed post-quantum KMS keys raise monthly KMS bills?** — Envelope encryption and local data-key caching keep key management service (KMS) API call volume low, though asymmetric request pricing can raise bills over symmetric keys. Google Cloud documents that Cloud SQL interacts with customer-managed encryption keys during instance creation, backups, restores, clones, and updates rather than on every database query. For client-side encryption, AWS documents that caching data keys or using the AWS KMS Hierarchical keyring reduces KMS API calls per record. AWS charges $1 per month per key and excludes asymmetric requests from its 20,000-request free tier, whereas Google Cloud prices software asymmetric and symmetric keys identically.
- **What happens to a running cloud database if an external KMS fails or a wrapping key is revoked?** — A running cloud database can briefly survive transient key management outages using cached keys, but prolonged outages or revoked wrapping keys make the database inaccessible. Microsoft documents that Azure SQL gives a 24-hour buffer for network outages unless failover clears the cache, but marks databases inaccessible after 30 minutes for key vault errors. AWS documents that when an Amazon RDS KMS key is disabled, an instance with backups enabled enters the inaccessible-encryption-credentials-recoverable state two hours after detection. Google Cloud documents that Cloud SQL suspends an instance when its key is disabled, resumes it within 10 minutes once re-enabled, and cannot recover destroyed keys.
- **Could ML-KEM implicit rejection cause a database to silently use a corrupted wrapped data key?** — No, a database will not silently use a garbage key when ML-KEM is paired with an authenticated key-wrapping algorithm that checks integrity. AWS documents that ML-KEM Decapsulate uses implicit rejection, returning a 32-byte pseudorandom value even when the ciphertext was altered or created with another key. Because that wrong shared secret derives the wrong key-encryption key, unwrapping the data encryption key (DEK) with an authenticated wrap algorithm detects the mismatch. RFC 5649 specifies that AES Key Wrap with Padding verifies an integrity check value and must return an error if any integrity check fails.
- **What is a key encapsulation mechanism like ML-KEM, and how does it differ from RSA key wrapping?** — A key encapsulation mechanism (KEM) like ML-KEM uses a public key to generate a random shared secret, rather than directly encrypting a caller-chosen database key as RSA does. NIST FIPS 203 defines a KEM as a set of algorithms that two parties use to establish a shared secret key over a public channel for symmetric cryptography. NIST IR 8547 defines key transport as a sender selecting a secret key and sending it, and notes that classical RSA key transport is vulnerable to Shor's algorithm. By contrast, ML-KEM is a module-lattice post-quantum algorithm whose shared secret feeds a key derivation function to produce a symmetric key that wraps the database key.
- **How do developers migrate custom key-wrapping code from RSA-OAEP to ML-KEM?** — Custom code replaces direct RSA-OAEP encryption by running ML-KEM encapsulation, deriving a key-encryption key through a key derivation function (KDF), and wrapping the data key symmetrically. RFC 9629 specifies feeding the KEM shared secret into a KDF to produce a pairwise key-encryption key that encrypts and integrity-protects the data key. Alternatively, Hybrid Public Key Encryption (HPKE) in RFC 9180 bundles KEM encapsulation, key derivation, and authenticated symmetric encryption into one public-key encryption scheme. The RFC 9629 structure carries its own version number, and a higher number will be assigned whenever that structure is updated.
- **When will FIPS 140-3 validated HSMs and cloud KMS modules with ML-KEM be required for federal databases?** — Civilian federal deadlines center on December 31, 2030 for high-value systems and covered contractors, with prioritized migration running from 2028 through 2030. Executive Order 14412 directs agencies to transition high-value assets and high-impact systems to post-quantum key establishment by December 31, 2030. Executive Order 14412 also directs a proposed Federal Acquisition Regulation rule requiring covered contractors to comply with applicable NIST post-quantum standards by December 31, 2030. NIST FIPS 140-3 Implementation Guidance already specifies ML-KEM algorithm self-tests for module validation, and AWS states AWS KMS already protects ML-KEM keys in FIPS 140-3 Level 3 hardware.
- **What do NIST IR 8547's 2030 and 2035 deadlines mean for existing RSA-wrapped database TDE certificates?** — NIST IR 8547 deprecates quantum-vulnerable public-key algorithms such as RSA after 2030 and disallows them for protecting new data under NIST standards after 2035. Under NIST's definition, a deprecated algorithm may still be used with some security risk, so the data owner must decide whether to keep RSA-protected transparent data encryption (TDE). After 2035, RSA is no longer allowed for this purpose under NIST standards, so databases that follow them need post-quantum or symmetric TDE protectors before then. For legacy backups, NIST IR 8547 defines legacy use separately so an older algorithm may still process already protected ciphertext only for decryption.
- **Why is cross-region database replication traffic a bigger harvest-now-decrypt-later target than storage disks?** — Cross-region database replication travels across external network links where adversaries can passively record classical Transport Layer Security (TLS) handshakes, unlike encrypted cloud storage disks. AWS documents that cross-Region read replicas send changes over a secure communications channel between regions, whereas storage disks use symmetric AES-256 encryption that Google Cloud classifies as quantum-safe. NIST IR 8547 warns that harvest-now-decrypt-later attacks target network communications encrypted with classical public-key exchange so attackers can decrypt captured traffic once quantum computers arrive. To counter that threat on replication links, IETF RFC 10024 defines hybrid post-quantum TLS 1.3 key agreement mechanisms such as X25519MLKEM768 combining ECDHE with ML-KEM.
- **How does a hybrid post-quantum TLS handshake protect managed PostgreSQL queries?** — A hybrid post-quantum Transport Layer Security (TLS) 1.3 handshake combines classical key exchange with ML-KEM, a quantum-resistant key encapsulation method, to build shared session keys. Under IETF RFC 10024, client and server concatenate both shared secrets in groups like X25519MLKEM768, preserving classical protection while defending against future quantum computers. PostgreSQL documents that TLS connections encrypt all data sent across the network, covering passwords, database queries, and returned query results. Amazon Web Services documents that RDS for PostgreSQL 18 and later accepts hybrid ML-KEM groups in its ssl_groups parameter, and that those groups require TLS 1.3.
- **How can teams inventory RSA and ECC across databases?** — Teams can start by querying database catalog views to list Transparent Data Encryption (TDE) protectors, certificates, asymmetric keys, and column master keys. Microsoft documents that SQL Server exposes these assets through sys.dm_database_encryption_keys, sys.certificates, and sys.column_master_keys, plus backup encryption certificates and client connection details in sys.dm_exec_connections. Database teams also inspect external key management systems and TLS settings like PostgreSQL ssl_groups to find where classical RSA or elliptic-curve keys remain active. CISA, NSA, and NIST advise preparing a cryptographic inventory and engaging technology vendors to track quantum-vulnerable algorithms across the supply chain.
- **What does key wrapping mean for database protection?** — Key wrapping means encrypting a database data encryption key (DEK) with a higher-level key encryption key (KEK) so the DEK can be stored safely. Google Cloud explains that storing wrapped DEKs near the encrypted data lets one central key protect many data keys without overloading the key service. Microsoft states that changing the wrapping protector re-encrypts only the DEK, which finishes online without re-encrypting the underlying database files.
- **How does cloud KMS envelope encryption work for database columns?** — Envelope encryption protects a database column by encrypting the column value locally with a data encryption key (DEK) and wrapping that DEK in a cloud KMS. Google Cloud documents that on write, the application generates a DEK locally, encrypts the data, wraps the DEK under a central KMS key, and stores both. Google Cloud explains that on read, the application retrieves the ciphertext and wrapped DEK, calls Cloud KMS to unwrap the DEK, and decrypts the column locally.
- **What is transparent data encryption, and why is it called transparent?** — Transparent Data Encryption (TDE) is real-time encryption of database data files, transaction logs, and backups on storage media, protecting data at rest. Microsoft explains that TDE encrypts pages before writing them to disk and decrypts them automatically when reading them into memory. It is called transparent because applications, queries, and authorized users access data normally without modifying existing application code.
- **When is Always Encrypted or client-side field encryption worth the complexity over TDE?** — SQL Server Always Encrypted or client-side field encryption is worth the added complexity when sensitive columns need protection from database administrators and cloud operators. Microsoft explains that plain TDE protects stored files against offline theft, whereas Always Encrypted keeps encryption keys inside client applications and away from the database engine. Microsoft and MongoDB note that this separation adds driver and key-management overhead and restricts sorting, filtering, and indexing unless secure enclaves or queryable encryption are used.
- **How should column encryption schemas store key metadata to swap wrapping algorithms?** — Teams can avoid rewriting every row by storing wrapped data encryption keys in a separate key-metadata table or vault rather than embedding them in data rows. Microsoft documents that SQL Server Always Encrypted stores encrypted column key values in a catalog table alongside key identifiers, an algorithm name, and a wide binary column. MongoDB similarly stores wrapped data encryption keys in a separate Key Vault collection so KeyVault.rewrapManyDataKey can rotate wrapping keys without re-encrypting document fields.
- **Will larger ML-KEM wrapped column keys bloat database rows and indexes?** — No, larger ML-KEM ciphertexts do not bloat database rows or indexes when wrapped column keys are stored once in key metadata rather than per row. Microsoft documents that Always Encrypted stores only the version byte, authentication tag, initialization vector, and AES-256 ciphertext in each table cell, keeping wrapped keys in catalog metadata. MongoDB likewise keeps wrapped data encryption keys in a separate Key Vault collection, so larger ML-KEM ciphertexts grow only that small metadata store.
- **Does rotating a TDE master key in SQL Server or Oracle re-encrypt data on disk?** — Rotating only the transparent data encryption (TDE) master key re-wraps the data encryption key instead of re-encrypting every terabyte of data on disk. Oracle states that rekeying the TDE master encryption key does not require re-encrypting stored data, because only the data encryption key wrappers are re-encrypted. Microsoft documents that rotating a TDE protector is an online operation that decrypts and re-encrypts only the database encryption key, not the entire database. Microsoft tracks a separate protection change state in SQL Server when swapping only the server certificate or asymmetric key that encrypts the database encryption key.
- **Why do TDE database restores fail after certificate rotation, and how can teams prevent it?** — Database restores fail on a disaster-recovery server because older backups still require the pre-rotation transparent data encryption (TDE) certificate or protector that encrypted their data key. Microsoft explains that changing a TDE protector does not update older database backups, so each backup still needs the protector used when it was created. Microsoft states that moving or restoring a TDE database requires installing the certificate and private key in the destination server's master database. Microsoft recommends keeping all previous key versions available for older backups and verifying that databases use the new protector before deleting or disabling old keys.
- **How does deterministic column encryption compare to randomized authenticated encryption against quantum adversaries?** — Deterministic column encryption shares the same quantum-resistant symmetric ciphers as randomized authenticated encryption, but leaks equality and frequency patterns even to classical attackers. Microsoft explains that deterministic encryption always produces the same ciphertext for identical plaintext, letting unauthorized users guess values from patterns in small value sets. MongoDB states that randomized encryption outputs a different ciphertext for every identical plaintext input, providing the strongest confidentiality guarantees against frequency analysis. Against quantum brute-force search via Grover's algorithm, which offers a quadratic speedup, NIST states that parallelization limits keep AES-192 and AES-256 safe for a very long time.
