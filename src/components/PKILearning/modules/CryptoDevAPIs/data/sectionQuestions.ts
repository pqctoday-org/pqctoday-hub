// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cng',
    id: 'windows-cng-support-ml-kem-ml-dsa',
    question:
      'Does Windows CNG support ML-KEM and ML-DSA natively, and which Windows Server builds include it?',
    answer: [
      'Microsoft states that Windows Cryptography API: Next Generation (CNG) natively supports post-quantum ML-KEM key encapsulation and ML-DSA digital signatures starting in Windows Server 2025.',
      'Microsoft introduced those CNG and .NET application programming interfaces on Windows Server 2025 in the November 11, 2025 update KB5068861, which is OS Build 26100.7171.',
      'For post-quantum certificates, Microsoft documents that Active Directory Certificate Services requires Windows Server 2025 with the May 2026 security update KB5087539 or later.',
    ],
  },
  {
    section: 'jca-bc',
    id: 'javas-kem-api-work-step-by-step',
    question:
      "How does Java's KEM API work step by step compared to KeyAgreement for Diffie-Hellman?",
    answer: [
      "In Java's Key Encapsulation Mechanism (KEM) API, the sender uses only the receiver's public key to produce a shared secret and an encapsulation message.",
      "OpenJDK documents that both sides call KEM.getInstance, and the sender calls newEncapsulator with the receiver's public key followed by encapsulate to get a SecretKey and encapsulation message.",
      'OpenJDK states that the receiver then calls newDecapsulator with its private key and passes the received encapsulation message to decapsulate to recover the same shared secret.',
      'Oracle documents that KeyAgreement for Diffie-Hellman instead uses keys created by each correspondent, where each party runs doPhase to combine keys and establish a shared secret.',
    ],
  },
  {
    section: 'jca-bc',
    id: 'cant-javas-keystore-load-ml-dsa-private',
    question:
      "Why can't Java's KeyStore load an ML-DSA private key PEM or PKCS#12 file exported by OpenSSL?",
    answer: [
      "Java's KeyStore loads container formats such as PKCS12 rather than raw Privacy-Enhanced Mail (PEM) text files, and ML-DSA private key encodings can differ across tools.",
      'OpenJDK introduced built-in ML-DSA in JDK 24 and a preview PEM API in JDK 25, so a JDK without these features cannot read such files by itself.',
      'OpenSSL documents that its ML-DSA PKCS#8 private key output defaults to seed-priv, writing both the seed and expanded key when the seed is available.',
      'Oracle documents that JDK 24 encoded ML-DSA PKCS#8 private keys as expandedKey, whereas JDK 25.0.4 added decoding for all three RFC 9881 formats: seed, expandedKey, and both.',
    ],
  },
  {
    section: 'landscape',
    id: 'non-technical-manager-care-cryptography-api-teams',
    question: 'Why should a non-technical manager care which cryptography API teams use?',
    answer: [
      'The choice of cryptography programming interface, the software layer connecting apps to encryption code, shapes future maintenance costs and how easily teams swap algorithms.',
      'NIST notes that provider features can limit portability across platforms, whereas Oracle notes that standard provider interfaces let applications rely on multiple independent suppliers.',
      "For regulated products, government rules can mandate algorithm transitions, and NIST's Cryptographic Module Validation Program requires accredited lab testing for Federal Information Processing Standards (FIPS) compliance.",
      'When interfaces keep calls consistent across algorithms, NIST explains that teams can adopt newer standards with fewer code changes and less disruption to running systems.',
    ],
  },
  {
    section: 'landscape',
    id: 'cryptography-programming-interface-like-openssl-jca-cant',
    question:
      "What is a cryptography programming interface like OpenSSL or JCA, and why can't companies just flip a switch for post-quantum encryption?",
    answer: [
      'A cryptography programming interface, such as OpenSSL or the Java Cryptography Architecture (JCA), separates application code from the libraries that perform encryption, signing, and hashing.',
      'Companies cannot simply flip a switch because NIST notes that changing algorithms often requires updating software libraries, programming interfaces, and shared protocols for interoperability.',
      'Post-quantum algorithms also produce much larger keys and signatures, so NIST notes that buffers, memory, networks, and storage need to handle larger cryptographic data.',
      'In addition, NIST notes that organizations need a mechanism to handle existing encrypted data at rest and previously signed documents whenever an algorithm is replaced.',
    ],
  },
  {
    section: 'landscape',
    id: 'web-crypto-api-used-same-thing-as',
    question: 'What is the Web Crypto API used for, and is it the same thing as the HTTPS padlock?',
    answer: [
      'No, the Web Crypto API is a browser JavaScript interface, accessed through SubtleCrypto, that lets web applications run encryption, signing, hashing, and key management directly.',
      "A website's HTTPS padlock is separate because HTTPS uses Transport Layer Security (TLS), the network protocol that encrypts communication between a browser and a server.",
      "Browsers handle that TLS connection through built-in native libraries, such as Google's BoringSSL in Chrome and Chromium or Mozilla's Network Security Services (NSS) for TLS.",
    ],
  },
  {
    section: 'pkcs11',
    id: 'new-functions-pkcs-11-v3-2-add',
    question: 'What new functions did PKCS#11 v3.2 add for post-quantum algorithms like ML-KEM?',
    answer: [
      'OASIS PKCS#11 v3.2 adds C_EncapsulateKey and C_DecapsulateKey for key encapsulation mechanisms, which establish a shared secret key using public-key cryptography.',
      'C_EncapsulateKey uses an open session handle, a mechanism, a public key handle, and a key template to create a secret key object and output ciphertext.',
      'C_DecapsulateKey uses a session handle, a private key handle, a key template, and that ciphertext to create an identical shared secret key object.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'strong-post-quantum-algorithms-remove-need-hsms',
    question: 'Do strong post-quantum algorithms remove the need for HSMs and PKCS#11?',
    answer: [
      'No, because post-quantum algorithms resist mathematical attacks from quantum computers rather than preventing key theft from a compromised host.',
      'NIST explains that post-quantum cryptography targets security against quantum and classical computers, while a Hardware Security Module provides tamper-evident, intrusion-resistant physical key safeguarding.',
      'The UK National Cyber Security Centre states that private keys should reside in tamper-resistant hardware such as an HSM with monitored, authenticated, and authorized access.',
      'CISA lists hardware security modules among technologies adopting post-quantum standards, and OASIS PKCS#11 v3.2 defines the standard Cryptoki programming interface to those cryptographic tokens.',
    ],
  },
  {
    section: 'pqc-roadmap',
    id: 'windows-cng-net-go-apple-cryptokit-have',
    question: 'Do Windows CNG, .NET, Go, and Apple CryptoKit have built-in post-quantum APIs?',
    answer: [
      'Yes, Windows CNG, .NET, Go, and Apple CryptoKit all provide built-in post-quantum interfaces for developers.',
      'Microsoft supports ML-KEM (post-quantum key encapsulation) and ML-DSA (post-quantum signatures) in Windows CNG from Windows 11 24H2, and adds hash-based SLH-DSA in .NET 10.',
      'Go includes ML-KEM key exchange in its standard library from Go 1.24 and adds ML-DSA digital signatures in Go 1.27.',
      'Apple CryptoKit provides quantum-secure encryption APIs for ML-KEM and hybrid X-Wing key encapsulation, along with ML-DSA digital signatures backed by the Secure Enclave hardware module.',
    ],
  },
  {
    section: 'pqc-roadmap',
    id: 'lacking-post-quantum-web-crypto-leave-all',
    question:
      'Does lacking post-quantum Web Crypto leave all browser activity exposed to quantum attacks?',
    answer: [
      'No, browser activity is not completely exposed, because TLS 1.3 connections can already use hybrid post-quantum key agreement when both the browser and the server support it.',
      'IETF RFC 10024 defines X25519MLKEM768, which combines classical X25519 with post-quantum ML-KEM, and Cloudflare says supporting browsers get connections secure against future quantum computers.',
      'The Web Crypto API is a separate JavaScript interface for cryptographic operations inside web applications, so its algorithm limits do not remove transport protection.',
    ],
  },
  {
    section: 'pqc-roadmap',
    id: 'web-crypto-need-post-quantum-algorithms-browser',
    question:
      'Why does Web Crypto need post-quantum algorithms if browser TLS already uses ML-KEM?',
    answer: [
      "Browser TLS only protects data in transit, whereas web applications need Web Crypto (the browser's JavaScript cryptography interface) for application-layer encryption and signing independent of TLS.",
      'W3C Web Cryptography use cases include encrypting sensitive documents before uploading to cloud storage, electronic document signing, and message-layer security even when received over TLS.',
      'Chromium engineers note that adding quantum-resistant primitives to Web Crypto lets JavaScript libraries use browser-provided cryptography instead of shipping pure JavaScript or WebAssembly implementations.',
    ],
  },
  {
    section: 'pqc-roadmap',
    id: 'where-w3c-web-crypto-modern-algorithms-spec',
    question: 'Where does the W3C Web Crypto Modern Algorithms spec stand on ML-KEM and ML-DSA?',
    answer: [
      'Modern Algorithms in the Web Cryptography API is an unofficial WICG (Web Platform Incubator Community Group) draft, not a W3C Standard or on the W3C Standards Track.',
      'The draft defines post-quantum ML-KEM (key encapsulation) and ML-DSA (digital signatures) for the Web Cryptography API, alongside hybrid key encapsulation and SLH-DSA.',
      'Chromium developers announced in September 2026 their intent to ship ML-KEM and ML-DSA in WebCrypto, while Mozilla resolved its Firefox ML-DSA bug for Firefox 164.',
      'Both Mozilla and WebKit recorded neutral positions on the full proposal, though WebKit noted it is looking at implementing ML-KEM and ML-DSA.',
    ],
  },
  {
    section: 'principles',
    id: 'avoid-hardcoding-oids-algorithm-strings-jca-openssl',
    question: 'Why avoid hardcoding OIDs and algorithm strings in JCA and OpenSSL?',
    answer: [
      'Hardcoding object identifiers (numeric algorithm codes) and algorithm strings ties application code to fixed cryptography, breaking the separation needed for smooth algorithm transitions.',
      'NIST notes that lacking abstraction between cryptographic operations and core logic hampers crypto agility and forces teams to modify or redeploy software during changes.',
      'Embedding fixed choices also bypasses centralized administrator policies that control which algorithms are allowed during post-quantum or emergency migrations.',
      'Oracle advises portable Java Cryptography Architecture callers not to hardcode providers, and OpenSSL notes that provider-backed keys may no longer match legacy numeric identifiers.',
    ],
  },
  {
    section: 'principles',
    id: 'pqc-compliance-checklists-require-crypto-agile-interfaces',
    question:
      'Why do PQC compliance checklists require crypto-agile interfaces instead of static algorithm lists?',
    answer: [
      'Approved algorithm lists go out of date because cryptographic algorithms weaken over time as computing power and cryptanalysis improve.',
      'NIST states that the post-quantum transition will not be the last one, so static lists alone cannot keep systems secure.',
      'Organizations may also move from classical algorithms to hybrid schemes (combining classical and post-quantum math) and later undergo a second transition to pure post-quantum algorithms.',
      'Crypto-agile programming interfaces separate application code from algorithm implementations, allowing providers to support old and new algorithms during each transition.',
    ],
  },
  {
    section: 'principles',
    id: 'design-crypto-agility-apis-quantum-computers-years',
    question: 'Why design for crypto agility in APIs if quantum computers are years away?',
    answer: [
      'Designing crypto-agile interfaces (APIs that can swap algorithms easily) matters now because quantum risk and migration lead times start long before quantum computers arrive.',
      'NIST warns that adversaries can collect encrypted data today and decrypt it later once quantum technology matures.',
      'NIST also notes that past cryptographic migrations have taken over a decade, and that each transition is costly, takes time, and disrupts operations.',
      'Crypto agility also prepares systems for unexpected flaws in current or new algorithms, which can otherwise leave data exposed to simple attack scripts.',
    ],
  },
  {
    section: 'tailoring-code-analysis',
    id: 'teams-keep-aes-256-jca-windows-cng',
    question:
      'Can teams keep AES-256 in JCA or Windows CNG and skip post-quantum library migration?',
    answer: [
      'No, although existing AES-256 calls can stay, because the UK National Cyber Security Centre says quantum computers do not significantly impact symmetric algorithms like AES.',
      'However, the UK agency notes that pre-placed symmetric keys cannot generally replace public-key cryptography over the Internet, so organizations still migrate to post-quantum cryptography.',
      "OpenJDK documents that Java's cryptography architecture adds post-quantum ML-KEM for key establishment and ML-DSA for digital signatures to replace vulnerable algorithms like RSA.",
      'Microsoft likewise keeps AES in Windows Cryptography API Next Generation while adding post-quantum ML-KEM and ML-DSA starting with Windows 11 version 24H2.',
    ],
  },
  {
    section: 'languages',
    id: 'go-expose-small-fixed-parameter-post-quantum',
    question:
      'Why does Go expose small fixed-parameter post-quantum packages while OpenSSL and JCA use generic interfaces?',
    answer: [
      "Go uses small fixed-parameter packages to prevent misuse, while OpenSSL and Java's Cryptography Architecture use generic provider interfaces so implementations can be swapped.",
      "Go's cryptography principles state that its libraries focus on common use cases to stay minimal and make secure usage easy rather than merely possible.",
      "Following that approach, Go's mlkem package exposes fixed key types for standard parameter sets like ML-KEM-768 instead of a generic algorithm registry.",
      "OpenSSL and Java's Cryptography Architecture instead separate generic interfaces from pluggable providers, which are modules supplying third-party or Federal Information Processing Standards implementations.",
    ],
  },
  {
    section: 'middleware-providers',
    id: 'hybrid-tls-key-exchange-expose-two-separate',
    question:
      'Does a hybrid TLS key exchange expose two separate keys or one combined session to applications?',
    answer: [
      'The application programming interface sees one standard TLS session and a single negotiated group name rather than two separate keys.',
      'IETF RFC 9954 treats each hybrid key exchange as a single method negotiated through existing TLS 1.3 mechanisms.',
      'For X25519MLKEM768, the TLS library concatenates the 32-byte ML-KEM shared secret and 32-byte X25519 shared secret for the TLS 1.3 key schedule, which derives session keys.',
      'OpenSSL documents that SSL_get0_group_name returns the single group name used for key agreement in the current TLS session.',
    ],
  },
  {
    section: 'middleware-providers',
    id: 'javas-javax-crypto-kem-api-work-ml',
    question:
      "How does Java's javax.crypto.KEM API work with ML-KEM to produce an AES session key?",
    answer: [
      "Java applications call KEM.getInstance with ML-KEM, create an Encapsulator from the recipient's public key, and run encapsulate to generate a shared secret and ciphertext.",
      "In Java's Key Encapsulation Mechanism (KEM) API, passing a byte range and AES to encapsulate returns a KEM.Encapsulated object holding an AES SecretKey and encapsulation bytes.",
      'The sender transmits the key encapsulation message, and the receiver creates a Decapsulator with its private key to recover the matching secret key.',
    ],
  },
  {
    section: 'middleware-providers',
    id: 'code-changes-java-jca-services-need-switch',
    question: 'What code changes do Java JCA services need to switch to ML-KEM and ML-DSA?',
    answer: [
      'Java Cryptography Architecture (JCA) services move key establishment to the KEM API, use named parameter sets, handle larger keys, and add a provider where the JDK lacks these algorithms.',
      'OpenJDK JEP 452 explains that existing KeyGenerator, KeyAgreement, and Cipher APIs do not fit key encapsulation mechanisms, so ML-KEM uses the dedicated KEM API.',
      'OpenJDK JEPs 496 and 497 note that integer key sizes throw an InvalidParameterException in KeyPairGenerator, so developers pass NamedParameterSpec constants or parameter-set names instead.',
      'Native ML-KEM and ML-DSA arrived in JDK 24, so JDK builds without them need another provider, for example one registered through Security.addProvider.',
    ],
  },
  {
    section: 'middleware-providers',
    id: 'kem-openssl-jca-not-drop-replacement-public',
    question:
      'What is a KEM in OpenSSL and JCA, and why is it not a drop-in replacement for public-key encryption?',
    answer: [
      'In OpenSSL and the Java Cryptography Architecture (JCA), a key encapsulation mechanism (KEM) establishes a shared secret using public key cryptography rather than encrypting arbitrary messages.',
      'OpenSSL documents that EVP_PKEY_encapsulate produces a shared secret for key derivation and a ciphertext (encrypted package) that EVP_PKEY_decapsulate recovers with the private key.',
      'OpenJDK JEP 452 similarly defines a KEM class whose encapsulation and decapsulation functions derive a symmetric key instead of encrypting data directly.',
      'To encrypt arbitrary messages like public key encryption, RFC 9180 combines a KEM with a key derivation function and an authenticated encryption cipher.',
    ],
  },
  {
    section: 'middleware-providers',
    id: 'ml-dsa-context-strings-work-openssl-jca',
    question: 'How do ML-DSA context strings work in OpenSSL and JCA, and when should one be set?',
    answer: [
      'In NIST FIPS 204, an ML-DSA context string is an optional label up to 255 bytes long that defaults to empty unless an application requires one.',
      'NIST FIPS 204 states that a non-empty context string should be used when the signature identifier or the application using the signature specifies it.',
      'OpenSSL documents that callers pass the context-string parameter in an OSSL_PARAM array to EVP_PKEY_sign_message_init for signing and to EVP_PKEY_verify_message_init for verification.',
      'OpenJDK JEP 497 states that standard Java Cryptography Architecture (JCA) ML-DSA support does not yet allow users to set application-specific context strings.',
    ],
  },
  {
    section: 'middleware-providers',
    id: 'company-standardize-pkcs-11-kmip-post-quantum',
    question:
      'Can a company standardize on PKCS#11 or KMIP for post-quantum keys across cloud KMS and on-premise HSMs?',
    answer: [
      'Neither PKCS #11 nor KMIP alone unifies cloud key management services (KMS) and on-premises hardware security modules (HSMs), because they serve different architectural roles.',
      'OASIS PKCS #11 version 3.2 is an approved C programming interface for cryptographic devices that defines ML-KEM and ML-DSA mechanisms.',
      'OASIS KMIP version 3.0 is a committee specification draft defining a client-server network protocol for managing keys, including post-quantum algorithms like ML-KEM and ML-DSA.',
      'AWS states that users call AWS KMS directly for KMS keys and offers PKCS #11 version 2.40 on CloudHSM, while Google Cloud offers a PKCS #11 library.',
    ],
  },
  {
    section: 'middleware-providers',
    id: 'post-quantum-key-management-hsm-integration-use',
    question:
      'For post-quantum key management in an HSM, should an integration use PKCS#11 or KMIP?',
    answer: [
      'Choosing PKCS #11 or KMIP for a hardware security module (HSM) depends on whether an application needs a local cryptographic interface or a network key management protocol.',
      'OASIS PKCS #11 version 3.2 is an approved standard specifying a C programming interface that isolates applications from cryptographic devices for operations including ML-KEM and ML-DSA.',
      'OASIS KMIP version 3.0 is a committee specification draft defining a client-server protocol for generating, registering, obtaining, searching, and destroying managed keys and certificates.',
      'KMIP version 3.0 adds post-quantum algorithms such as ML-KEM and ML-DSA and an Encapsulate operation, though PKCS #11 version 3.2 reached full OASIS Standard status first.',
    ],
  },
  {
    section: 'middleware-providers',
    id: 'difference-pure-ml-dsa-hashml-dsa-signing',
    question: 'What is the difference between pure ML-DSA and HashML-DSA in signing APIs?',
    answer: [
      'Pure ML-DSA signs the raw message directly with internal encoding, while HashML-DSA signs a pre-hashed digest (a short fixed-size summary) computed first with a hash function.',
      'RFC 9881 notes that pre-hashing eases operational requirements for large or inconsistently sized payloads by separating hashing from core signing, though ML-DSA and HashML-DSA are incompatible.',
      'OASIS PKCS #11 version 3.2 selects between them using separate mechanisms, with CKM_ML_DSA for pure signing and CKM_HASH_ML_DSA or CKM_HASH_ML_DSA_<hash> for pre-hashed or multi-part signing.',
      'OpenSSL uses pure ML-DSA by default and does not directly support pre-hash ML-DSA signing, so callers do pre-hash encoding externally and disable OpenSSL message encoding.',
    ],
  },
  {
    section: 'openssl',
    id: 'happens-server-uses-standardized-ml-kem-client',
    question:
      'What happens if a server uses standardized ML-KEM and a client uses an older Kyber draft?',
    answer: [
      'The two sides cannot negotiate post-quantum key exchange because standardized ML-KEM is incompatible with pre-standard Kyber drafts and uses different TLS group code points (numeric algorithm identifiers).',
      'For example, RFC 10024 obsoletes the experimental Kyber768 code points 25497 and 25498 and specifies new code points for standardized ML-KEM hybrid groups.',
      'In TLS 1.3, the server picks a mutually supported classical group if one overlaps, or must abort the handshake with a handshake_failure or insufficient_security alert.',
    ],
  },
  {
    section: 'openssl',
    id: 'ml-kem-directly-replace-rsa-public-encrypt',
    question: 'Can ML-KEM directly replace RSA_public_encrypt to encrypt a password or small file?',
    answer: [
      'No, ML-KEM cannot directly encrypt a password or small file because a key encapsulation mechanism (KEM) establishes a shared secret key rather than encrypting arbitrary data.',
      'OpenSSL also marks RSA_public_encrypt as deprecated and warns that encrypting user data directly with RSA is insecure.',
      'OpenSSL EVP_PKEY_encapsulate produces a shared secret and an encapsulated ciphertext that the private key holder recovers with EVP_PKEY_decapsulate.',
      'An application then uses that shared secret for key derivation and encrypts the data with an authenticated symmetric cipher (AEAD) such as GCM AES through OpenSSL EVP routines.',
    ],
  },
  {
    section: 'openssl',
    id: 'you-serialize-ml-dsa-private-key-as',
    question: 'How do you serialize an ML-DSA private key as a seed or expanded key in PKCS#8?',
    answer: [
      'In OpenSSL 3.5, the ml-dsa.output_formats provider parameter controls whether PKCS#8 private key files store the 32-byte generation seed, the expanded key, or both.',
      'OpenSSL lists seed-priv first by default, writing both seed and expanded key when available, while listing seed-only or priv-only first writes only that format.',
      'Setting the provider parameter ml-dsa.retain_seed to false discards the seed after generation or import, so PKCS#8 output contains only the expanded private key.',
      'RFC 9881 recommends the 32-byte seed format for storage efficiency because it is the most compact representation and deterministically derives both keys.',
    ],
  },
  {
    section: 'openssl',
    id: 'evp-pkey-encapsulate-evp-pkey-decapsulate-derive',
    question:
      'How do EVP_PKEY_encapsulate and EVP_PKEY_decapsulate derive an ML-KEM shared secret in OpenSSL?',
    answer: [
      'OpenSSL 3.5 runs ML-KEM key encapsulation by creating an EVP_PKEY_CTX operation context from a key and calling initialize and run functions.',
      'To encapsulate, the sender creates a context with EVP_PKEY_CTX_new_from_pkey using the public key, calls EVP_PKEY_encapsulate_init, and calls EVP_PKEY_encapsulate with NULL buffers to query output sizes.',
      'After allocating those buffers, calling EVP_PKEY_encapsulate again writes the shared secret and the encapsulated ciphertext to send to the private key holder.',
      'The recipient uses the private key with EVP_PKEY_decapsulate_init and EVP_PKEY_decapsulate, first passing a NULL output buffer to query length and then recovering the shared secret.',
    ],
  },
  {
    section: 'openssl',
    id: 'openssls-evp-pkey-interface-let-same-c',
    question:
      "How does OpenSSL's EVP_PKEY interface let the same C code sign with ECDSA or ML-DSA?",
    answer: [
      "OpenSSL's EVP_PKEY signing calls inspect the key's algorithm type and implicitly fetch a matching signature method from a provider, a code module supplying algorithm implementations.",
      'OpenSSL documents that EVP_DigestSignInit_ex and EVP_PKEY_sign_init both fetch an EVP_SIGNATURE method implicitly from loaded providers based on the key algorithm.',
      'However, ECDSA accepts an external hash digest such as SHA256, whereas ML-DSA encodes the message internally and runs as a one-shot signature scheme.',
      'OpenSSL states that EVP_DigestSignInit_ex and EVP_DigestSign still work with ML-DSA for backwards compatibility, but the digest name passed in mdname must be NULL.',
    ],
  },
  {
    section: 'openssl',
    id: 'openssl-enable-x25519mlkem768-without-breaking-classical-tls',
    question: 'How can OpenSSL enable X25519MLKEM768 without breaking classical TLS 1.3 clients?',
    answer: [
      'OpenSSL 3.5 enables the hybrid X25519MLKEM768 key exchange group alongside classical groups like X25519 and P-256 through SSL_CTX_set1_groups_list or the Groups configuration setting.',
      'OpenSSL documents that its built-in DEFAULT group list already includes X25519MLKEM768, while custom colon-separated lists place preferred groups first and keep classical fallback groups available.',
      'Separating security tiers, called group tuples, with a slash lets a TLS 1.3 server prefer X25519MLKEM768 while still selecting a lower classical tier for older clients.',
      'Prefixing a group name with a question mark tells OpenSSL to ignore it if unimplemented instead of failing to parse the group list.',
    ],
  },
  {
    section: 'openssl',
    id: 'evp-pkey-ctx-new-from-name-return',
    question: 'Why does EVP_PKEY_CTX_new_from_name return NULL for ML-KEM-768 in OpenSSL?',
    answer: [
      'EVP_PKEY_CTX_new_from_name returns NULL when no loaded provider supplies an ML-KEM-768 implementation matching the requested algorithm name and property query filter.',
      'OpenSSL states that ML-KEM-768 is implemented in the default and FIPS providers starting in OpenSSL 3.5, so older builds or unloaded providers lack that key type.',
      'OpenSSL documents that all mandatory clauses in a property query, such as fips=yes for FIPS-approved algorithms, must match an available provider implementation or lookup fails.',
      "Callers can inspect the cause by reading OpenSSL's thread error queue with ERR_get_error and converting the code into a readable message with ERR_error_string.",
    ],
  },
  {
    section: 'openssl',
    id: 'upgrading-servers-openssl-3-5-automatically-make',
    question:
      'Does upgrading servers to OpenSSL 3.5 automatically make all TLS connections, certificates, and company systems quantum-safe?',
    answer: [
      'No, upgrading servers to OpenSSL 3.5 does not automatically make all Transport Layer Security connections, digital certificates, or company systems quantum-safe.',
      'OpenSSL 3.5 defaults to offering hybrid post-quantum key exchange, yet clients and servers still negotiate from their shared supported groups.',
      'The UK National Cyber Security Centre notes that public key infrastructures, which issue and verify digital certificates, cannot change signature algorithms in isolation.',
      'The UK National Cyber Security Centre and CISA explain that full protection requires a cryptographic inventory and migrating all systems, services, and products.',
    ],
  },
  {
    section: 'openssl',
    id: 'applications-fail-truncate-signatures-switching-from-rsa',
    question:
      'Why do applications fail or truncate signatures when switching from RSA to ML-DSA or SLH-DSA?',
    answer: [
      'Applications with fixed memory buffers sized for smaller classical signatures fail or cut off output because post-quantum ML-DSA and SLH-DSA signatures are much larger.',
      'OpenSSL lists ML-DSA signatures at roughly 2.5 to 4.5 kilobytes and SLH-DSA signatures from 7,856 to 49,856 bytes depending on the variant.',
      'In OpenSSL, passing a NULL output buffer to EVP_PKEY_sign writes the maximum required size into siglen before allocating memory for signing.',
      'In PKCS#11, a standard hardware token interface, passing NULL_PTR returns the needed byte count, while an undersized buffer returns CKR_BUFFER_TOO_SMALL with the required length.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'hsm-vendor-rfp-ask-verify-pkcs-11',
    question: 'What should an HSM vendor RFP ask to verify PKCS#11 post-quantum support?',
    answer: [
      'An HSM vendor request can ask for standard PKCS#11 v3.2 mechanisms for FIPS 203 ML-KEM, FIPS 204 ML-DSA, and FIPS 205 SLH-DSA instead of vendor-defined ones.',
      'Buyers can confirm that private keys stay locked inside hardware when the CKA_EXTRACTABLE attribute is false, and ask which firmware and client versions enable support.',
      'Under NIST Cryptographic Module Validation Program rules, the certificate names the tested module version and environment, so buyers can request the exact FIPS 140-3 certificate.',
      "CISA, NSA, and Australia's cyber agency also publish vendor-neutral questions to verify whether a vendor maintains cryptographic transparency and supports a timely post-quantum transition.",
    ],
  },
  {
    section: 'pkcs11',
    id: 'older-pkcs-11-v2-40-hsms-custom',
    question:
      'Will older PKCS#11 v2.40 HSMs with custom patches fail post-quantum compliance audits?',
    answer: [
      'Yes, an older HSM patched with unvalidated custom mechanisms can fail federal compliance audits because audits check FIPS 140-3 module validation rather than PKCS#11 version alone.',
      'NIST states that when a vendor patches or updates a validated module, the original version keeps its validation while the new patched version is not validated.',
      'NIST also moved FIPS 140-2 certificates to the Historical List after September 21, 2026, leaving FIPS 140-3 as the active validation standard for new systems.',
      'In addition, OASIS PKCS#11 reserves vendor-defined mechanism identifiers for individual makers, so custom patches can break interoperability with applications expecting standard PKCS#11 v3.2 mechanisms.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'hsm-vendors-ship-pkcs-11-v3-2',
    question:
      'Which HSM vendors ship PKCS#11 v3.2 firmware for ML-KEM and ML-DSA instead of vendor-specific mechanisms?',
    answer: [
      'Securosys states that Primus PKCS#11 Provider 2.6.2 with firmware v3.1 or newer adds standard PKCS#11 v3.2 mechanisms for ML-KEM, ML-DSA, and SLH-DSA.',
      'Entrust documents PKCS#11 v3.2 header adoption and interface lookup via C_GetInterface for encapsulation in nShield Security World v14.3.2, building on ML-KEM and ML-DSA firmware from v13.9.',
      'Thales states that Luna HSM firmware 7.9.0 with Client 10.9.0 supports ML-KEM and ML-DSA, but uses proprietary CA_EncapsulateKey functions pending official PKCS#11 v3.2 encapsulation.',
      'Utimaco states that its Quantum Protect package adds ML-KEM and ML-DSA to u.trust General Purpose HSM Se-Series appliances through PKCS#11 vendor-defined mechanisms.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'hsm-pkcs-11-interfaces-bottleneck-post-quantum',
    question: 'Why are HSM PKCS#11 interfaces a bottleneck for post-quantum migration?',
    answer: [
      'Moving hardware security modules (HSMs) and PKCS#11, the standard token programming interface, to post-quantum algorithms slows migration because standards, libraries, and hardware all need updates.',
      'NIST reports that cryptographic hardware modules must be upgraded or redesigned for larger post-quantum keys and new computational demands, with extensive hardware design and fabrication lead times.',
      'Thales notes that while the OASIS PKCS#11 version 3.2 standard remained in draft before its June 2026 approval, it shipped proprietary functions instead of standard encapsulation calls.',
      'Security certification also adds delays, as NIST reported in January 2026 a 180-day validation queue backlog and a 348-day average for its last 30 validations.',
    ],
  },
  {
    section: 'pkcs11',
    id: 'banks-wait-pkcs-11-updates-instead-using',
    question: 'Why do banks wait for PKCS#11 updates instead of using OpenSSL?',
    answer: [
      'Banks and payment processors cannot replace hardware security modules (HSMs) with software libraries like OpenSSL because payment security standards use dedicated physical hardware to protect cryptographic keys.',
      'The Payment Card Industry PIN Transaction Security HSM standard requires that no device mechanism allow outputting private or secret keys in clear text.',
      'NIST explains that libraries like OpenSSL implement cryptographic algorithms in software, whereas HSMs provide dedicated hardware environments for running cryptographic operations and storing sensitive keys.',
      'Because PKCS#11 defines the standard programming interface applications use to call cryptographic tokens like HSMs, financial systems wait for updated PKCS#11 and HSM support.',
    ],
  },
]
