// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'hsm-architecture',
    id: 'hsm-basics-pqc',
    question: 'What does an HSM do beyond storing keys, and why does quantum computing affect it?',
    answer: [
      'A hardware security module (HSM) does not only lock up private keys, because NIST describes it as special-purpose hardware that also runs cryptographic operations.',
      'Because quantum computing drives the move to post-quantum cryptography (PQC), NIST IR 8547 states that hardware modules must be upgraded or redesigned to support PQC algorithms.',
      'NIST IR 8547 notes that PQC algorithms often have larger key sizes and different computational requirements for the hardware.',
    ],
  },
  {
    section: 'hsm-architecture',
    id: 'hsm-middleware-upgrades',
    question:
      'Which middleware besides HSM firmware needs upgrading so applications can call ML-DSA?',
    answer: [
      'Applications calling the post-quantum signature algorithm ML-DSA need updated vendor client software and cryptographic libraries alongside new HSM firmware.',
      'Thales also notes that Luna HSM Client 10.9.1 adds ML-DSA and post-quantum key encapsulation (ML-KEM) support to its Java LunaProvider.',
      'OpenSSL 3.5 adds the ML-DSA-44, ML-DSA-65, and ML-DSA-87 key types to its default and FIPS cryptographic providers.',
    ],
  },
  {
    section: 'hsm-architecture',
    id: 'hybrid-hsm-tradeoffs',
    question:
      'Do hybrid classical and post-quantum keys double security or add complexity and bugs?',
    answer: [
      'Hybrid schemes aim to preserve security if either algorithm stays unbroken, while adding implementation complexity and lowering efficiency.',
      'NIST SP 800-227 states that a composite key-encapsulation mechanism (KEM) is typically built so security holds if any component KEM remains secure.',
      'NIST SP 800-227 encourages key combiners that preserve strong chosen-ciphertext security (IND-CCA) whenever at least one component KEM maintains it.',
      'The UK National Cyber Security Centre (NCSC) states that post-quantum and traditional hybrid schemes cost more because they are less efficient and harder to implement and maintain.',
    ],
  },
  {
    section: 'hsm-architecture',
    id: 'aes-rng-pqc-myth',
    question:
      'Do hardware random number generators and AES-256 protect an HSM from quantum computers?',
    answer: [
      'No, because AES-256 and random number generators do not protect the traditional public-key cryptography that quantum computers threaten.',
      'NIST states that applications can keep using AES with 128-, 192-, or 256-bit keys, as NIST-approved symmetric primitives with at least 128 bits of classical security are believed to meet at least Category 1 security.',
      "NIST IR 8547 notes that the referenced NIST key-establishment algorithms are vulnerable to Shor's algorithm on a cryptanalytically relevant quantum computer.",
      'The UK National Cyber Security Centre (NCSC) states that even quantum random number generators provide no new mitigation against the quantum threat to traditional public-key cryptography.',
    ],
  },
  {
    section: 'migration',
    id: 'early-hsm-migration-drivers',
    question: 'Why are banks upgrading HSMs before quantum computers can break RSA?',
    answer: [
      'Financial institutions start early because safe cryptographic transitions carry long lead times and often take more than a decade.',
      'The G7 Cyber Expert Group notes that guidance across jurisdictions and standards bodies frequently sets 2035 as an overall migration target.',
      'NIST IR 8547 reports that past cryptographic migrations took over ten years and that moving to post-quantum standards will likely take at least as long.',
    ],
  },
  {
    section: 'migration',
    id: 'hsm-migration-bottleneck',
    question: 'Why are HSMs often the slowest part of a post-quantum transition?',
    answer: [
      'HSM transitions move slowly because hardware takes a long time to design and build, and cryptographic modules also go through validation.',
      'NIST IR 8547 highlights extensive lead times for hardware research, design, and fabrication, urging vendors to integrate post-quantum support immediately.',
      'NIST is also revising its module validation processes to speed up the validation of modules that implement post-quantum algorithms.',
      'The UK National Cyber Security Centre adds that some legacy infrastructure and older platforms cannot transition to post-quantum cryptography at all.',
    ],
  },
  {
    section: 'migration',
    id: 'hsm-crypto-inventory',
    question:
      'How can organizations build an HSM cryptographic inventory when applications are undocumented?',
    answer: [
      'Agencies recommend starting with a full discovery exercise and cross-checking existing asset and security inventories to find cryptography-dependent systems.',
      'CISA, NSA, and NIST advise correlating cryptographic inventories with records from asset management, identity, endpoint detection, and continuous monitoring programs.',
      'Thales documents that Luna Network HSM 7 audit logs use comma-delimited files that operators can load into a spreadsheet, database, or security event tool for analysis.',
    ],
  },
  {
    section: 'migration',
    id: 'ha-cluster-upgrade',
    question: 'Why can upgrading one node break key cloning in a high-availability HSM cluster?',
    answer: [
      'Running mixed firmware versions in a high-availability group causes unexpected behavior, and key cloning only works from lower-security environments to higher-security ones.',
      'Thales advises against mixed-version Luna high-availability groups, and notes that firmware 7.9.0 adds post-quantum cipher suites for cloning between application partitions.',
      'Thales instructs administrators to remove each member partition from the group, stop ongoing operations, and update members one by one with the primary last.',
    ],
  },
  {
    section: 'migration',
    id: 'fips-pqc-scope',
    question:
      'Does a FIPS 140-3 Level 3 certificate mean an HSM is post-quantum and CNSA 2.0 ready?',
    answer: [
      'No, because a FIPS 140-3 certificate only validates the specific module version, environment, and approved algorithms tested for that configuration.',
      'NIST and CCCS guidance notes that a cryptographic algorithm validation certificate states the name and version number of the validated algorithm implementation and its tested operational environment.',
      'CNSA Suite 2.0 specifically selects ML-DSA-87 for signing and ML-KEM-1024 for key establishment, alongside SHA-384 or SHA-512, AES-256, and LMS or XMSS.',
    ],
  },
  {
    section: 'migration',
    id: 'aes-only-hsm-pqc',
    question: 'Does an HSM used only for AES-256 encryption still need post-quantum updates?',
    answer: [
      'AES-256 itself resists quantum attacks, but surrounding HSM functions such as firmware updates can still need post-quantum protection.',
      'The UK National Cyber Security Centre states that quantum computers do not significantly weaken symmetric algorithms with at least 128-bit keys, so AES can stay in use.',
      "For example, CISA notes in its Endpoint Security category that even when a product's main security service is not quantum-vulnerable, buyers still need to check that supporting features like firmware updates use post-quantum cryptography.",
      'In addition, NIST moved FIPS 140-2 modules off the active list after September 21, 2026, leaving only FIPS 140-3 validations active.',
    ],
  },
  {
    section: 'migration',
    id: 'firmware-upgrade-vs-hardware',
    question:
      'Can older HSMs add post-quantum cryptography through firmware alone, or do they need new hardware?',
    answer: [
      'Some modern HSMs add post-quantum algorithms through firmware updates, while older hardware can require redesign or replacement.',
      'NIST CSWP 39-upd1 explains that functions built into a chip cannot change after manufacture, making algorithm updates harder in hardware than in software.',
      'NIST IR 8547 notes that post-quantum algorithms often have larger key sizes and different computational requirements, and the UK National Cyber Security Centre adds that larger parameter sets require greater processing power, bandwidth, and key or signature sizes.',
      'NIST also ended active FIPS 140-2 status after September 21, 2026, advising federal agencies not to place historical-list modules into new systems.',
    ],
  },
  {
    section: 'migration',
    id: 'root-ca-hsm-priority',
    question:
      'Why migrate an offline root certificate authority HSM early if signatures are not retroactively broken?',
    answer: [
      'Organizations start early on root certificate authority HSMs because rebuilding a public key infrastructure and replacing certificates across every device takes years.',
      'The UK National Cyber Security Centre notes that PKI migration requires a new post-quantum root of trust and new certificates across network devices, sometimes needing physical access.',
      'NIST IR 8547 adds that hardware lead times are extensive and past cryptographic migrations took over a decade, with post-quantum migration likely taking at least as long.',
    ],
  },
  {
    section: 'migration',
    id: 'hndl-key-wrapping',
    question: 'Does harvest now, decrypt later affect exported HSM key wraps and backups?',
    answer: [
      'Harvest-now, decrypt-later risk depends on whether the wrapping or backup uses quantum-vulnerable public-key encryption or quantum-resistant symmetric cryptography.',
      'NIST IR 8547 warns that adversaries can collect encrypted data today and decrypt it once quantum technology matures.',
      'However, NIST notes that its existing symmetric cryptography standards are less vulnerable to quantum computers and are not expected to be replaced.',
    ],
  },
  {
    section: 'migration',
    id: 'mldsa-seed-storage',
    question: 'Do HSMs store expanded ML-DSA private keys or only the 32-byte seed?',
    answer: [
      'Standards allow implementations to store either a compact 32-byte seed for space savings, an expanded key for faster computation, or both.',
      'RFC 9881 defines a fixed 32-byte seed across all ML-DSA security levels and recommends the seed format for storage efficiency in private key objects.',
      'NIST confirms that a key-generation seed is an acceptable private key format for FIPS 203 and FIPS 204, while expanded formats support faster computations.',
      'In PKCS#11 version 3.2, creating an ML-DSA private key requires CKA_SEED or CKA_VALUE, and tokens may reject a single attribute, so applications should supply both.',
    ],
  },
  {
    section: 'migration',
    id: 'legacy-hsm-key-migration',
    question: 'How can keys move off a legacy HSM without plaintext private-key export?',
    answer: [
      'When permitted, legacy keys can move via encrypted wrapping, vendor cloning, or key migration utilities; otherwise, new keys are generated on the replacement HSM.',
      'In PKCS#11 version 3.2, wrapped key export requires the wrapping key to allow wrapping and the target key to have its extractable attribute enabled.',
      'Thales documents key cloning between Luna 6, Luna 7, and Luna Cloud HSM partitions.',
      'Entrust states that its migration utility moves only recoverable keys, and recommends creating a new Security World with new keys when meeting updated compliance rules.',
    ],
  },
  {
    section: 'migration',
    id: 'cmvp-in-process',
    question: 'Does an In Process listing on the NIST CMVP list satisfy a FIPS 140-3 requirement?',
    answer: [
      'No, because an entry on the NIST Modules In Process list is not a completed FIPS 140-3 validation certificate.',
      'NIST states that appearing on the list is voluntary for the vendor and testing laboratory and does not guarantee final validation.',
    ],
  },
  {
    section: 'migration',
    id: 'firmware-existing-keys-myth',
    question:
      'Does upgrading to post-quantum HSM firmware make existing RSA and ECC keys quantum-safe?',
    answer: [
      'No, because RSA and ECC keys stay quantum-vulnerable, and moving to post-quantum algorithms includes deprecating and eventually removing the old ones.',
      'NIST IR 8547 states that public key infrastructure components must be updated to issue, manage, and sign certificates and revocation data with post-quantum algorithms.',
      'Applications and services must also be modified to use the new algorithms, handle larger keys and performance changes, and stay compatible with updated protocols and libraries.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'pkcs11-v32-overview',
    question: 'What is PKCS#11 in plain English?',
    answer: [
      'PKCS#11 is a standard programming interface, called Cryptoki, that lets software talk to devices holding cryptographic keys and running cryptographic operations.',
      'Version 3.2 adds support for post-quantum algorithms such as ML-KEM and ML-DSA, including public key objects that hardware tokens can store.',
      'It also includes a decapsulation call (C_DecapsulateKey) that lets a device use a private key and received ciphertext to recreate a shared secret key.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'pkcs11-kem-encapsulate',
    question:
      'How do C_EncapsulateKey and C_DecapsulateKey work in PKCS#11 v3.2, and can the shared secret stay non-extractable inside the HSM?',
    answer: [
      'PKCS#11 v3.2 handles FIPS 203 ML-KEM key encapsulation through two dedicated calls, C_EncapsulateKey and C_DecapsulateKey.',
      'C_EncapsulateKey uses an ML-KEM public key to create a secret key object and ciphertext, while C_DecapsulateKey recreates the secret key object from the private key and ciphertext.',
      'Yes: setting CKA_SENSITIVE to CK_TRUE or CKA_EXTRACTABLE to CK_FALSE prevents certain attributes of the secret key from being revealed in plaintext outside the token.',
      'If a token cannot support the exact attribute template supplied to C_EncapsulateKey, the call fails without creating any key object.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'ml-dsa-external-mu',
    question:
      'Why does an HSM need external-mu pre-hashing for ML-DSA instead of signing the raw document?',
    answer: [
      'External mu mode moves the message pre-hashing that normally occurs inside the ML-DSA signing operation into a separate step.',
      'FIPS 204 explicitly permits computing the message representative mu in a different cryptographic module from the module that produces the signature.',
      'Unlike HashML-DSA, which is incompatible with standard ML-DSA and needs a separate verification routine, External mu signatures verify with standard ML-DSA.Verify().',
    ],
  },
  {
    section: 'pkcs11',
    id: 'pkcs11-hybrid-kem',
    question:
      'How do you perform a hybrid X25519 and ML-KEM-768 key exchange over PKCS#11 without a single composite mechanism?',
    answer: [
      'Applications can derive the classical shared secret with CKM_ECDH1_DERIVE, which supports both ANSI X9.63 short Weierstrass keys and RFC 7748 Montgomery keys.',
      'After obtaining the second shared secret from the post-quantum KEM step, two existing secret key handles can be joined inside the token using CKM_CONCATENATE_BASE_AND_KEY to derive a new combined secret key.',
      'PKCS#11 v3.2 also supports RFC 5869 HKDF key derivation with bExtract and bExpand flags that control the extract and expand stages.',
      'NIST SP 800-227 defines key combiners that accept at least two shared secrets and optionally ciphertexts, encapsulation keys, parameter sets, or other context data.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'mldsa-interop-mismatch',
    question: 'Why might OpenSSL or Bouncy Castle reject an ML-DSA signature produced by an HSM?',
    answer: [
      'Signature mismatches can occur if one side implements pre-standard Dilithium instead of final ML-DSA, because RFC 9881 states that the two are incompatible.',
      'Final FIPS 204 also added domain separation between signing a message directly and signing a message digest, making ML-DSA and HashML-DSA incompatible algorithms with different verification routines.',
      'OpenSSL documents that it does not directly support pre-hash ML-DSA signing, though users can perform pre-hash encoding externally and disable OpenSSL message encoding.',
      'NIST confirms that FIPS 204 permits computing the message representative mu in a separate cryptographic module before signing, which requires the signing HSM and verifier to agree on message encoding so the signature is not rejected.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'pkcs11-vendor-vs-standard',
    question:
      'How do vendor-proprietary PKCS#11 mechanisms compare with standard OASIS PKCS#11 v3.2 support across HSMs?',
    answer: [
      'NIST notes that a cryptographic API separates application code from the underlying cryptographic algorithm implementations.',
      'OASIS PKCS#11 v3.2 reserves mechanism types from CKM_VENDOR_DEFINED upward for token vendors and recommends registering them through the PKCS process for interoperability.',
      'Thales implemented proprietary CA_EncapsulateKey and CA_DecapsulateKey functions for Luna HSMs while the specification was still solidifying, with plans to revisit standard C_EncapsulateKey and C_DecapsulateKey versions later.',
      'Entrust states that nShield Security World v14.3.2 requires applications to call C_GetInterface() or C_GetInterfaceList() per PKCS#11 v3.2 to use functions like C_Encapsulate() and C_Decapsulate().',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'stateful-state-reuse',
    question: 'What happens if an HSM backup restore rolls back an LMS or XMSS state counter?',
    answer: [
      'Rolling back the counter reuses a one-time signature key, and RFC 10033 warns that signing two different messages with it makes forgeries computationally feasible.',
      'RFC 10033 therefore defines backup management for stateful hash-based signatures as preserving key and state availability without ever rolling back to already-used one-time keys.',
      'NIST SP 800-208 also requires stateful hash-based key and signature generation to run in hardware modules that forbid exporting secret keying material, even when encrypted.',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'firmware-signing-algorithm',
    question:
      'When should an HSM use stateless ML-DSA or SLH-DSA instead of stateful LMS for firmware signing?',
    answer: [
      'RFC 10033 states that most applications, especially those producing unrestricted numbers of signatures, should use stateless schemes such as SLH-DSA or ML-DSA.',
      'RFC 10033 adds that stateful schemes may fit tightly controlled signing environments where stateless runtime, code size, or key and signature sizes are prohibitive.',
      'Stateful schemes also come with stricter hardware rules because NIST SP 800-208 requires modules that prohibit exporting secret keys even in encrypted form.',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'stateful-ha-sync',
    question: 'How can LMS or XMSS state be handled across multiple HSMs without counter reuse?',
    answer: [
      'Instead of sharing one mutable counter, RFC 10033 describes a distributed multi-tree design where a root HSM signs subordinate trees held on separate subordinate HSMs.',
      'RFC 10033 states that any stateful hash-based signature system must ensure that no two signing operations can ever be issued from the same state.',
      'Conventional key replication is also blocked because NIST SP 800-208 requires hardware modules that prohibit exporting secret keying material, even in encrypted form.',
      'Thales documents that on Luna 7 HSMs, HSS private keys cannot be cloned, backed up, restored, or included in High Availability groups.',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'lms-tree-budgeting',
    question: 'How are Merkle tree height and exhaustion warnings handled for LMS signing keys?',
    answer: [
      'RFC 8554 specifies that a binary Merkle tree of height h holds 2^h one-time signature key pairs, which sets the total signature budget for that tree.',
      'RFC 10033 recommends that implementations consider a configurable warning threshold M that triggers a signatures-nearing-exhaustion warning when M signatures remain.',
      'In PKCS #11 v3.2, attempting to sign with an exhausted HSS key returns the error code CKR_KEY_EXHAUSTED.',
      'Thales documents that on Luna 7 HSMs, the remaining-keys count reports the smaller of the number of remaining one-time private keys and 2^32-1.',
    ],
  },
  {
    section: 'vendors',
    id: 'thales-luna-pqc-models',
    question: 'Which Thales Luna HSM models and firmware versions support ML-KEM and ML-DSA?',
    answer: [
      'Thales reports that firmware 7.9.0 adds ML-KEM and ML-DSA post-quantum support to both Luna Network HSM 7 and Luna PCIe HSM 7.',
      'Thales states that older Luna PCIe HSM 6 cards cannot be used with Luna HSM Client 10.5.0 or newer.',
      'Thales documents migrating keys and settings from older Luna 5.x or 6.x partitions to Luna 7.x using backup and restore, cloning, or a temporary high-availability group.',
    ],
  },
  {
    section: 'vendors',
    id: 'entrust-nshield-pqc-licensing',
    question:
      'Does Entrust nShield 5 include post-quantum algorithms or require a separate license?',
    answer: [
      'Entrust documents that post-quantum algorithms are always enabled by default on nShield 5s and nShield 5c hardware security modules.',
      'Entrust states that the separate PostQuantum feature license is required only for older nShield XC models, not for nShield 5.',
      'Entrust notes that selecting the HY hybrid acceleration profile enables hardware-accelerated ML-DSA and ML-KEM performance on nShield 5.',
    ],
  },
  {
    section: 'vendors',
    id: 'utimaco-quantum-protect',
    question: 'Does Utimaco Quantum Protect run as an in-field upgrade on existing Se-Series HSMs?',
    answer: [
      'Utimaco states that Quantum Protect activates on existing u.trust General Purpose HSM Se-Series and CSe-Series hardware as an in-field upgrade without replacing hardware.',
      "Utimaco's integration guide notes that before installing Quantum Protect on a u.trust Se-Series HSM, administrators must ensure no conflicting VDM-using modules (such as BRICKS, OSCCA, or other third-party modules) are present.",
    ],
  },
  {
    section: 'vendors',
    id: 'quantum-ready-vs-firmware',
    question:
      'How does a quantum-ready datasheet claim differ from an HSM running ML-DSA and ML-KEM?',
    answer: [
      "Unlike a vague 'quantum-ready' datasheet claim, a firmware release that actually runs standardized post-quantum algorithms explicitly documents them—as Thales did for ML-KEM and ML-DSA in Luna firmware 7.9.0.",
      'When a vendor claims FIPS 140 compliance, conformance, or certification, NIST advises buyers to request the associated validation certificate number.',
      'CISA advises asking vendor-neutral questions to check whether a vendor maintains transparency over its cryptographic implementations and supports a timely transition to PQC.',
    ],
  },
  {
    section: 'vendors',
    id: 'firmware-upgrade-checklist',
    question:
      'What steps protect existing keys before upgrading Thales Luna or Entrust nShield firmware?',
    answer: [
      'If an upgrade ever needs to be reverted, Thales instructs administrators to back up important materials before rolling back Luna 7 firmware because rollback zeroizes the module and erases all cryptographic objects.',
      'Thales also warns to power Luna Network HSM 7 with an uninterruptible power supply during updates because power loss can leave the module unrecoverable.',
      'During an Entrust system software upgrade, Entrust warns that deleted Security World data cannot be restored unless you have an up-to-date backup and a quorum of the Administrator Card Set (ACS).',
      'Entrust recommends upgrading nShield 5s Primary firmware first, testing that the system works as expected, and upgrading Recovery firmware at a later date.',
    ],
  },
  {
    section: 'vendors',
    id: 'hsm-pqc-throughput',
    question:
      'How fast is ML-DSA signing on a real network HSM compared with ECDSA P-256 or RSA-2048?',
    answer: [
      'Thales reports Luna 8 Network HSM signing rates in transactions per second (TPS) across the Luna 100, Luna 150, and Luna 190 models.',
      'Thales lists ML-DSA-65 signing at 1,100 TPS on Luna 100, 7,000 TPS on Luna 150, and 18,000 TPS on Luna 190.',
      'Thales lists ECDSA P-256 on those same models at 12,200 TPS on Luna 100, 71,000 TPS on Luna 150, and 164,000 TPS on Luna 190, and RSA-2048 signing at 9,700, 58,000, and 145,000 TPS.',
      'Thales states that Luna 8 uses a custom cryptographic processor to handle both traditional and post-quantum workloads.',
    ],
  },
  {
    section: 'vendors',
    id: 'slh-dsa-latency',
    question:
      'Why is SLH-DSA signing much slower than ML-DSA, and where does that latency cause problems?',
    answer: [
      'An IETF draft for JOSE and COSE states that SLH-DSA signing requires many hash invocations and runs orders of magnitude slower than ML-DSA or elliptic curve signing.',
      'That same draft notes that applications issuing a signed token per request under tight latency limits often find SLH-DSA poorly suited.',
      'On constrained hardware such as microcontrollers, secure elements, and smart cards, one SLH-DSA signature can take seconds to minutes and require longer timeouts.',
      'IETF RFC 9909 adds that SLH-DSA fast parameter sets speed up signing but verify slower than small parameter sets, which optimize for signature size.',
    ],
  },
  {
    section: 'cloud-hsm-deep-dive',
    id: 'aws-cloudhsm-pqc',
    question: 'Does AWS CloudHSM support ML-DSA and ML-KEM, or only AWS KMS and AWS Private CA?',
    answer: [
      'AWS states that AWS CloudHSM supports ML-DSA, a post-quantum signing standard, while its PKCS #11 hardware interface lists no ML-KEM, a post-quantum key-exchange standard.',
      'AWS states that AWS Key Management Service (AWS KMS) supports both ML-DSA and ML-KEM inside FIPS 140-3 Level 3 government-validated hardware security modules.',
      'AWS states that AWS Private Certificate Authority (AWS Private CA) supports ML-DSA for private key generation and certificate signing, and lists no ML-KEM.',
    ],
  },
  {
    section: 'cloud-hsm-deep-dive',
    id: 'gcp-vs-azure-pqc',
    question:
      'Why does Google Cloud KMS offer ML-DSA and X-Wing while Azure Managed HSM emphasizes AES-256?',
    answer: [
      'Google Cloud lists ML-DSA, a post-quantum signing standard, and X-Wing, a hybrid post-quantum key-exchange method, only under software keys in Cloud KMS, not hardware modules.',
      'Microsoft states that Azure Key Vault Managed HSM protects every key inside FIPS 140-3 Level 3 government-validated hardware security modules and offers no software option.',
      'Microsoft states that 256-bit AES, a symmetric encryption algorithm, is quantum-resistant in Managed HSM, while its supported keys include only RSA, elliptic curve, and AES.',
    ],
  },
  {
    section: 'cloud-hsm-deep-dive',
    id: 'pqc-key-wrapping-byok',
    question:
      'How can a post-quantum key be wrapped and exported from an on-premises HSM into a cloud HSM?',
    answer: [
      'Major cloud hardware security modules (HSMs) do not currently support importing wrapped, or transit-encrypted, ML-DSA or ML-KEM post-quantum private keys from an on-premises HSM.',
      'AWS states that AWS CloudHSM cannot unwrap ML-DSA keys and AWS KMS excludes ML-DSA and ML-KEM keys from imported key material.',
      'Google Cloud states that its quantum-safe key import wraps keys in transit with hybrid public key encryption using ML-KEM or X-Wing, but only for software keys.',
      'Microsoft states that Azure Managed HSM bring-your-own-key transfers wrap only RSA, elliptic curve, or AES keys using an RSA key exchange key.',
    ],
  },
  {
    section: 'hardware-maintenance',
    id: 'fips-140-2-historical',
    question:
      'Do running FIPS 140-2 HSMs have to be replaced immediately after moving to the Historical list?',
    answer: [
      'No, moving a FIPS 140-2 certificate to the Historical list does not revoke it or force immediate removal of running HSMs.',
      'Under NIST Cryptographic Module Validation Program rules, federal agencies should leave historical modules out of new systems, though they may still buy them for legacy systems.',
      'Historical status means the certificate and documentation were not updated for newer guidance, so they may not accurately reflect current FIPS approved mode usage.',
    ],
  },
  {
    section: 'hardware-maintenance',
    id: 'hsm-firmware-verification',
    question: 'How does an HSM verify a post-quantum firmware update before installing it?',
    answer: [
      'Under NIST SP 800-193, a Root of Trust for Update holds verification code and a public key to check the firmware signature before installation.',
      'That key store and verification code stay in protected storage that can only change through an authenticated update or a secure local update.',
      'For post-quantum firmware signing in United States national security systems, NSA recommends the hash-based Leighton-Micali Signature, whose private key state must be managed and whose signing must happen in hardware.',
    ],
  },
  {
    section: 'hsm-architecture',
    id: 'hsm-form-factors',
    question:
      'Can a compact USB HSM like a YubiHSM handle post-quantum workloads, or is an enterprise HSM required?',
    answer: [
      'No, a YubiHSM 2 cannot run post-quantum algorithms, because Yubico lists only RSA, elliptic curve, SHA-2, and AES algorithms for it.',
      'Yubico states that any YubiHSM 2 stores up to 256 objects with a combined size of at most 126 kilobytes.',
      'Thales states that enterprise Luna HSM firmware 7.9.0 or newer provides ML-DSA, a post-quantum signature algorithm, and ML-KEM, a post-quantum key exchange algorithm.',
    ],
  },
  {
    section: 'migration',
    id: 'hsm-crypto-agility',
    question: 'What does crypto-agile HSM firmware mean?',
    answer: [
      'NIST defines cryptographic agility as the capability to replace and adapt cryptographic algorithms across firmware, hardware, and software while preserving security and ongoing operations.',
      'NIST also notes that changing a previously validated module may require revalidation or full FIPS testing depending on the extent of those firmware modifications.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'hsm-hybrid-signatures',
    question: 'Does a hybrid or dual signature use one PKCS#11 session or two separate calls?',
    answer: [
      'Standard PKCS#11, the common HSM programming interface, runs two separate signing calls that can reuse one session sequentially, one key per call.',
      'In OASIS PKCS#11 version 3.2, C_SignInit starts a signature operation with one session handle, one algorithm mechanism, and one private key handle.',
      'OASIS PKCS#11 also blocks overlapping operations on the same session when an active operation already prevents starting another one.',
      'In IETF RFC 10073, a composite signature combines two independent component signatures after pre-hashing and labeling the message for each algorithm.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'hsm-key-memory',
    question: 'How much HSM partition memory do thousands of ML-DSA-87 and ML-KEM-1024 keys use?',
    answer: [
      'Replacing thousands of elliptic curve keys with post-quantum ML-DSA-87 signing keys and ML-KEM-1024 key exchange keys requires tens of megabytes before storage metadata.',
      'NIST specifies 7,488 bytes per ML-DSA-87 key pair and 4,736 bytes per ML-KEM-1024 key pair, totaling about 12.2 megabytes for one thousand pairs of each.',
      'Thales states that its Luna hardware security module trades storage for speed by keeping both the full expanded key and compact generation seed inside an isolated partition.',
      'Thales also notes that each Luna partition reserves 9,648 bytes for security metadata, and a 16 megabyte device with ten partitions averages 1.6 megabytes each.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'pkcs11-v32-changes',
    question:
      'What changed in PKCS#11 v3.2 for post-quantum algorithms, and do C_Sign and C_Verify calls need rewriting?',
    answer: [
      'PKCS#11 v3.2, the standard cryptographic hardware interface, adds post-quantum mechanisms plus key encapsulation and verification functions, without requiring all existing C_Sign and C_Verify calls to be rewritten.',
      'For ML-KEM key encapsulation, which establishes a shared secret key, the standard adds C_EncapsulateKey and C_DecapsulateKey alongside optional context parameter structures for post-quantum signature mechanisms.',
      'Existing C_Sign calls and single-part C_Verify calls keep working with ML-DSA, and when no optional parameter is supplied, hedged signing is preferred and the context is empty.',
      'Verifying an ML-DSA signature over a message sent in several parts needs the new C_VerifySignatureInit call, which takes the signature at the start.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'pqc-hsm-simulators',
    question:
      'How can PKCS#11 client code be tested against ML-DSA and ML-KEM without buying PQC hardware?',
    answer: [
      'Teams can test PKCS#11 cryptographic interface code against ML-DSA signatures and ML-KEM key exchange with local software tokens, vendor simulators, or managed cloud hardware security modules.',
      'For local testing, the SoftHSM software token supports ML-DSA, SLH-DSA, and ML-KEM when it is built with its OpenSSL 3 backend and OpenSSL 3.5.',
      'Utimaco states that its Quantum Protect simulator lets teams run PKCS#11 integration tests with ML-KEM and ML-DSA without purchasing, delivering, or installing hardware.',
      'Amazon Web Services states that its CloudHSM Client SDK 5 PKCS#11 library supports generating ML-DSA-44, ML-DSA-65, and ML-DSA-87 key pairs, including FIPS mode on hsm2m.medium clusters.',
    ],
  },
  {
    section: 'side-channel-attack-surfaces',
    id: 'lattice-masking-difficulty',
    question:
      'Why is lattice cryptography harder to mask against side-channel attacks inside an HSM than RSA or ECC?',
    answer: [
      'Lattice cryptography is harder to mask than RSA or elliptic curve cryptography because it combines many unlike mathematical steps instead of one uniform arithmetic operation.',
      'Masking hides secrets by splitting values into random shares, and lattice schemes mix arithmetic shares with Boolean bit shares, forcing secure conversions between both forms.',
      'Critical steps such as rejection sampling, which discards unsafe candidate signatures, also need masking and rely on expensive mask conversions in existing designs.',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'cnsa-2-deadlines',
    question:
      'When do NSA CNSA 2.0 deadlines require software and firmware signing HSMs to stop issuing RSA signatures?',
    answer: [
      'For National Security Systems, NSA recommends that all deployed software and firmware move to Commercial National Security Algorithm Suite 2.0 signatures by 2030, which ends RSA signatures there.',
      'Before that cutoff, the guidance set 2025 as the target for new software and firmware to use CNSA 2.0 signing algorithms.',
      'Deployed software and firmware that are not compliant with older suite 1.0 rules were also targeted to move to suite 2.0 signing algorithms by 2025.',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'cnsa-2-hsm-requirements',
    question:
      'What exact algorithms and key sizes must a new HSM support for the January 2027 CNSA 2.0 acquisition gate?',
    answer: [
      'Under national security policy CNSSP 15, all new National Security System acquisitions from January 1, 2027 must support Commercial National Security Algorithm Suite 2.0.',
      'For key establishment and digital signatures across all classification levels, the suite specifies ML-KEM-1024 for key exchange and ML-DSA-87 for signing.',
      'For symmetric encryption and hashing across all classification levels, the suite requires 256-bit Advanced Encryption Standard keys and Secure Hash Algorithm 384 or 512.',
      'From the hash-based schemes in NIST SP 800-208, NSA approves only single-tree LMS and XMSS for these systems, while multi-tree HSS and XMSSMT are not allowed.',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'lms-performance-nvram',
    question:
      'Why is high-tree LMS or XMSS key generation slow in an HSM, and how does NVRAM write latency slow signing?',
    answer: [
      'Generating a tall LMS or XMSS key pair is slow because a Merkle hash tree of height h requires hashing 2^h one-time signature leaves upward in pairs.',
      'The number of leaves doubles with each added level, so a tall single tree takes far longer to generate than a short one.',
      'During signing, NIST SP 800-208 requires saving the updated leaf index to nonvolatile memory before releasing a signature or accepting another request, delaying throughput.',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'root-ca-algorithm',
    question: 'Should a long-lived root CA in an HSM use SLH-DSA, LMS or XMSS, or ML-DSA?',
    answer: [
      'No single choice fits every root certificate authority, because the three options differ in speed, signature size, backup, and state handling.',
      'NIST designates lattice-based ML-DSA as the primary general signature standard, while stateless hash-based SLH-DSA serves as a slower, larger backup if lattice math weakens.',
      'The National Security Agency excludes SLH-DSA from National Security Systems entirely, and stresses early upgrades to validated stateful LMS and XMSS for firmware roots of trust.',
      'NIST SP 800-208 also bars exporting stateful LMS or XMSS private keys, which restricts backups and makes them harder to operate for general certificates.',
    ],
  },
  {
    section: 'stateful-signature-state',
    id: 'stateful-state-ha-backup',
    question:
      'How does an HSM protect the LMS or XMSS state counter with active-active clusters or backup tokens?',
    answer: [
      'A hardware security module protects stateful LMS or XMSS counters by forbidding private key export, so active-active cloning and standard backup restores are blocked.',
      'NIST SP 800-208 forbids exporting private keying material because any copied or restored state risks reusing a one-time signature key and breaking security.',
      'Thales documentation instructs operators never to generate hierarchical LMS keys on a high availability virtual slot or add partitions holding those keys to clusters.',
      'For multi-module signing, NIST SP 800-208 describes distributed multi-tree HSS, where separate modules hold independent bottom-level LMS keys signed by one top-level module.',
    ],
  },
  {
    section: 'vendors',
    id: 'hsm-pqc-rfp',
    question:
      'What should an HSM RFP require today so the hardware stays usable through the post-quantum transition?',
    answer: [
      "An HSM request can draw on the vendor-neutral post-quantum questions published by Australia's cyber security agency for procurement, contract renewals, and vendor reviews.",
      'Its questions ask whether any cryptography is hardcoded, fixed, or hardware bound, and which products will be ready early enough for rollout before the end of 2030.',
      'CISA, NSA, and NIST say a vendor roadmap should chart timelines for testing and product integration, and a buyer should record when updates will arrive and what migration will cost.',
      'Because CISA lists hardware security modules among the product categories that use post-quantum standards, buyers should also plan for changes in existing and future contracts.',
    ],
  },
  {
    section: 'vendors',
    id: 'yubihsm-pqc-support',
    question:
      'Will YubiHSM 2 get a firmware update for ML-DSA or LMS, or does it require replacement?',
    answer: [
      'No, an existing YubiHSM 2 hardware security module cannot receive firmware updates because Yubico locks its embedded software during manufacturing and disables external firmware loads.',
      'Yubico lists only classical algorithms including RSA, ECC, Ed25519, SHA-2, and AES for YubiHSM 2, with no ML-DSA or LMS post-quantum signature support.',
      'Yubico opened a post-quantum beta in November 2026 for its next-generation YubiKey authentication token rather than for YubiHSM 2.',
      'ML-DSA or LMS therefore needs a different hardware security module, such as a Utimaco model running Quantum Protect.',
    ],
  },
]
