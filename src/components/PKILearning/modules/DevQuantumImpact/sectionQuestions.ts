// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'how-to-act',
    id: 'developers-need-quantum-hardware-simulators-write-test',
    question:
      'Do developers need quantum hardware or simulators to write and test post-quantum software?',
    answer: [
      "No, post-quantum cryptography does not require a quantum computer because its algorithms run on today's ordinary computers.",
      'Unlike quantum key distribution, which needs specialist hardware, the UK National Cyber Security Centre states that quantum-safe cryptography can be implemented in both software and hardware.',
      'Open Quantum Safe states that its open-source liboqs C library builds on Linux, macOS, and Windows and supports x86_64 and ARM, except Windows on ARM64.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'teams-update-ssh-keys-git-commit-signing',
    question:
      'How can teams update SSH keys, Git commit signing, and CI artifact signing to be quantum-safe?',
    answer: [
      'Teams can adopt post-quantum SSH today, while OpenPGP commit signing standards are newly published and Sigstore targets mid-2027 for its public post-quantum signing instance.',
      'OpenSSH defaults to the hybrid post-quantum key exchange mlkem768x25519-sha256 since version 10.0, combining classical and post-quantum algorithms, and enabled ssh-mldsa44-ed25519 signing keys in version 10.6.',
      'For OpenPGP commit signing, IETF RFC 9980 defines composite post-quantum signatures combining ML-DSA with elliptic-curve cryptography, plus SLH-DSA as a standalone signature scheme.',
      'For continuous integration artifact signing, Sigstore plans a separate post-quantum infrastructure stack rooted in ML-DSA, with opt-in rollout and a production public instance targeted for mid-2027.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'cryptographic-bill-materials-cbom-security-teams-ask',
    question:
      'What is a Cryptographic Bill of Materials (CBOM), and why do security teams ask developers for one?',
    answer: [
      'A Cryptographic Bill of Materials (CBOM) is a structured inventory that extends a software bill of materials by describing cryptographic assets and their dependencies.',
      'OWASP CycloneDX states that a CBOM represents cryptographic algorithms, keys, certificates, and their relationships to software components inside a system.',
      'Security teams request a CBOM to spot deprecated algorithms or expired certificates, identify systems needing post-quantum upgrades, and support compliance with post-quantum standards.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'teams-find-rsa-ecdsa-diffie-hellman-calls',
    question:
      'How can teams find RSA, ECDSA, and Diffie-Hellman calls across large multi-language codebases and third-party dependencies?',
    answer: [
      'Finding vulnerable cryptography across large multi-language codebases and third-party packages combines automated static code analysis, dependency and binary scanning, and network traffic inspection.',
      'NIST SP 1800-38B describes querying source code databases in continuous integration pipelines to detect vulnerable algorithms, normalizing results in the Static Analysis Results Interchange Format (SARIF).',
      'OWASP CycloneDX cdxgen combines source analysis across WebCrypto, Java, Go, Python, Rust, and .NET with package-attributed library scanning and dynamic execution tracing.',
      'For third-party applications without source code and live traffic, NIST SP 1800-38B describes scanning compiled binaries on hosts alongside real-time and passive network traffic discovery.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'i-configure-opt-out-go-1-24s',
    question:
      "How do I configure or opt out of Go 1.24's X25519MLKEM768 default and call crypto/mlkem directly?",
    answer: [
      'The Go Project states that crypto/tls enables the X25519MLKEM768 hybrid key exchange by default in Go 1.24 when Config.CurvePreferences is nil.',
      'The Go 1.24 release notes explain that setting GODEBUG tlsmlkem=0 reverts that default for buggy servers that time out on large handshake records.',
      'The Go crypto/mlkem documentation shows that direct usage starts with mlkem.GenerateKey768 to create a key pair and dk.EncapsulationKey().Bytes() to export the public key.',
      'The Go crypto/mlkem documentation shows that a peer calls mlkem.NewEncapsulationKey768 and ek.Encapsulate to create a shared secret and ciphertext for dk.Decapsulate.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'teams-test-hybrid-pqc-tls-rollouts-staging',
    question:
      'How can teams test hybrid PQC TLS rollouts in staging without breaking legacy clients or older mobile apps?',
    answer: [
      'RFC 9958 explains that pairing a classical algorithm like X25519 with ML-KEM lets legacy clients keep using classical TLS while upgraded clients negotiate hybrid exchange.',
      "Cloudflare documents that engineers can test hybrid server support directly with BoringSSL's bssl client using the -curves X25519MLKEM768 option and check for X25519MLKEM768 in the output.",
      'Cloudflare notes that adding ML-KEM typically splits the TLS ClientHello across two packets, raising the question of how middleboxes, routers, and origin servers will handle it.',
      'Cloudflare explains that forcing hybrid-only mode breaks classical-only TLS 1.3 servers, while reading logged fields like OriginTLSKeyExchangeGroup confirms which connections negotiated hybrid exchange.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'hybrid-post-quantum-handshake-like-x25519mlkem768-not',
    question:
      'What is a hybrid post-quantum handshake like X25519MLKEM768, and why not switch straight to pure ML-KEM?',
    answer: [
      'RFC 10024 defines X25519MLKEM768 as a TLS 1.3 hybrid key agreement that combines classical X25519 elliptic curve Diffie-Hellman with the post-quantum ML-KEM key encapsulation mechanism.',
      'RFC 10024 explains that a hybrid key exchange runs multiple algorithms simultaneously and combines their outputs so security holds if at least one component remains unbroken.',
      'RFC 9958 explains that post-quantum algorithms are newer, less studied, and more likely to contain implementation bugs than battle-tested traditional cryptography.',
      'RFC 9958 adds that some deployments also keep traditional algorithms during transition to satisfy regulatory requirements such as FIPS or Payment Card Industry compliance.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'most-dangerous-implementation-mistakes-developers-make-post',
    question:
      'What are the most dangerous implementation mistakes developers make with post-quantum libraries?',
    answer: [
      'The KyberSlash researchers showed that Kyber software libraries leaked secret keys through timing side channels because CPU division instructions took variable cycles for secret numerators.',
      'RFC 9881 warns that inadequate random number generators can undermine ML-DSA security and allow attackers to recover private keys from a small set of possibilities.',
      'RFC 9935 notes that recipients receiving an expanded ML-KEM private key must run the FIPS 203 hash check and should verify seed consistency when both formats appear.',
      'RFC 9958 warns that new post-quantum implementations are more likely to contain bugs and advises against using a key encapsulation shared secret directly outside a protocol.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'ml-dsa-signing-code-differ-from-ecdsa',
    question: 'How does ML-DSA signing code differ from ECDSA for tokens and artifacts?',
    answer: [
      'OpenSSL 3.5 signs and verifies raw messages in one shot with ML-DSA rather than hashing separately, and legacy digest calls must pass a null digest.',
      'OpenSSL lets code pass an optional context string up to 255 bytes to separate uses, and defaults to randomized signing unless callers select deterministic mode.',
      'OpenSSL 3.5 does not support pre-hashed ML-DSA signing directly, so callers who need it pre-hash externally and disable internal message encoding.',
      'For JSON Web Signatures, IETF RFC 9964 registers the ML-DSA-44, ML-DSA-65, and ML-DSA-87 identifiers under a new Algorithm Key Pair type using 32-byte private key seeds.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'much-extra-cpu-ml-dsa-65-slh',
    question: 'How much extra CPU do ML-DSA-65 and SLH-DSA use compared with Ed25519 on servers?',
    answer: [
      'In one 2026 benchmark, ML-DSA-65 signing takes about 2.5 times as long as Ed25519 while verification is faster, whereas SLH-DSA raises server CPU by orders of magnitude.',
      'That benchmark measures median signing at 24.7 microseconds for Ed25519 versus 61.6 microseconds for ML-DSA-65, with ML-DSA-65 verification faster at 32.1 versus 79.4 microseconds.',
      'In that benchmark, ML-DSA-65 signing reaches 158 microseconds at the 95th percentile because rejection sampling, meaning repeated candidate checks, causes variable signing time.',
      'Cloudflare reports SLH-DSA adds significant CPU cost for signing and verification, and a 2026 TLS study finds SLH-DSA leaf certificates raise server compute by orders of magnitude.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'java-24-support-ml-kem-ml-dsa',
    question:
      'Does Java 24 support ML-KEM and ML-DSA in TLS and JAR signing, or is Bouncy Castle still needed?',
    answer: [
      "Java 24's built-in ML-KEM and ML-DSA support covers only core cryptographic APIs, not Transport Layer Security (TLS) or JAR-file signing.",
      'OpenJDK states in JEP 496 that ML-KEM implements the KeyPairGenerator, KEM, and KeyFactory APIs, while TLS support in javax.net.ssl is not a goal.',
      'OpenJDK states in JEP 497 that ML-DSA implements KeyPairGenerator, Signature, and KeyFactory, while JAR-file signing and TLS in javax.net.ssl are not goals.',
      'The Legion of the Bouncy Castle ships TLS 1.3, certificate validation, ML-KEM, ML-DSA, and composite ML-KEM support for projects needing those protocol features.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'post-quantum-roadmaps-treat-firmware-software-signing',
    question:
      'Why do post-quantum roadmaps treat firmware and software signing differently from TLS key exchange?',
    answer: [
      'TLS key exchange faces an immediate harvest-now, decrypt-later threat because attackers can record encrypted traffic today and decrypt it once a quantum computer arrives.',
      'By contrast, NIST IR 8547 explains that digital signatures cannot be broken retroactively, remaining secure as long as the signing keys are unbroken during verification.',
      'However, NIST IR 8547 notes that firmware and software signing still need early migration when deployed devices cannot easily update their built-in signature verification code after manufacturing.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'aes-256-sha-256-bcrypt-password-hashing',
    question: 'Do AES-256, SHA-256, and bcrypt password hashing need post-quantum replacement?',
    answer: [
      'Symmetric encryption like AES-256, hash functions like SHA-256, and slow password hashing algorithms like bcrypt do not need post-quantum replacement.',
      "Grover's algorithm, a quantum search method, speeds up brute force key searches quadratically, reducing search steps only to a square root.",
      'NIST states that applications can keep using AES with 128, 192, or 256 bit keys, while OWASP advises preferring AES-256 for extra quantum margin.',
      'OWASP notes that post-quantum cryptography replaces public-key systems rather than symmetric ciphers or hashes, and lists bcrypt among strong slow password hashing algorithms.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'much-slower-apis-tls-handshakes-get-hybrid',
    question: 'How much slower do APIs and TLS handshakes get with hybrid ML-KEM and ML-DSA?',
    answer: [
      'Hybrid ML-KEM adds minimal delay to APIs and TLS handshakes, whereas adding ML-DSA digital signature certificates causes a noticeably larger handshake slowdown.',
      'AWS reports that hybrid ML-KEM adds 80 to 150 microseconds of compute, lowering API throughput by 0.05 percent with connection reuse and 2.3 percent without it.',
      'Cloudflare notes that Chrome measured a 4 percent TLS handshake slowdown from post-quantum key agreement, which sends about 2.3 kilobytes of extra handshake data.',
      "Cloudflare reports that ML-DSA-44 adds 15 kilobytes to a handshake, crossing TCP's initial congestion window, the starting packet limit, where performance drops sharply past 10 kilobytes.",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'bigger-post-quantum-certificates-signatures-noticeably-incre',
    question:
      'Will bigger post-quantum certificates and signatures noticeably increase cloud egress and CDN bills?',
    answer: [
      'Bigger post-quantum certificates add little to total CDN network volume overall, but can noticeably raise egress traffic on services with many short, non-resumed connections.',
      'Cloudflare reports that upgrading its 18 million TLS connections per second to ML-DSA would take 2.1 terabits per second, or 0.5 percent of its network capacity.',
      'Cloudflare observes that only 27 percent of QUIC connections carrying HTTP requests use session resumption, where reused keys skip resending certificates.',
      'Because non-resumed connections transfer a median of 8.1 kilobytes versus a 583 kilobyte average, Cloudflare says ML-DSA-44 would more than double bytes on most connections.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'tls-1-3-handshake-change-wire-x25519mlkem768',
    question: 'How does a TLS 1.3 handshake change on the wire with X25519MLKEM768?',
    answer: [
      'With X25519MLKEM768 enabled, the TLS 1.3 ClientHello and ServerHello key shares grow to over a kilobyte each, splitting the ClientHello across multiple network packets.',
      'RFC 10024 defines a 1,216 byte client share combining a 1,184 byte ML-KEM-768 encapsulation key, which wraps a secret, with a 32 byte X25519 share.',
      "RFC 10024 specifies a 1,120 byte server share combining a 1,088 byte ML-KEM ciphertext, the wrapped secret, with the server's 32 byte X25519 share.",
      'Cloudflare notes that some middleboxes drop multi-packet ClientHellos, and delaying post-quantum keys via HelloRetryRequest, a server retry message, adds one round trip.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'enforcing-tls-1-3-automatically-make-connections',
    question: 'Does enforcing TLS 1.3 automatically make connections quantum-resistant?',
    answer: [
      'No, enforcing standard TLS 1.3 does not automatically make connections quantum-resistant because its classical key exchange and certificate signatures remain vulnerable.',
      'An IETF draft notes that TLS 1.3 uses Elliptic Curve Diffie-Hellman to agree on session keys and X.509 identity certificates, both vulnerable to quantum computers.',
      'To protect confidentiality, the IETF draft lists hybrid key exchange options like X25519MLKEM768, which pairs classical X25519 with the post-quantum algorithm ML-KEM-768.',
      'Cloudflare adds that TLS certificates still use classical digital signatures like RSA and ECDSA, so authentication also requires migrating to post-quantum signatures.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'software-teams-start-updating-code-before-large',
    question: 'Why should software teams start updating code before large quantum computers exist?',
    answer: [
      'Teams start updating code early because attackers can record encrypted data today to decrypt later, and cryptographic migrations take many years.',
      'NIST explains that in harvest now, decrypt later attacks, adversaries capture encrypted data today hoping a future quantum computer will break it while the secrets remain valuable.',
      'NIST also notes that integrating new cryptographic standards into everyday systems has historically taken 10 to 20 years, requiring developers to refactor and test applications.',
      'Both NIST and the UK National Cyber Security Centre target 2035 to complete migration, with NIST deprecating quantum-vulnerable public-key algorithms after 2030.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'post-quantum-cryptography-matter-b2b-saas-application',
    question: 'Why does post-quantum cryptography matter for a B2B SaaS application?',
    answer: [
      'Post-quantum cryptography still matters for a B2B SaaS application because of long-lived customer data, larger key and signature sizes, and enterprise buyer expectations.',
      'The UK National Cyber Security Centre states that all organizations should target 2035 and prioritize systems processing business or personally sensitive data, including custom software.',
      'NIST IR 8547 and an IETF draft note that web applications and cloud services need refactoring and testing to handle larger post-quantum keys, signatures, and updated libraries.',
      'The UK agency adds that large enterprise customers are advised to ask software suppliers about post-quantum roadmaps, and teams that delay risk running unsupported legacy systems.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'cryptographic-abstraction-layer-structured-swap-algorithms-l',
    question:
      'How should a cryptographic abstraction layer be structured to swap algorithms later without a major refactor?',
    answer: [
      'NIST advises separating application code from cryptographic algorithms behind a cryptographic application programming interface (API) backed by swappable libraries or providers.',
      'Careful default parameters keep API calls consistent across algorithms of the same type, while administrator policies control which algorithms are permitted.',
      'NIST also recommends supporting varying key and parameter sizes without algorithm-specific assumptions so buffers, memory, and storage handle diverse cryptographic data.',
      'For network protocols, NIST and IETF RFC 7696 note that explicit algorithm identifiers or protocol version numbers let communicating peers identify which algorithm is being used.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'crypto-agility-require-rewriting-every-app-mostly',
    question:
      'Does crypto-agility require rewriting every app, or is it mostly configuration and abstraction layers?',
    answer: [
      'NIST describes cryptographic agility as enabling algorithm migrations without significant changes to the applications that use them.',
      'In practice, a cryptographic application programming interface (API) separates application code from cryptographic libraries so administrators can control allowed algorithms through policy.',
      'In distributed cloud systems, a service mesh, a network layer of proxies, can abstract cryptographic operations from application workloads and enforce policies centrally.',
      'For legacy applications with tightly embedded cryptography, a dedicated crypto gateway, an external intermediary, can deploy new algorithms without modifying legacy components.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'stateful-hash-based-signatures-like-xmss-lms',
    question:
      'Why can stateful hash-based signatures like XMSS or LMS break security in normal software?',
    answer: [
      'Stateful hash-based schemes such as XMSS and LMS rely on one-time signature keys, and reusing any key on two different messages lets an attacker forge signatures.',
      'Every signing operation must irrevocably update a mutable state counter before releasing the signature, and that update must survive crashes or power loss.',
      'Normal software environments make this hard because system caches, forked processes, virtual machine backups, and live cloning can duplicate or roll back the state.',
      'IETF RFC 10033 therefore recommends dedicated cryptographic hardware because rollback-resistant counters are difficult to achieve in software alone.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'slh-dsa-stay-stateless-compared-xmss-mean',
    question:
      'How does SLH-DSA stay stateless compared to XMSS, and what does that mean for a signing service?',
    answer: [
      'SLH-DSA stays stateless by holding a vast set of few-time signature keys called FORS, selecting one pseudorandomly from a randomized message hash for each signature.',
      'A layered hypertree, a tree of XMSS hash trees, authenticates that chosen FORS public key without tracking used leaf indices.',
      'For a signing service, IETF RFC 10033 recommends stateless schemes like SLH-DSA for general applications because they avoid state management and handle unrestricted numbers of signatures.',
      'The trade-off is larger signatures and higher runtime than stateful schemes, so FIPS 205 offers parameter sets tuned for smaller signatures or faster signing.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'nist-pick-hqc-as-backup-ml-kem',
    question: 'Why did NIST pick HQC as a backup to ML-KEM, and should developers support both?',
    answer: [
      'NIST selected the HQC key encapsulation mechanism, a handshake method for establishing shared keys, as a backup if a weakness is discovered in ML-KEM.',
      'ML-KEM relies on structured lattice math, whereas HQC uses error-correcting codes, a separate mathematical foundation, and demands more computing resources.',
      'NIST states that ML-KEM remains the recommended choice for general encryption and that organizations should keep migrating to the 2024 standards now.',
      'Rather than waiting for HQC, developers can rely on crypto agility, meaning the ability to replace cryptographic algorithms in software while preserving security and operations.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'hybrid-kem-combiner-securely-mix-x25519-ml',
    question: 'How does a hybrid KEM combiner securely mix X25519 and ML-KEM shared secrets?',
    answer: [
      'A hybrid key encapsulation mechanism combiner feeds both shared secrets into a cryptographic hash or key derivation function instead of simply joining them together.',
      'To defend against chosen ciphertext attacks, where an attacker submits modified encrypted messages, generic combiners also hash each ciphertext and a protocol-specific context string.',
      'The IETF X-Wing draft combines ML-KEM-768 and X25519 by hashing both shared secrets, the X25519 ciphertext, the X25519 public key, and a fixed label with SHA3-256.',
      'X-Wing stays secure against chosen ciphertext attacks if SHA3 holds and either X25519 or ML-KEM-768 remains unbroken, though other KEMs generally still need their ciphertexts hashed.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'kem-like-ml-kem-differ-from-public',
    question:
      'How does a KEM like ML-KEM differ from public-key encryption and Diffie-Hellman APIs?',
    answer: [
      'Unlike public-key encryption that encrypts caller data directly, a key-encapsulation mechanism (KEM) like ML-KEM generates a fresh shared secret key and ciphertext.',
      'Encapsulation takes the recipient public key to produce a shared secret key and ciphertext, while decapsulation uses the private key and ciphertext to recover that key.',
      'NIST notes that a secure KEM can replace Diffie-Hellman in most common uses, although static-static key exchange between two fixed keys remains difficult with post-quantum methods.',
      'To encrypt arbitrary application data, Hybrid Public Key Encryption (HPKE) combines a KEM with a key derivation function (KDF) and authenticated encryption with additional data (AEAD).',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'deterministic-hedged-signing-work-ml-dsa-default',
    question:
      'How do deterministic and hedged signing work in ML-DSA, and which should be the default?',
    answer: [
      'NIST FIPS 204 specifies hedged signing as the default for ML-DSA, combining fresh signing randomness with a precomputed random value from the private key and the message.',
      'In hedged mode, fresh randomness helps mitigate side-channel attacks, which leak secrets during signing, while precomputed randomness protects against flaws in the random number generator.',
      'Deterministic mode omits fresh randomness when none is available, but NIST warns this makes side-channel attacks, especially fault attacks that disrupt signing, harder to mitigate.',
      'FIPS 204 notes that implementing only the hedged variant guarantees interoperability because the same verification algorithm verifies signatures from either mode.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'dangerous-seed-reuse-weak-rngs-fault-injection',
    question:
      'How dangerous are seed reuse, weak RNGs, and fault injection in ML-DSA versus ECDSA?',
    answer: [
      'During signing, ML-DSA tolerates weak random number generators far better than ECDSA, because its default hedged mode also uses precomputed randomness from the private key.',
      'Unlike ECDSA, where even slight bias in the per-signature random number allows attacks, hedged ML-DSA falls back to deterministic signing when the generator supplies only zeros.',
      'Deterministic ML-DSA is still vulnerable to fault injection, hardware glitches during signing, which can expose the private key when an attacker compares normal and faulted signatures.',
      'Researchers also showed that fault attacks can recover keys even from hedged ML-DSA by mathematically correcting faulty signatures after signing.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'teams-pick-ml-kem-768-ml-kem',
    question: 'Should teams pick ML-KEM-768 or ML-KEM-1024 given the size and CPU trade-offs?',
    answer: [
      'NIST recommends ML-KEM-768 as the default parameter set because it gives a large security margin at a reasonable performance cost, reserving ML-KEM-1024 for higher security needs.',
      'ML-KEM-768 targets AES-192 security with 1,184-byte public keys and 1,088-byte ciphertexts (encrypted key payloads), while ML-KEM-1024 targets AES-256 security with 1,568-byte keys and ciphertexts.',
      'Cloudflare benchmarks indicate that ML-KEM-768 runs roughly 29,000 client and 45,000 server operations per second, while ML-KEM-1024 drops to about 20,000 client and 30,000 server operations.',
      'Cloudflare notes that even ML-KEM-1024 is typically faster on CPUs than classical X25519, so the main extra cost is larger keys and ciphertexts over the network.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'teams-choose-ml-dsa-slh-dsa-fn',
    question:
      'How should teams choose between ML-DSA, SLH-DSA, and FN-DSA for code signing and X.509 certificates?',
    answer: [
      'ML-DSA is the default choice for both X.509 certificates and general code signing, because it is already standardized and balances security with speed.',
      'SLH-DSA is also standardized and relies on hash functions rather than lattices, fitting firmware or software signing where its larger, slower signatures are not a bottleneck.',
      'FN-DSA, derived from Falcon, remains in development at NIST as FIPS 206, so it is not yet an approved standard for production deployments.',
      'Cloudflare notes that FN-DSA offers smaller keys and signatures than ML-DSA, but its floating-point math is hard to implement safely, leaving ML-DSA as the default pick.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'x-509-certificates-certificate-chains-change-post',
    question:
      'How do X.509 certificates and certificate chains change with post-quantum signatures?',
    answer: [
      'Post-quantum X.509 certificates keep the same certificate structure, but much larger public keys and signatures across leaf and intermediate certificates add heavy bandwidth overhead.',
      'IETF standards define pure ML-DSA certificates in RFC 9881 and composite certificates in RFC 10073 that combine ML-DSA with a classical algorithm into one signature.',
      'Composite certificates do not provide backwards compatibility with legacy software or trust stores, because only upgraded verifiers recognize their new algorithm identifiers.',
      'Google states that Chrome has no immediate plan to add post-quantum X.509 roots, instead developing Merkle Tree Certificates that replace heavy signature chains with compact proofs.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'upgrading-tls-library-later-make-system-quantum',
    question: 'Can upgrading a TLS library later make a system quantum-safe?',
    answer: [
      'No, upgrading a Transport Layer Security (TLS) library later leaves recorded traffic exposed to harvest now, decrypt later attacks once quantum computers mature.',
      'The National Institute of Standards and Technology (NIST) reports that integrating new cryptographic standards across products and infrastructure takes 10 to 20 years.',
      'NIST states that public key infrastructure (PKI), the systems managing digital certificates, must also be updated to issue, distribute, manage, and sign post-quantum certificates and revocation status.',
      'NIST adds that applications must be modified for larger key sizes, performance shifts, and protocol compatibility, requiring code refactoring and extensive testing.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'post-quantum-cryptography-change-application-code-using',
    question:
      'What does post-quantum cryptography change in application code using TLS and crypto libraries?',
    answer: [
      'Symmetric encryption such as Advanced Encryption Standard (AES) stays unchanged, while code handling public keys, signatures, or key exchange needs refactoring and testing.',
      'Code calling key exchange directly shifts to key encapsulation mechanisms (KEMs), where one side encapsulates a shared key and the other decapsulates the ciphertext.',
      'Much larger post-quantum keys and signatures inflate handshake packet sizes, impact network performance, and require adjusting code for key sizes and protocol compatibility.',
      'The UK National Cyber Security Centre (NCSC) states that testing needs to cover both library integration in individual systems and interoperability with other services.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'aws-kms-azure-key-vault-google-cloud',
    question:
      'Do AWS KMS, Azure Key Vault, Google Cloud KMS, and hardware HSMs support post-quantum signing APIs?',
    answer: [
      'AWS states that AWS Key Management Service (AWS KMS) supports Module-Lattice Digital Signature Algorithm (ML-DSA) signing keys and Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) keys.',
      'Google Cloud states that Cloud KMS supports software-protected ML-DSA and Stateless Hash-Based Digital Signature Algorithm (SLH-DSA) signing keys.',
      'Microsoft lists only RSA, elliptic curve, and symmetric keys for Azure Key Vault and Managed Hardware Security Module (HSM), without post-quantum signing.',
      'Thales states that Luna HSM firmware 7.9.0 supports ML-DSA and ML-KEM, while Entrust states that nShield Security World v13.9 adds SLH-DSA and pre-hashed ML-DSA.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'happens-software-update-pipelines-code-signing-keys',
    question:
      'What happens to software update pipelines and code-signing keys if migration waits too long?',
    answer: [
      'Delaying migration risks attackers recovering private signing keys with future quantum computers, defeating signature authenticity and letting malicious software updates pass verification.',
      'The National Institute of Standards and Technology (NIST) notes that signature verification code on some devices cannot be updated after manufacture, leaving long-lived hardware trusting vulnerable keys.',
      'Waiting also risks compliance and ecosystem breakage because NIST plans to deprecate quantum-vulnerable public-key cryptography after 2030 and disallow its use under NIST standards after 2035.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'plain-english-post-quantum-cryptography-actually-change',
    question:
      'In plain English, what does post-quantum cryptography actually change for an ordinary web developer?',
    answer: [
      'Browsers, cloud platforms, and routine software updates handle much of post-quantum HTTPS encryption automatically, while developers manage origin servers, custom code, and application tokens.',
      'Cloudflare explains that symmetric ciphers encrypting web traffic are already quantum-resistant, and modern browsers and proxies negotiate post-quantum key agreement over TLS 1.3 (HTTPS encryption).',
      'Cloudflare notes that origin servers only gain post-quantum encryption when upgraded to support it, and JSON Web Token (JWT) signatures are separate from TLS protection.',
      'The UK NCSC states that commodity platforms will likely receive upgrades from their service provider, whereas custom or specialised software requires identifying and deploying post-quantum updates.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'draft-kyber-dilithium-libraries-not-wire-compatible',
    question:
      'Why are draft Kyber and Dilithium libraries not wire-compatible with final FIPS 203 ML-KEM and FIPS 204 ML-DSA?',
    answer: [
      'Pre-standard Kyber and Dilithium libraries are not wire-compatible with final FIPS 203 (ML-KEM) or FIPS 204 (ML-DSA) servers because NIST changed key internals and protocol identifiers.',
      'In FIPS 203, NIST added domain separation (tagging inputs so keys cannot cross security levels) and explicit input checks absent from Round 3 Kyber.',
      'In FIPS 204, NIST added domain separation between direct and pre-hashed signing and restored a malformed-hint check, making Dilithium incompatible with final ML-DSA.',
      'RFC 10024 obsoleted draft Kyber TLS codepoints (group IDs) for new ML-KEM values, and RFC 9881 requires dedicated object identifiers (OIDs) for ML-DSA certificates.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'harvest-now-decrypt-later-matter-app-only',
    question:
      'Does harvest-now, decrypt-later matter if an app only uses short-lived session tokens and routine API calls?',
    answer: [
      'Short-lived session tokens alone carry lower harvest-now, decrypt-later risk, because OWASP notes that confidentiality for data with a short sensitivity lifetime can follow later.',
      'Google Cloud explains that breaking a recorded Transport Layer Security (TLS) handshake reveals the session keys and exposes all application traffic inside that connection in plaintext.',
      'OWASP warns that updating encryption later cannot protect copies of long-lived confidential data that an adversary has already collected over exposed connections.',
      'The UK National Cyber Security Centre advises prioritizing systems that process business and personally sensitive data or manage critical communications and systems.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'internal-microservices-still-need-post-quantum-cryptography',
    question:
      'Why do internal microservices still need post-quantum cryptography if a cloud load balancer terminates TLS?',
    answer: [
      'Terminating Transport Layer Security (TLS) at a cloud load balancer only protects the outer hop, because Google Cloud documents that post-quantum key exchange covers only frontend connections.',
      'OWASP advises mapping every transport connection separately, including gateway-to-application hops, tracing how stored data encryption keys are protected, and inventorying signature verifiers as well as signers.',
      'Cloudflare documents that JSON Web Token (JWT) signatures are separate from TLS, requiring compatible post-quantum verifiers and handling larger token sizes.',
      'AWS advises using post-quantum TLS to protect requests to its Key Management Service (KMS), which many organizations use to sign applications and other artifacts.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'internal-service-service-apis-behind-vpc-need',
    question:
      'Do internal service-to-service APIs behind a VPC need post-quantum encryption, or is public-facing TLS enough?',
    answer: [
      'Public-facing Transport Layer Security (TLS) comes first, yet internal service-to-service traffic behind a Virtual Private Cloud (VPC) still needs post-quantum planning.',
      'OWASP advises prioritizing exposed connections carrying long-lived confidential data first, while still mapping every internal transport connection separately, including hops from a gateway to an application.',
      'Google Cloud explains that encrypting and mutually authenticating all communications between workloads helps mitigate insider threats and fits Zero Trust security principles.',
      'Google Cloud already uses post-quantum confidentiality in its internal traffic protocol, and AWS added post-quantum key exchanges to Site-to-Site Virtual Private Network (VPN) tunnels connecting private resources.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'database-schema-wire-protocol-changes-needed-kilobyte',
    question:
      'What database schema and wire-protocol changes are needed for kilobyte-sized post-quantum keys and signatures?',
    answer: [
      'Database schemas need wider variable-length columns and indexing reviews, while wire protocols need larger header budgets, streaming reassembly, and no fixed-size frames.',
      'Microsoft explains that columns like binary(64) or varbinary(128) cannot hold 2,420- to 4,627-byte post-quantum ML-DSA signatures, and larger signatures can require large-object storage that limits indexing.',
      'Microsoft notes that browsers drop cookies over 4,096 bytes and proxies cap request lines near 8 kilobytes, so engineers should keep large signatures out of cookies and headers.',
      'Microsoft also advises replacing fixed-size buffers and single-packet assumptions with length-aware, bounded processing and streaming reassembly across parsers, queues, and serialization schemas.',
    ],
  },
]
