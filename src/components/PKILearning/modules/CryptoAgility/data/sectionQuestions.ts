// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'abstraction',
    id: 'bouncy-castles-cryptoservicesregistrar-constraint-checker-ca',
    question:
      "How does Bouncy Castle's CryptoServicesRegistrar constraint checker catch deprecated algorithms in Java?",
    answer: [
      "Bouncy Castle's CryptoServicesRegistrar lets Java applications enforce runtime cryptographic rules that log or block deprecated algorithms and weak key sizes.",
      'Bouncy Castle documents that CryptoServicesRegistrar.checkConstraints verifies each cryptographic service against current constraints and throws a CryptoServiceConstraintsException when a service violates them.',
      "Bouncy Castle's constraints package limits cryptographic primitives, or basic operations, by key size, allowlist, or purpose, and includes a LoggingConstraint that logs checked services without blocking.",
      "Bouncy Castle's QuantumVulnerableConstraint follows NIST IR 8547 by logging quantum-vulnerable public-key algorithms after deprecation and refusing them after disallowance, except for legacy verification and decryption.",
    ],
  },
  {
    section: 'abstraction',
    id: 'application-designed-so-algorithms-swapped-through-configura',
    question:
      'How can an application be designed so algorithms can be swapped through configuration?',
    answer: [
      'Applications can swap algorithms through configuration by separating cryptographic code behind an interface, avoiding fixed size assumptions, tagging encrypted data, and using secure transition mechanisms.',
      'NIST CSWP 39-upd1 states that a cryptographic application programming interface (API) separates application code from algorithm implementations, letting administrators allow or disallow algorithms through policy.',
      'NIST CSWP 39-upd1 advises avoiding algorithm-specific assumptions so interfaces, buffers, memory, and storage can handle varying key and parameter sizes across algorithms.',
      'Amazon Web Services stores key and algorithm metadata inside symmetric ciphertext, or encrypted data, while NIST CSWP 39-upd1 notes configuration switches need secure transition mechanisms.',
    ],
  },
  {
    section: 'abstraction',
    id: 'premises-pkcs-11-hsms-add-post-quantum',
    question:
      'Can on-premises PKCS#11 HSMs add post-quantum cryptography via firmware, or do older models hit hardware limits?',
    answer: [
      'Some hardware security modules (HSMs) can add post-quantum algorithms through firmware updates, while older models may need replacement because of chip and capacity limits.',
      'OASIS PKCS#11 version 3.2, the standard cryptographic hardware interface, adds post-quantum mechanisms for ML-DSA digital signatures and ML-KEM key encapsulation, which establishes a shared secret key.',
      'NIST IR 8547 states that hardware modules must be upgraded or redesigned because post-quantum algorithms often have larger key sizes and different computational requirements.',
      'NIST CSWP 39-upd1 explains that functions built into an integrated circuit chip cannot change after manufacture, hardware capacity limits multiple algorithms, and end-of-life systems require replacement.',
    ],
  },
  {
    section: 'abstraction',
    id: 'google-tink-keyset-rotations-upgrade-algorithms-without',
    question:
      'How do Google Tink keyset rotations upgrade algorithms without changing Java application code?',
    answer: [
      'Google Tink separates Java application code from specific algorithms by exposing high-level primitive interfaces, such as authenticated encryption, through a keyset handle that wraps multiple keys.',
      'Google documents that all keys in a keyset implement the same primitive but can use different algorithm types, such as AES-GCM and XChaCha20-Poly1305.',
      'Google Tink encrypts or signs new data with one designated primary key while retaining older keys in the keyset to decrypt existing ciphertexts.',
      'Google specifies adding the new algorithm key first, rolling out the updated keyset to all binaries, and then promoting that key to primary.',
    ],
  },
  {
    section: 'abstraction',
    id: 'long-term-java-crypto-agility-teams-use',
    question:
      'For long-term Java crypto agility, should teams use standard JCA providers or Google Tink?',
    answer: [
      'The choice depends on whether a Java team needs broad hardware and federal compliance support or simpler interfaces with built-in key rotation.',
      'Oracle Java Cryptography Architecture (JCA) supports transparent provider updates, certified implementations, and hardware tokens through its PKCS#11 bridge without changing application code.',
      'However, Oracle warns that selecting the wrong tool or algorithm causes security problems, whereas Google Tink adds safety protections and built-in keysets on top.',
      'Google states that Tink itself is not FIPS 140-2 validated, and that its FIPS-only mode is currently supported only in the C++ version.',
    ],
  },
  {
    section: 'abstraction',
    id: 'primitive-based-libraries-hide-algorithm-names-without',
    question:
      'How do primitive-based libraries hide algorithm names without hiding security-critical parameters like nonces?',
    answer: [
      'Primitive-based libraries let callers request a security goal, such as authenticated encryption, while binding algorithm choice and parameters inside key objects or fixed constructions.',
      'Google states that each Tink key stores both key material and all algorithm parameters, leaving no room for callers to pass mismatched modes or encodings.',
      'Google also prevents reusing a nonce, a number used once per encryption, by blocking caller input and generating a random nonce internally.',
      'Libsodium fixes the cipher and tag algorithms in its secretbox interface while requiring callers to pass a fresh nonce never reused with the same key.',
    ],
  },
  {
    section: 'abstraction',
    id: 'multi-cloud-system-stay-crypto-agile-cloud',
    question:
      'How can a multi-cloud system stay crypto-agile when cloud KMS providers adopt new algorithms at different speeds?',
    answer: [
      'Organizations can stay agile across clouds by placing a cryptographic application programming interface (API) between applications and the algorithm implementations that each cloud service provides.',
      'Teams also use envelope encryption, which encrypts data locally with a data key and wraps that key in a cloud service, decoupling local data ciphers.',
      'Amazon Web Services states that its Encryption SDK can wrap data keys under an AWS KMS key and an on-premises hardware security module (HSM) for portability.',
      'AWS and Google Cloud also support external key managers, while Microsoft Azure Key Vault supports importing HSM keys, though supported key types vary.',
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'you-design-algorithm-agility-constrained-iot-microcontroller',
    question: 'How do you design algorithm agility on constrained IoT microcontrollers?',
    answer: [
      'Constrained microcontrollers typically fix a minimal set of algorithms at compile time instead of loading new cryptographic modules dynamically at runtime.',
      'NIST CSWP 39 notes that embedded operating systems choose this minimal algorithm set for memory and timing limits, and plan how to update cryptographic code.',
      'IETF RFC 9019 describes unattended firmware updates and designs that can keep the old firmware image as a backup in case a new image fails.',
      'To rotate signing keys safely, IETF RFC 9124 advises using delegated update keys under a trust anchor, the core public key that verifies updates.',
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'cryptographic-agility-apply-hardware-chips-smart-cards',
    question: 'Does cryptographic agility apply to hardware chips and smart cards?',
    answer: [
      'Cryptographic agility applies to hardware, firmware, and software alike, though replacing algorithms is much harder in chips and smart cards than in software.',
      'NIST CSWP 39 explains that functions built directly into an integrated circuit cannot change after manufacture, unlike field-programmable gate arrays, which are chips reconfigurable after deployment.',
      'For dedicated cryptographic chips such as removable smart cards and embedded security modules, changing algorithms often requires replacing the card or upgrading the entire device.',
      "IETF RFC 7696 adds that many tiny devices cannot update firmware at all, so NIST advises using conservative algorithms that remain secure over the hardware's lifetime.",
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'jwt-algorithm-flexibility-lead-bugs-like-alg',
    question: 'Why did JWT algorithm flexibility lead to bugs like alg:none?',
    answer: [
      'JSON Web Tokens carry an alg header field to name the signing algorithm for agility, and flawed libraries trusted that untrusted header during verification.',
      'IETF RFC 8725 explains that attackers could set the header to none, causing vulnerable libraries to accept the token without checking any signature.',
      "Attackers could also switch RS256 to HS256, tricking libraries into treating the server's public RSA key as a shared secret for symmetric message authentication.",
      'To prevent this, RFC 8725 requires libraries to accept only caller-specified algorithms, reject all others, and enforce that each key works with only one algorithm.',
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'breaks-real-systems-post-quantum-keys-signatures',
    question:
      'What breaks in real systems when post-quantum keys and signatures are much larger than RSA or ECC?',
    answer: [
      'Larger post-quantum keys and signatures break network handshakes, fixed memory buffers, browser cookies, and constrained wireless links that expect small values.',
      'Cloudflare reports that larger TLS handshake messages split across two packets, causing some intermediate network devices to drop connections and breaking small fixed buffers.',
      'For web logins, researchers measured post-quantum identity tokens above the 4,096-byte cookie size browsers must support, while larger access tokens face proxy header limits.',
      'IETF guidance adds that IKEv2, a VPN key exchange protocol, cannot use its own fragmentation in the first exchange, while small-frame wireless links suffer extra latency and loss.',
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'manufacturers-handle-cryptographic-agility-medical-devices-f',
    question:
      'How do manufacturers handle cryptographic agility in medical devices and factory sensors lasting twenty years?',
    answer: [
      'Manufacturers can prepare twenty-year devices by sizing hardware up front, using post-quantum signed firmware updates, choosing conservative algorithms, and adding external cryptographic gateways.',
      'IETF guidance recommends sizing memory, storage, and processing power during initial hardware design so devices can handle larger post-quantum keys and future parameter changes.',
      'IETF guidance also notes that deployed constrained devices need periodic firmware updates verified by post-quantum digital signatures to introduce new algorithms safely.',
      'When embedded hardware cannot be updated over a twenty-year operational lifespan, NIST recommends conservative upfront algorithms or external crypto gateways that wrap legacy traffic.',
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'cryptographic-agility-measured-engineering-metrics-instead-s',
    question:
      'How can cryptographic agility be measured with engineering metrics instead of subjective maturity questionnaires?',
    answer: [
      'Engineering teams can measure cryptographic agility through algorithm rotation time, code coupling assessments, and continuous operational swap tests rather than subjective questionnaires.',
      'Research published in 2026 proposes rotation time, meaning how quickly a system can replace a vulnerable algorithm, as a quantitative metric linked to risk tolerance.',
      'IBM Research Europe introduces a component assessment framework measuring seven technical dimensions, including how tightly application code depends on specific algorithms and actual migration enablers.',
      'NIST also specifies at repeatable maturity that organizations continuously test agility practices to measure real operational impact, and Fraunhofer SIT researchers recommend concrete, testable indicators.',
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'universal-cryptographic-agility-realistic-industrial-ot-embe',
    question:
      'Is universal cryptographic agility realistic for industrial OT and embedded hardware, or is being unagile sometimes safer?',
    answer: [
      'Universal runtime agility is often unrealistic for industrial operational technology (OT) and embedded hardware, where fixing algorithms and adding external protections can be safer.',
      'NIST explains that embedded real-time operating systems typically include only a minimal algorithm set fixed at compile time, without dynamic module loading after deployment.',
      'NIST also warns that adding cryptographic agility increases system complexity and expands attack surfaces, creating risks such as downgrade attacks and extra software vulnerabilities.',
      'For non-updatable hardware or twenty-year legacy OT devices, NIST recommends conservative long-lived algorithms upfront or compensating controls like external crypto gateways that encapsulate vulnerable traffic.',
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'versioned-protocols-like-wireguard-safer-flexible-cipher',
    question:
      'Are versioned protocols like WireGuard safer than flexible cipher negotiation like TLS?',
    answer: [
      'Both approaches address different risks, because versioned protocols reduce negotiation bugs while flexible cipher negotiation eases gradual interoperability across diverse systems.',
      "WireGuard's designer explains that WireGuard intentionally lacks cipher agility because negotiation increases complexity monumentally, though fixing a broken primitive requires updating every endpoint.",
      'IETF RFC 7696 warns complex negotiation enables downgrade attacks (forcing weaker algorithms), yet fixed versioned suites require specifying, implementing, and deploying a new protocol version.',
      'NIST CSWP 39 notes widely deployed protocols like Transport Layer Security (TLS) use authenticated cipher negotiation to add new algorithms and retire vulnerable ones across diverse systems.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'cryptographic-agility-different-from-automated-key-certifica',
    question: 'How is cryptographic agility different from automated key and certificate rotation?',
    answer: [
      'Key rotation replaces an existing key or certificate with a new one, whereas cryptographic agility replaces the underlying cryptographic algorithms, protocols, and implementations.',
      'The UK National Cyber Security Centre explains that cryptographic agility includes adopting new algorithms not considered at deployment and retiring weaker ones without disrupting operations.',
      'NIST CSWP 39 adds that agility requires interfaces, buffers, memory, and storage that handle varying key and parameter sizes across software libraries and hardware accelerators.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'cryptographic-agility-real-engineering-discipline-vendor-mar',
    question: 'Is cryptographic agility a real engineering discipline or vendor marketing hype?',
    answer: [
      'Cryptographic agility is a real engineering discipline, not a quick fix or binary feature that a single public key infrastructure or discovery tool provides.',
      'NIST describes cryptographic agility as a cross-disciplinary systems approach spanning protocols, software, hardware, firmware, and enterprise infrastructure across many technical and executive roles.',
      'The UK National Cyber Security Centre states that cryptographic agility sits on a spectrum and requires maintaining cryptographic architecture alongside other parts of a system.',
      'NIST adds that automated discovery and remediation tools are only one piece alongside continuous testing of cryptographic agility practices in operational processes.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'upgrading-openssl-3-5-automatically-make-software',
    question: 'Does upgrading to OpenSSL 3.5 automatically make software crypto-agile?',
    answer: [
      'No, upgrading to OpenSSL 3.5 does not automatically make software crypto-agile, because applications still need compatible interface calls and provider configuration.',
      'OpenSSL states that OpenSSL 3.5 adds post-quantum algorithms and exposes provider implementations, which are pluggable algorithm modules, only through high-level EVP (Envelope) interfaces.',
      'OpenSSL warns that deprecated low-level interfaces, engines, and custom method overrides cannot access providers and can bypass provider selection and configuration.',
      'OpenSSL also notes that older implicit fetching calls like EVP_sha256() use default search criteria, whereas explicit fetching lets applications select provider implementations using property queries.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'nist-split-cryptographic-agility-into-protocol-system',
    question:
      'Why does NIST split cryptographic agility into protocol, system, and enterprise levels?',
    answer: [
      'NIST splits cryptographic agility into protocol, system, and enterprise contexts because its exact meaning and required mechanisms depend on each technical and organizational layer.',
      'At the protocol level, NIST defines agility as maintaining interoperability while introducing new cryptographic algorithms and preventing the use of vulnerable ones.',
      'At the system level, NIST focuses on adopting new algorithms and stopping vulnerable ones in applications without disrupting the running system.',
      'At the enterprise level, NIST emphasizes transitioning infrastructure rapidly without major changes or unnecessary disruptions, requiring coordination across protocol designers, developers, architects, and executives.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'keep-cryptographic-agility-after-migrating-nist-post',
    question: 'Why keep cryptographic agility after migrating to NIST post-quantum algorithms?',
    answer: [
      'NIST states that migrating to post-quantum cryptography, meaning algorithms built to resist quantum computers, will certainly not be the last replacement required.',
      'Computing power and code-breaking techniques keep advancing, so RFC 7696 warns protocol designers to assume any algorithm will eventually become obsolete.',
      "NIST adds that implementation flaws, algorithm weaknesses, and changing regulations can all force quick replacements during a system's lifetime.",
      'To control complexity, NIST recommends removing disallowed algorithms and periodically pruning unused options so fewer potential points of entry remain for attackers.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'supporting-multiple-algorithms-enable-downgrade-attacks-prot',
    question:
      'How does supporting multiple algorithms enable downgrade attacks, and how do protocols prevent them?',
    answer: [
      'Supporting many algorithms leaves weaker ciphers available and makes negotiation more complex, which RFC 7696 warns creates opportunities for downgrade attacks.',
      'NIST explains that without integrity protection during negotiation, an attacker can influence the selection and force peers onto a vulnerable set of algorithms.',
      'In Transport Layer Security (TLS) 1.3, RFC 9846 prevents downgrades with a Message Authentication Code (MAC) over the entire handshake and, where present, a signature.',
      'RFC 9846 also embeds special bytes in server random values to detect version downgrades, while NIST recommends prohibiting and removing disallowed algorithms.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'servers-negotiate-new-algorithm-without-breaking-older',
    question: 'How do servers negotiate a new algorithm without breaking older clients?',
    answer: [
      'Peers adopt new algorithms without breaking older clients through capability negotiation, where protocols select the best option both sides support and their policies allow.',
      'In Transport Layer Security (TLS) 1.3, RFC 9846 specifies that a client sends an opening ClientHello message listing its supported versions, algorithm pairs, and ordered key exchange groups.',
      'The server selects matching parameters in its ServerHello reply, or sends a HelloRetryRequest asking the client to restart with a mutually supported key exchange share.',
      'When an older client omits the supported_versions extension, RFC 9846 requires the server to fall back to the older version unless the server only supports newer versions.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'difference-protocol-level-negotiation-agility-application-le',
    question:
      'What is the difference between protocol-level negotiation agility and application-level cryptographic agility?',
    answer: [
      'Protocol-level agility lets communicating peers dynamically negotiate a shared cipher suite, meaning a set of cryptographic algorithms, while maintaining interoperability and blocking vulnerable options.',
      'Application-level agility instead separates application logic from algorithm code through a cryptographic application programming interface (API), letting systems swap algorithms and enforce security policies through configuration.',
      'NIST notes that replacing encryption or signature algorithms also requires mechanisms to handle encrypted data at rest and already signed documents.',
      'For example, NIST explains that an application policy can block a disallowed cipher for new encryption while still allowing decryption of existing stored files.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'tls-1-3-hybrid-key-exchange-work',
    question: 'How does TLS 1.3 hybrid key exchange work if the server lacks ML-KEM?',
    answer: [
      'When a server or load balancer lacks ML-KEM, a post-quantum key agreement method, TLS 1.3 falls back to classical key exchange if the client allows it.',
      'In its opening message, the client lists both hybrid and classical options, such as SecP256r1MLKEM768 and secp256r1, inside its supported_groups preference list.',
      'If the client also sends a classical key share up front for backward compatibility, the server selects that classical algorithm and replies immediately.',
      'If the client sent only a hybrid share, the server sends a HelloRetryRequest retry message naming a classical group, and the client sends that key share.',
    ],
  },
  {
    section: 'what-is-crypto-agility',
    id: 'cryptographic-agility-urgent-now-after-decades-stable',
    question: 'Why is cryptographic agility urgent now after decades of stable encryption?',
    answer: [
      "Future quantum computers threaten today's public-key cryptography, which has protected communication links and devices for decades, creating urgent pressure to swap algorithms without disrupting operations.",
      'Attackers can also record encrypted traffic today and decrypt it later once quantum computers arrive, a threat known as harvest-now-decrypt-later.',
      'NIST notes that moving to post-quantum cryptography, meaning quantum-resistant algorithms, is much larger than past upgrades because all public-key algorithms need replacing rather than just one.',
      'Past algorithm changes also took decades because systems were hard to update, with NIST noting that moving from Triple DES to AES took 23 years.',
    ],
  },
  {
    section: 'abstraction',
    id: 'openssl-3-x-load-new-provider-from',
    question:
      'How does OpenSSL 3.x load a new provider from openssl.cnf without recompiling services?',
    answer: [
      'OpenSSL automatically loads its configuration file on startup through default initialization, letting services load a new provider, a plug-in algorithm module, without recompiling.',
      'Administrators can select the file with the OPENSSL_CONF environment variable, list the provider under providers, and set its shared library module path with activate = 1.',
      'OpenSSL warns that if you activate any other provider, you most probably need to activate the default provider explicitly too, or it becomes unavailable.',
      'In the alg_section block, default_properties sets a property query string, a filter rule telling OpenSSL which provider implementations applications should fetch by default.',
    ],
  },
  {
    section: 'abstraction',
    id: 'you-design-ciphertext-token-format-stays-decryptable',
    question:
      'How do you design a ciphertext or token format that stays decryptable after an algorithm switch?',
    answer: [
      'A long-lived ciphertext, or encrypted data block, can start with a header storing the format version, algorithm identifier, and encrypted data key alongside the payload.',
      "Google's Tink library prepends a five-byte output prefix with a version byte and key identifier, letting a keyset, a collection of keys, pick the right decryption key.",
      'OWASP notes two ways to handle existing records after a switch: decrypt and re-encrypt them under the new key, or tag each item with its key identifier.',
      'Retaining retired keys and older decryption paths lets applications read legacy records and backups while encrypting new data with the replacement key.',
    ],
  },
  {
    section: 'cbom',
    id: 'standard-format-tools-export-cryptographic-inventory',
    question: 'Which standard format should tools export a cryptographic inventory in?',
    answer: [
      'OWASP CycloneDX 1.6 or later, standardized by Ecma International as ECMA-424, is the open standard format with native Cryptography Bill of Materials (CBOM) support.',
      'OWASP introduced CBOM in CycloneDX 1.6 to inventory algorithms, keys, certificates, and their software component relationships in a machine-readable JSON format.',
      'CycloneDX 1.7, published as ECMA-424 second edition in December 2025, adds standardized lists of cryptographic algorithm families and elliptic curves for consistent reporting across tools.',
      "By contrast, the Linux Foundation's SPDX 3.0.1 specification defines profiles for software, security, licensing, build, AI, and datasets, without a dedicated cryptographic asset profile.",
    ],
  },
  {
    section: 'cbom',
    id: 'automated-discovery-tools-find-hardcoded-encryption-compiled',
    question:
      'How do automated discovery tools find hardcoded encryption in compiled apps and network traffic?',
    answer: [
      'Automated discovery tools combine binary scanning, runtime instrumentation, and passive network traffic capture to locate encryption inside compiled programs and live connections.',
      'In compiled binaries (machine code without source files), scanners look for operating system cryptographic calls, library imports, dedicated processor instructions, fixed constants, and lookup tables.',
      'Dynamic runtime tools instrument running programs to log cryptographic library calls and parameter values while the application executes.',
      'Passive network discovery mirrors live packets or reads saved traffic captures to inspect TLS (encrypted web transport) Client Hello messages, server responses, and certificates.',
    ],
  },
  {
    section: 'cbom',
    id: 'automated-cbom-scanners-miss-statically-linked-libraries',
    question:
      'Why do automated CBOM scanners miss statically linked libraries, custom wrappers, and vendor binaries?',
    answer: [
      'Automated CBOM (Cryptography Bill of Materials) scanners miss these targets when symbols, library names, or standard API (application programming interface) calls are absent or hidden.',
      'Once a binary is stripped and statically linked (libraries compiled directly into the executable), the symbols and library names that discovery tools read are gone.',
      'Static code scanners that match standard library calls or literal algorithm names also miss custom wrappers, homegrown implementations, and arguments computed at runtime.',
      'Unknown proprietary algorithms and obfuscated binaries can also evade scanners, so NIST demonstrates binary and runtime scanning, and CISA advises asking supply chain vendors.',
    ],
  },
  {
    section: 'cbom',
    id: 'cbom-different-from-vendor-sbom',
    question: 'How is a CBOM different from a vendor SBOM?',
    answer: [
      'An SBOM (Software Bill of Materials) lists software components and versions, while a CBOM (Cryptography Bill of Materials) extends it to describe cryptographic assets and dependencies.',
      'CISA calls an SBOM a nested ingredients list of software components, and OWASP notes it tracks first-party and third-party libraries, versions, and hierarchical relationships.',
      'OWASP states that a CBOM inventories specific algorithm variants, keys, certificates, and protocols, separating libraries that provide an algorithm from applications that actually use it.',
      'OWASP explains that CBOM data can live inside an existing SBOM or in a separate file linked to software components through BOM-Link references.',
    ],
  },
  {
    section: 'cbom',
    id: 'where-team-start-legacy-monorepo-has-shadow',
    question:
      'Where should a team start when a legacy monorepo has shadow crypto and hardcoded RSA calls?',
    answer: [
      'NIST and CISA advise starting with an automated cryptographic inventory across source code, libraries, and running systems, then prioritizing remediation by data criticality and risk.',
      'NIST SP 1800-38B demonstrates running static discovery tools inside continuous integration (automated build pipelines) so every build or pull request flags vulnerable cryptography automatically.',
      'NIST CSWP 39 notes that tightly embedded cryptography blocks agility, so applications should call cryptographic service providers through a standard cryptographic API (application programming interface).',
      'When legacy components cannot be refactored right away, NIST CSWP 39 describes adding a cryptographic gateway in front of them to centralize policy and algorithm updates.',
    ],
  },
  {
    section: 'industry-case-studies',
    id: 'much-handshake-latency-cpu-tcp-packet-fragmentation',
    question:
      'How much handshake latency, CPU, and TCP packet fragmentation does hybrid ML-KEM add on TLS edge proxies?',
    answer: [
      'Hybrid ML-KEM adds very little CPU work on optimized TLS edge proxies, but its larger opening message splits across multiple TCP packets.',
      'AWS reports that pairing classical X25519 with optimized ML-KEM-768 adds roughly 12 microseconds and 2.3 kilobytes to a TLS 1.3 handshake without meaningfully affecting throughput.',
      'Cloudflare reports that a ClientHello, the opening TLS handshake message, splits across TCP segments with post-quantum keys, which some legacy middleboxes or firewalls drop.',
      'Cloudflare also reports that avoiding an extra HelloRetryRequest retry round trip on post-quantum origin connections cut 90th-percentile tail latency by more than 150 milliseconds.',
    ],
  },
  {
    section: 'migration',
    id: 'company-own-cryptographic-agility-across-security-developers',
    question:
      'Who in a company should own cryptographic agility across security, IT, and developers?',
    answer: [
      'NIST recommends placing cryptographic agility, the ability to swap encryption algorithms quickly, inside existing corporate governance under a responsible official who leads and monitors progress.',
      'CISA, NSA, and NIST encourage forming a project management team with cybersecurity and privacy risk managers alongside technology procurement experts.',
      'NIST adds that enforcing cryptographic policy requires synchronizing decisions to retire older algorithms among cryptographers, developers, implementers, practitioners, and policymakers, with executive reporting.',
      'Microsoft governs its company-wide Quantum Safe Program through a leadership team with representatives from all major business groups, engineering divisions, and functions.',
    ],
  },
  {
    section: 'migration',
    id: 'team-run-safe-algorithm-swap-fire-drill',
    question: 'How can a team run a safe algorithm-swap fire drill without taking production down?',
    answer: [
      'Amazon Web Services recommends testing configuration changes in a staging environment, a non-production copy of live systems, before introducing them into production workloads.',
      'The Office of Management and Budget notes that realistic production tests can run alongside currently approved algorithms when guarded by monitoring and safeguards.',
      'Amazon Web Services rolls out breaking encryption changes one service endpoint at a time while monitoring live connections for older traffic.',
      'Cloudflare checks server compatibility with automated daily connection probes, while the UK National Cyber Security Centre advises verifying systems do not silently fall back.',
    ],
  },
  {
    section: 'migration',
    id: 'organizations-test-cryptographic-changes-external-partners-s',
    question:
      'How can organizations test cryptographic changes with external partners and supply-chain systems before cutover?',
    answer: [
      'The UK National Cyber Security Centre advises extending tests beyond individual systems to verify interoperability, meaning systems work together properly, with dependent external services.',
      'CISA, NSA, and NIST encourage engaging technology vendors early to review their migration roadmaps and timelines for testing and integrating new algorithms.',
      'Microsoft states that early outreach to customers and partners is essential so each partner can check its own readiness through scanning and testing.',
      'Microsoft and the UK National Cyber Security Centre recommend analyzing connection metrics to identify unready clients or partners before turning off older algorithms.',
    ],
  },
  {
    section: 'migration',
    id: 'usually-causes-production-outages-teams-turn-off',
    question:
      'What usually causes production outages when teams turn off an older cipher suite too aggressively?',
    answer: [
      'Outages happen when communicating systems no longer share a supported cipher suite, the agreed set of encryption algorithms, causing connections to fail.',
      'Microsoft reports that applications with encryption versions fixed in source code cannot negotiate newer protocols without code updates, while older operating systems have low support ceilings.',
      'Amazon Web Services long supported old versions of Transport Layer Security (TLS), the web encryption protocol, for older or hard to update clients such as embedded devices.',
      'Amazon Web Services also warns that monitoring can miss infrequent connections, so turning off older suites without phased rollouts and logging can break traffic.',
    ],
  },
  {
    section: 'migration',
    id: 'organizations-stay-agile-fips-140-3-module',
    question: 'How can organizations stay agile when FIPS 140-3 module validation is slow?',
    answer: [
      'Organizations can build modular architectures that let cryptographic algorithms be updated without overhauling the entire system, while testing candidate post-quantum implementations early.',
      "Teams can track upcoming modules on NIST's public Implementation Under Test and Modules In Process lists, though listing is voluntary and does not guarantee validation.",
      'NIST also accommodates hybrid key establishment, pairing classical and post-quantum methods, and dual signatures in FIPS 140 validation when combined with a NIST-approved scheme.',
      'In parallel, NIST is revising Cryptographic Module Validation Program, or CMVP, processes under Executive Order 14412 to speed up validation of post-quantum modules.',
    ],
  },
  {
    section: 'migration',
    id: 'fips-140-3-module-validation-affect-emergency',
    question:
      'How does FIPS 140-3 module validation affect emergency replacement of a broken algorithm?',
    answer: [
      'Modifying a FIPS 140-3 validated module, a module certified under the federal cryptographic standard, creates an unvalidated version because NIST only validates the exact tested configuration.',
      'Under FedRAMP rules for federal cloud services, even an allowed module update stream cannot cover a newly added algorithm that was never validated.',
      'When an urgent security fix is needed, NIST still recommends patching and states that each organization must decide under its own risk management policies.',
      'Vendors can then use expedited vulnerability revalidation or an Algorithm Transition submission to restore FIPS 140-3 validated status faster than a full validation.',
    ],
  },
  {
    section: 'migration',
    id: 'organizations-have-finish-complete-cryptographic-inventory-b',
    question:
      'Do organizations have to finish a complete cryptographic inventory before starting migration?',
    answer: [
      'No, the UK National Cyber Security Centre states that understanding each system matters more early on than cataloging every individual cryptographic item.',
      'The agency notes that migration phases are set out sequentially but are interrelated in practice, and it expects sensitive and critical systems to be prioritized.',
      'CISA, NSA, and NIST advise feeding inventory findings into risk assessments to prioritize early upgrades, while NIST notes that inventory, assessment, and migration steps repeat continuously.',
    ],
  },
  {
    section: 'migration',
    id: 'happens-old-encrypted-database-records-organization-switches',
    question:
      'What happens to old encrypted database records when an organization switches encryption algorithms?',
    answer: [
      'Google Cloud explains that rotating keys creates new active key versions, but does not automatically re-encrypt existing data or delete older key versions.',
      'OWASP describes two main strategies for old records: decrypting and re-encrypting data with the new key, or tagging each item with its key identifier for decryption.',
      'NIST notes that cryptographic policies can block new encryption under a retired algorithm while still allowing legacy decryption so older stored files remain readable during transition.',
      'Google Cloud also describes envelope encryption, which encrypts each data encryption key with a central key encryption key to make storing encrypted data at scale manageable.',
    ],
  },
  {
    section: 'migration',
    id: 'organization-measure-cryptographic-agility-report-progress-l',
    question:
      'How can an organization measure cryptographic agility and report progress to leadership?',
    answer: [
      'NIST advises measuring cryptographic agility by adapting an existing enterprise risk management framework into a tiered maturity model rather than using one rigid universal score.',
      'NIST highlights key performance indicators, which are measurable progress targets, tracking the time, cost, and ease of migrating algorithms across normal technology refresh cycles.',
      'The UK National Cyber Security Centre adds operational metrics such as counting how many software clients already use post-quantum cryptography and identifying those still lagging.',
      'At the highest maturity tier, NIST states that teams report these measurements to executives inside the organizational risk register, linked directly to financial and mission goals.',
    ],
  },
  {
    section: 'migration',
    id: 'where-mid-sized-company-start-not-know',
    question:
      'Where should a mid-sized company start when it does not know where its keys and algorithms live?',
    answer: [
      'The UK National Cyber Security Centre notes that small and medium-sized companies often use mainly standard commercial software and devices, which vendors should update for them.',
      'To uncover hidden cryptography without starting from scratch, CISA, NSA, and NIST advise connecting cryptographic discovery to existing IT asset, identity, and endpoint security inventories.',
      'Those agencies also advise asking technology vendors for lists of embedded cryptography inside purchased products, because discovery tools may not identify cryptography used internally.',
      "From there, CISA, NSA, and NIST recommend focusing first on externally exposed datasets and the systems moving the organization's most sensitive and critical data.",
    ],
  },
  {
    section: 'migration',
    id: 'organizations-prevent-configuration-drift-leaves-old-fallbac',
    question:
      'How can organizations prevent configuration drift that leaves old fallback ciphers enabled after migration?',
    answer: [
      'Organizations prevent configuration drift by removing disallowed algorithms after migration and automating cryptographic enforcement and monitoring across assets.',
      'NIST states that implementers should periodically review which cryptographic options are actually used and remove unused ones to keep the attack surface small.',
      'Amazon Web Services documents that AWS Config continuously evaluates resource configurations against policy rules, flags violations as noncompliant, and sends notifications.',
      'Amazon Web Services also notes that CloudTrail records show the Transport Layer Security (TLS) version and cipher suite used in service API calls, which can reveal old fallbacks.',
    ],
  },
  {
    section: 'migration',
    id: 'runtime-cryptographic-policy-engine-block-weak-algorithms',
    question:
      'How can a runtime cryptographic policy engine block weak algorithms without breaking legacy apps?',
    answer: [
      'Teams roll out cryptographic policies in phases by logging weak algorithm traffic, testing stricter rules in staging, and granting scoped exceptions for legacy applications.',
      'Microsoft recommends logging client cipher suites, which are named sets of algorithms, to measure weak Transport Layer Security (TLS) exposure before disabling old protocols in staging.',
      'Red Hat documents that its system-wide policies provide a stricter FUTURE level for testing, subpolicies to allow one legacy algorithm, and application opt-outs.',
      'Microsoft also documents that Azure Policy can switch rules between audit and deny effects and apply waiver exemptions that stop working once an expiration date is reached.',
    ],
  },
  {
    section: 'migration',
    id: 'shorter-47-day-tls-certificate-lifetimes-connect',
    question: 'How do shorter 47-day TLS certificate lifetimes connect to cryptographic agility?',
    answer: [
      'Shorter public Transport Layer Security (TLS) certificate lifetimes push organizations to automate certificate replacement, which builds the operational readiness needed to swap algorithms quickly.',
      'The CA/Browser Forum adopted a schedule reducing maximum public TLS certificate validity from 398 days to 47 days between March 2026 and March 2029.',
      "Let's Encrypt notes that manual renewal is not recommended because shorter lifetimes require renewing certificates much more frequently.",
      'The CA/Browser Forum expects these limits to strengthen automated lifecycle tools and help operators transition smoothly and swiftly between cryptographic algorithms when weaknesses appear.',
    ],
  },
  {
    section: 'migration',
    id: 'specific-rfp-questions-test-whether-vendor-product',
    question:
      'What specific RFP questions test whether a vendor product is genuinely crypto-agile?',
    answer: [
      'Buyers can ask vendors for a list of embedded cryptography, such as a Cryptography Bill of Materials cataloging algorithms, keys, and certificates.',
      'The Canadian Centre for Cyber Security advises asking whether admins can switch algorithms through configuration and how streamlined software or firmware updates work.',
      'NIST states that agile products must accommodate new algorithms and varying key and parameter sizes across user interfaces, programming interfaces, and hardware accelerators.',
      'CISA, NSA, and NIST advise checking vendor roadmaps for testing and integrating quantum-resistant algorithms across on-premises and cloud products, using validated modules.',
    ],
  },
  {
    section: 'migration',
    id: 'invest-cryptographic-agility-before-cryptographically-releva',
    question:
      'Why invest in cryptographic agility before a cryptographically relevant quantum computer exists?',
    answer: [
      'No, security agencies urge organizations to start preparing now because attackers can already collect encrypted data today to decrypt later.',
      'NIST notes that cryptographic transitions historically take decades, and the UK National Cyber Security Centre says migration spans multiple leadership cycles.',
      'The UK agency also sets a target route to full migration by 2035 and notes that many organizations will face regulatory requirements.',
      'Even without quantum computers, the Canadian Centre for Cyber Security notes that breakthroughs in research and computing can leave algorithms weaker than their intended design.',
    ],
  },
  {
    section: 'systems-security-engineering',
    id: 'making-every-cryptographic-choice-configurable-create-more',
    question:
      'Does making every cryptographic choice configurable create more complexity and risk than it solves?',
    answer: [
      'Yes, NIST and the Internet Engineering Task Force warn that supporting too many cryptographic options increases testing burdens, undiscovered bugs, and entry points for attackers.',
      'Complex negotiation between many choices can also enable downgrade attacks, where an attacker forces communicating systems to pick a weaker algorithm.',
      'RFC 7696 adds that excess options make proper configuration hard even for skilled administrators and keep weaker ciphers deployed far too long.',
      'Both documents advise bounding agility to a small set of required algorithms, avoiding unnecessary options, and removing disallowed or unused choices over time.',
    ],
  },
]
