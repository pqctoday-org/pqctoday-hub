// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'certificates',
    id: 'fips-140-3-validation-take-so-long',
    question: 'Why does FIPS 140-3 validation take so long for HSM firmware with ML-DSA?',
    answer: [
      'Adding ML-DSA, a post-quantum signature algorithm, to hardware security module firmware requires a new validation or revalidation under FIPS 140-3, the federal cryptographic module standard.',
      'Before federal review begins, an independent accredited laboratory tests the module against requirements that contain roughly 650 pairs of test and evidence items.',
      'After lab testing finishes, the submission enters the Cryptographic Module Validation Program review queue, where wait times previously exceeded two years.',
      'Even after recent queue reductions, NIST reported a 180 day review backlog in January 2026, showing how long federal validation queues can remain.',
    ],
  },
  {
    section: 'certificates',
    id: 'unvalidated-open-source-ml-kem-library-not',
    question:
      'Why does an unvalidated open-source ML-KEM library not count as FIPS 140-3 compliant, and how long does validation take?',
    answer: [
      'Federal agencies cannot treat an unvalidated open-source ML-KEM, or Module-Lattice-Based Key-Encapsulation Mechanism, library as compliant because NIST views non-validated cryptography as unprotected plaintext.',
      'Under FIPS 140-3, the federal cryptographic module standard, validation requires a defined cryptographic boundary covering the specific software components tested and verified for integrity.',
      'First, an accredited testing laboratory runs conformance tests on the library and submits a complete test package to the Cryptographic Module Validation Program.',
      'After lab testing ends, NIST review adds many months, with a 180 day backlog in January 2026 after earlier queues exceeded two years.',
    ],
  },
  {
    section: 'certificates',
    id: 'coding-bugs-side-channel-leaks-still-break',
    question:
      'Why can coding bugs or side-channel leaks still break a product or early library using standardized post-quantum math?',
    answer: [
      'Standardized post-quantum math only protects real systems when the code is built safely, because implementation mistakes can create security vulnerabilities without breaking the underlying math.',
      'A side-channel leak, which reveals secret data through timing, power use, or electromagnetic and acoustic emissions, can let an attacker extract keys without breaking the math.',
      'For example, KyberSlash showed that several early Kyber software libraries leaked secret keys through timing because processor division instructions took variable cycles depending on secret inputs.',
      'NIST therefore emphasizes constant-time implementations, memory protection, and formal testing through its algorithm and module validation programs rather than relying on mathematical standards alone.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'cryptographic-inventory-cbom-start-there',
    question: 'What is a cryptographic inventory or CBOM, and why start there?',
    answer: [
      'A cryptographic inventory, or Cryptography Bill of Materials (CBOM), lists the algorithms, keys, certificates, and software dependencies across a system.',
      'The UK National Cyber Security Centre (NCSC) states that any technical migration starts with building a clear understanding of the current estate.',
      'That discovery exercise maps services, software, hardware, and data protection so teams can identify which systems depend on cryptography and need post-quantum upgrades.',
      'Cataloging those dependencies lets organizations pinpoint areas requiring upgrades and focus first on priority services handling valuable or long-lived data.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'hybrid-key-exchange-keep-connections-safe-by',
    question:
      'How does hybrid key exchange keep connections safe by combining classical and post-quantum algorithms?',
    answer: [
      'Hybrid key exchange runs a traditional algorithm and a post-quantum algorithm together, combining their shared secrets so the session stays secure if either algorithm remains unbroken.',
      'For example, X25519MLKEM768 pairs X25519, a proven elliptic curve key exchange, with ML-KEM, a key encapsulation mechanism standardized by NIST to resist quantum attacks.',
      'IETF RFC 9954 explains that hybrid exchange retains traditional algorithm security and helps meet regulatory constraints such as NIST Federal Information Processing Standards (FIPS) compliance.',
      'At the same time, it adds protection against future quantum decryption without relying solely on a newer post-quantum method.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'use-hybrid-mode-first-instead-jumping-straight',
    question:
      'Why use hybrid mode first instead of jumping straight to pure post-quantum cryptography?',
    answer: [
      'Running hybrid mode first pairs a proven traditional algorithm with a newer post-quantum algorithm so security holds even if one algorithm or implementation proves flawed.',
      'IETF RFC 9954 notes that post-quantum algorithms are newer and less studied, and the UK National Cyber Security Centre (NCSC) adds that implementation assurance takes time.',
      'The UK NCSC explains that hybrid protocols also let systems with different security policies interoperate during a phased rollout before moving to pure post-quantum algorithms later.',
      'The trade-off is higher implementation and maintenance complexity, lower efficiency, and larger handshake messages, so the UK NCSC recommends using any hybrid scheme as an interim measure.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'seeing-x25519mlkem768-chrome-devtools-mean-site-completely',
    question:
      'Does seeing X25519MLKEM768 in Chrome DevTools mean a site is completely quantum-safe?',
    answer: [
      'No, X25519MLKEM768 in Chrome DevTools shows only that browser Transport Layer Security (TLS) 1.3 key agreement protects traffic in transit against later quantum decryption.',
      'IETF RFC 9954 notes that hybrid TLS key exchange excludes authentication, and Cloudflare explains that TLS certificates use separate signature algorithms such as RSA and ECDSA.',
      'Cloudflare also notes that a web request spans visitor, internal, and origin connections, where backend protection depends on origin servers supporting post-quantum cryptography too.',
      'The UK National Cyber Security Centre notes that full quantum security requires checking data in transit and at rest and removing sole dependence on traditional cryptography.',
    ],
  },
  {
    section: 'one-minute',
    id: 'larger-post-quantum-keys-signatures-affect-website',
    question:
      'How do larger post-quantum keys and signatures affect website speed, bandwidth, and certificates?',
    answer: [
      'Cloudflare reports that post-quantum keys and signatures grow from bytes to kilobytes, yet its fast key exchange math is hard to notice on typical connections.',
      'Cloudflare calculates that switching all signatures in a TLS handshake to ML-DSA-44 adds about 15 kilobytes to each connection setup, which is a lot compared with a typical handshake today but small beside the JavaScript and images on many web pages.',
      'Cloudflare warns that extra bytes affect every API call, can time out spotty cellular links, and that some clients or network devices do not accept certificate chains larger than 10 kilobytes.',
      'Google notes that extra network round trips are costly with large post-quantum algorithms, and Cloudflare adds that teams can test today with preliminary software or dummy certificates.',
    ],
  },
  {
    section: 'one-minute',
    id: 'post-quantum-cryptography-replace-only-public-key',
    question:
      'Why does post-quantum cryptography replace only public-key algorithms like RSA and ECC?',
    answer: [
      'Post-quantum cryptography replaces only vulnerable public-key algorithms, such as RSA and elliptic curve cryptography, which applications use to establish shared keys and verify digital signatures.',
      'The UK National Cyber Security Centre says shared-key symmetric encryption, such as AES with at least 128-bit keys, is not significantly affected and can stay in use.',
      'The same UK agency adds that cryptographic hash functions, which turn data into fixed fingerprints such as SHA-256, are not significantly affected and can stay in use.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'new-quantum-chip-announcements-mean-hackers-already',
    question: 'Do new quantum chip announcements mean hackers can already read encrypted emails?',
    answer: [
      'Quantum computers that exist today cannot break current encryption, so news about experimental chips does not mean attackers can read encrypted emails right now.',
      'The UK National Cyber Security Centre explains that current quantum computers remain limited and suffer from relatively high error rates in each operation they perform.',
      'NIST adds that qubits, the basic units of quantum information, are fragile and easily corrupted, while breaking present-day encryption will require many thousands of them.',
      'The UK agency adds that researchers still face major engineering and physical hurdles to lower error rates before a large, general-purpose code-breaking quantum computer can exist.',
    ],
  },
  {
    section: 'one-minute',
    id: 'would-broken-digital-signatures-let-attackers-fake',
    question:
      'Why would broken digital signatures let attackers fake software updates and websites?',
    answer: [
      'Digital signatures are mathematical checks that prove who sent software or runs a website and confirm that the data has not been altered.',
      "For software updates, NIST explains that signing software packages verifies the author's identity to maintain trust in distribution channels and prevent malicious code from spreading.",
      "For websites, the UK NCSC explains that Transport Layer Security, the web encryption protocol, uses signed certificates from trusted authorities to verify a server's identity.",
      "If a quantum computer breaks today's signature math, the UK NCSC warns an attacker could forge signatures to impersonate legitimate owners or tamper with protected data.",
    ],
  },
  {
    section: 'customer-questions',
    id: 'breaking-sike-show-nists-selection-process-worked',
    question: "Why does the breaking of SIKE show that NIST's selection process worked?",
    answer: [
      'Breaking SIKE before standardization shows the vetting process worked, because NIST ran an open, multi-year review inviting global experts to test and crack candidates.',
      'SIKE was an alternate candidate sent to a fourth round for further study, not one of the algorithms NIST selected for final standards.',
      'In mid-2022, researchers published an attack that broke one SIKE parameter set in about ten minutes on a single processor core.',
      'Because public testing uncovered that flaw during evaluation, NIST eliminated SIKE as an insecure candidate before organizations ever adopted it as a standard.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'cloning-restoring-signing-vm-break-stateful-hash',
    question:
      'Why can cloning or restoring a signing VM break stateful hash-based signatures like LMS?',
    answer: [
      'Stateful hash-based signatures like Leighton-Micali Signatures rely on a finite list of one-time keys tracked by an index counter that must never be reused.',
      'IETF RFC 10033 warns that if an attacker gets signatures on two different messages from the same one-time key, creating forged signatures becomes computationally feasible.',
      'RFC 10033 explains that backing up or live cloning a virtual machine can easily roll back or duplicate that state counter and cause key reuse.',
      'To prevent rollbacks, RFC 10033 recommends dedicated cryptographic hardware, and NIST SP 800-208 requires hardware modules that forbid exporting secret keying material.',
    ],
  },
  {
    section: 'one-minute',
    id: 'help-docs-separate-post-quantum-cryptography-from',
    question:
      'How can help docs separate post-quantum cryptography from quantum computing in one sentence?',
    answer: [
      "Quantum computing is new hardware that could eventually break today's encryption, whereas post-quantum cryptography is updated math running on existing computers to defend against that future threat.",
      'NIST explains that quantum computers are new devices that could break current defenses, while post-quantum algorithms use math problems hard for both conventional and quantum computers.',
      'NIST also notes that post-quantum cryptographic systems are designed to interoperate with existing communications protocols and networks used today.',
    ],
  },
  {
    section: 'one-minute',
    id: 'timeline-risk-justify-post-quantum-planning-before',
    question:
      'How can timeline risk justify post-quantum planning before a working quantum computer exists?',
    answer: [
      'The timeline risk depends on whether the years data needs protection plus the years needed to migrate exceed the time until a code-breaking quantum computer arrives.',
      'IETF RFC 9958 notes that encrypted data remains vulnerable across migration time plus data lifetime, while NIST notes cryptographic transitions historically take 10 to 20 years.',
      'CISA, NSA, and NIST also urge planning contract changes now, so new products arrive with post-quantum support built in and older products are upgraded.',
      'The UK NCSC states that early preparation allows a staged migration that limits business disruption, reduces security risk, and ultimately reduces total cost.',
    ],
  },
  {
    section: 'one-minute',
    id: 'organizations-not-just-double-rsa-key-length',
    question:
      'Why can organizations not just double RSA key length instead of switching algorithms?',
    answer: [
      "Doubling the key length of RSA, a common encryption method based on factoring large numbers, does not stop a quantum computer running Shor's algorithm.",
      "Shor's algorithm is a quantum method that factors large numbers in polynomial time, meaning longer keys add manageable quantum steps rather than exponential difficulty.",
      'IETF RFC 9958 explains that only impractical gigabyte-sized RSA keys could resist it, so post-quantum cryptography replaces RSA with entirely different mathematical problems.',
    ],
  },
  {
    section: 'real-dates',
    id: 'post-quantum-planning-tie-into-pci-dss',
    question: 'How does post-quantum planning tie into PCI DSS, HIPAA, and ISO 27001 today?',
    answer: [
      'While PCI DSS, HIPAA, and ISO 27001 do not yet require post-quantum algorithms, post-quantum planning directly supports the risk, inventory, and vendor controls they already require.',
      'The PCI Security Standards Council keeps its current algorithm minimums, yet PCI DSS Requirement 12.3.3 requires an up-to-date cryptographic inventory, threat monitoring, and a response plan.',
      'For healthcare data, NIST SP 800-66 Revision 2 explains that assessing, analyzing, and managing risks to electronic protected health information forms the foundation of HIPAA compliance.',
      'Similarly, an ISO technical committee journal notes that ISO/IEC 27001 is a risk-based management system linking business context to controls and embedding supplier assurance into governance.',
    ],
  },
  {
    section: 'real-dates',
    id: 'eu-agencies-like-bsi-anssi-favor-hybrid',
    question:
      'Why do EU agencies like BSI and ANSSI favor hybrid modes while US federal guidance prefers pure PQC?',
    answer: [
      'European agencies favor hybrid modes, combining classical and post-quantum algorithms, to hedge against newer math, while US federal guidance leans toward pure post-quantum algorithms long term.',
      "In a 2025 joint statement, Germany's BSI, France's ANSSI, and European partners strongly recommend hybrid deployments because post-quantum algorithms are newer and still building implementation experience.",
      "France's ANSSI explains that combining a recognized classical algorithm with a post-quantum one preserves classical security assurance while adding conjectured resistance against quantum attacks.",
      'By contrast, NIST IR 8547 notes that hybrid solutions add complexity and costs, and are typically temporary measures leading to a second transition to pure post-quantum tools.',
    ],
  },
  {
    section: 'real-dates',
    id: 'you-explain-nists-2030-deprecation-2035-disallowance',
    question:
      "How do you explain NIST's 2030 deprecation and 2035 disallowance dates to executives who think they have until 2035?",
    answer: [
      'Under NIST IR 8547, deprecating quantum-vulnerable public-key algorithms like RSA and elliptic curve cryptography after 2030 means use carries risk, while disallowing them after 2035 prohibits use.',
      'NIST states that data owners must examine the security risk before keeping a deprecated algorithm, whereas disallowed means the algorithm is no longer allowed.',
      'NIST notes that moving from new cryptographic standards to full system integration can take 10 to 20 years because products need building, procurement, and integration.',
      'NIST also warns that starting now is critical because attackers can collect encrypted data today and decrypt it once quantum computers mature.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'real-dates',
    id: 'you-explain-uncertain-timeline-quantum-computers-breaking',
    question:
      'How do you explain the uncertain timeline for quantum computers breaking RSA to a board without losing credibility?',
    answer: [
      'The UK National Cyber Security Centre says the timing is hard to predict, and the European Union roadmap says a precise prediction remains impossible.',
      'Rather than guessing a breakthrough year, the European Union roadmap anchors planning to factors organizations control, including how long data stays sensitive and migration effort.',
      'NIST notes that full integration of new cryptographic standards can take 10 to 20 years, while sensitive data often keeps its value for many years.',
      'The UK National Cyber Security Centre adds that focusing on headline migration target dates helps boards guide investment decisions and broader security planning.',
    ],
  },
  {
    section: 'words',
    id: 'crypto-agility-mean-concrete-terms-beyond-vendor',
    question: 'What does crypto-agility mean in concrete terms, beyond a vendor buzzword?',
    answer: [
      'NIST defines crypto agility as the concrete ability to replace and adapt cryptographic algorithms across software, hardware, protocols, and systems while keeping security and operations running.',
      'Rather than a vague marketing label, it lets an organization swap vulnerable algorithms without major application rewrites or service disruptions.',
      'One practical tool is a cryptographic bill of materials (CBOM), a structured inventory of the algorithms, keys, and certificates used across software components.',
      'Administrators can then change configuration settings to prohibit weak algorithms, while security policies specify which algorithms protocols must support.',
    ],
  },
  {
    section: 'words',
    id: 'quantum-key-distribution-compare-post-quantum-cryptography',
    question: 'How does Quantum Key Distribution compare to post-quantum cryptography?',
    answer: [
      'Post-quantum cryptography runs as math-based software on existing computers and networks, whereas Quantum Key Distribution requires costly specialized optical hardware such as single-photon sources and detectors.',
      'Fiber-based Quantum Key Distribution links fade after a few hundred kilometers and need intermediate relay stations called trusted nodes that break end-to-end security, while weather limits satellites.',
      'Despite claims of unbreakable physics, Quantum Key Distribution only exchanges keys without authenticating senders or signing data, and physical hardware attacks remain poorly understood.',
      'Because of these limits, NATO and the UK National Cyber Security Centre do not support Quantum Key Distribution for government or military use and favor post-quantum cryptography.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'turning-cdn-edge-post-quantum-tls-not',
    question:
      'Why does turning on CDN edge post-quantum TLS not cover origin traffic or stored data?',
    answer: [
      'Turning on post-quantum TLS, which encrypts web traffic, at a content delivery network edge protects only the hop from users to that edge.',
      'Cloudflare documents that traffic from its edge to an origin server uses a separate TLS connection that depends on origin server support.',
      'Amazon Web Services notes that hybrid post-quantum TLS cipher suites, or encryption settings, protect data only in transit rather than stored data.',
      'Amazon Web Services explains that stored data uses separate symmetric encryption, meaning a shared secret key algorithm like 256-bit AES-GCM, which is already quantum resistant.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'you-explain-firewall-middlebox-drops-after-enabling',
    question:
      'How do you explain firewall and middlebox drops after enabling hybrid post-quantum TLS?',
    answer: [
      'Hybrid post-quantum TLS enlarges the ClientHello, the opening message of a secure connection, so it splits across multiple network packets rather than fitting in one.',
      'Cloudflare explains that the TLS specification allows a larger ClientHello, so splitting the message across packets is valid protocol behavior.',
      'Cloudflare reports that some middleboxes, meaning network devices like firewalls and load balancers, reject valid new behavior and silently assume every ClientHello fits in one packet.',
      'Amazon Web Services notes that legacy firewalls inspecting traffic can block these larger handshakes and advises working with IT administrators to unblock the new key exchange groups.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'you-warn-teams-about-larger-post-quantum',
    question:
      'How do you warn teams about larger post-quantum certificate chains breaking MTU limits or legacy parsers?',
    answer: [
      'Microsoft reports that an ML-DSA-65 certificate chain of a leaf and one intermediate, together with the handshake signature, reaches about 14 kilobytes, far larger than classical chains.',
      'Microsoft explains that larger payloads exceed the maximum transmission unit (MTU), the largest packet a link carries intact and typically 1,500 bytes on conventional Ethernet, forcing splits and sometimes extra handshake round trips.',
      'Microsoft warns that larger post-quantum objects can expose hidden size assumptions, causing custom parsers to drop segmented records and fixed buffers to truncate application data.',
      'Microsoft recommends testing full certificate chains, constrained MTUs, proxies, and older clients end to end before deployment to catch size limits early.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'much-post-quantum-tls-actually-slow-down',
    question: 'How much does post-quantum TLS actually slow down checkout and APIs?',
    answer: [
      'Amazon Web Services reports that hybrid post-quantum TLS, which encrypts web traffic, slightly enlarges handshake messages, yet the overall performance impact is imperceptible for most workloads.',
      'Cloudflare notes that ML-KEM, the standardized post-quantum key exchange algorithm, is typically faster on the processor than the classical X25519 algorithm.',
      'Cloudflare cites Chrome measurements showing a 4 percent TLS handshake slowdown from adding 1.1 kilobytes from server to client and 1.2 kilobytes from client to server.',
      'Cloudflare explains that once the initial handshake finishes, ongoing application data travels encrypted with the session keys derived during setup.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'plain-language-procurement-questions-press-saas-hardware',
    question:
      'What plain-language procurement questions press SaaS and hardware vendors on post-quantum roadmaps?',
    answer: [
      'CISA, NSA, and NIST advise asking both cloud software and hardware vendors for dated roadmaps covering algorithm testing and product integration timelines.',
      'For cloud-hosted software, those agencies recommend asking how customers will enable post-quantum, or quantum-resistant, cryptography through configuration changes or application updates.',
      'For hardware, CISA and NIST note that long-lived devices may need built-in firmware updates or full replacement because larger quantum-resistant keys change computing demands.',
      'CISA, NSA, and NIST also urge updating existing and future contracts so new products include post-quantum cryptography and older ones receive timely upgrades.',
    ],
  },
  {
    section: 'one-minute',
    id: 'happens-ml-kem-broken-five-years-backup',
    question:
      'What happens if ML-KEM is broken in five years, and how do backup standards like HQC help?',
    answer: [
      'NIST selected HQC as a backup algorithm for setting up shared encryption keys so organizations have a fallback if ML-KEM ever proves vulnerable.',
      'While ML-KEM uses structured lattice math, HQC uses error-correcting codes, a different mathematical foundation with a finalized standard expected in 2027.',
      'NIST notes that hybrid modes combine algorithms built on different mathematical assumptions so derived keys stay secure if at least one component remains secure.',
      'NIST also defines cryptographic agility as the capability to replace and adapt algorithms across software, hardware, and protocols while preserving security and ongoing operations.',
    ],
  },
  {
    section: 'one-minute',
    id: 'you-explain-stateless-hash-based-signatures-like',
    question:
      'How do you explain stateless hash-based signatures like SLH-DSA to leadership as a conservative backup?',
    answer: [
      'NIST standardized SLH-DSA as a backup digital signature method built on different mathematics than its primary lattice-based standard, ML-DSA, in case ML-DSA ever proves vulnerable.',
      'According to NIST FIPS 205, SLH-DSA relies on the difficulty of reversing cryptographic hash functions, which are one-way functions turning data into fixed fingerprints.',
      'The UK National Cyber Security Centre notes that its stateless design avoids tracking one-time key reuse, where state-management mistakes can severely weaken signature security.',
      'However, the UK agency notes that SLH-DSA produces much larger, slower signatures than ML-DSA, fitting software and firmware signing rather than general high-speed use.',
    ],
  },
  {
    section: 'one-minute',
    id: '10-minute-board-presentation-cover-win-calm',
    question:
      'What should a 10-minute board presentation cover to win calm approval for a cryptographic inventory phase?',
    answer: [
      'The UK National Cyber Security Centre frames post-quantum migration as a multi-year change across leadership cycles, noting that headline target dates guide investment and cybersecurity planning.',
      'To justify starting with a cryptographic inventory, CISA, NSA, and NIST explain that listing vulnerable systems and data criticality lets risk managers prioritize migration.',
      'The UK agency adds that most preparatory work reflects core good cybersecurity practice, giving boards a practical way to build broader cyber resilience.',
      'For the approval request, CISA, NSA, and NIST advise first establishing a project team to scope the migration, while the UK agency stresses budgeting for preparatory work.',
    ],
  },
  {
    section: 'one-minute',
    id: 'post-quantum-encryption-harder-tiny-devices-laptops',
    question: 'Why is post-quantum encryption harder on tiny devices than on laptops?',
    answer: [
      'Post-quantum algorithms use much larger keys, signatures, and ciphertexts, which are scrambled messages, than older encryption methods do.',
      'Laptops have ample memory and battery life, whereas tiny devices such as smartcards, medical implants, and sensors run on strict limits.',
      'Sending those bigger messages over slow wireless or contactless links splits data into extra pieces, which slows connections and drains batteries.',
      'Because of these limits, engineers can choose smaller parameter sets, or treat post-quantum needs as an input when selecting hardware for new designs.',
    ],
  },
  {
    section: 'one-minute',
    id: 'cant-tiny-iot-sensors-simply-drop-ml',
    question: "Why can't tiny IoT sensors simply drop in ML-DSA for firmware updates?",
    answer: [
      'ML-DSA, a post-quantum digital signature standard, uses public keys and signatures that are one to two orders of magnitude larger than elliptic-curve schemes.',
      'On sensors with tiny flash storage and working memory, verifying an update while normal firmware runs competes directly for processor time, memory, and battery.',
      'Sending multi-kilobyte signatures over low-bandwidth wireless links splits update packets across many frames, raising delay, energy use, and packet loss.',
      'An IETF draft calls hash-based signatures such as LMS good candidates for signing firmware updates, and advises sizing memory, storage, and processing for post-quantum needs.',
    ],
  },
  {
    section: 'one-minute',
    id: 'post-quantum-protection-chrome-imessage-signal-actually',
    question: 'What does post-quantum protection in Chrome, iMessage, and Signal actually cover?',
    answer: [
      'These rollouts add hybrid post-quantum key agreement, which blends a classical key exchange with a quantum-resistant one to protect data in transit.',
      'Google says Chrome pairs X25519 with ML-KEM to build encrypted web session keys, shielding browsing traffic from attackers who store data for future decryption.',
      'Apple says iMessage PQ3 uses hybrid post-quantum key setup and rekeying, while Signal says PQXDH combines classical and post-quantum shared secrets for chats.',
      'This protects traffic in transit, not every layer, because Apple says iMessage still uses classical signatures to check senders and Signal notes further upgrades remain.',
    ],
  },
  {
    section: 'one-minute',
    id: 'openssl-3-5-added-post-quantum-algorithms',
    question:
      'OpenSSL 3.5 added post-quantum algorithms, so what else in the stack still blocks deployment?',
    answer: [
      'OpenSSL 3.5 adds built-in ML-KEM, ML-DSA, and SLH-DSA algorithms, but updating one cryptography library is only the first layer of a full migration.',
      'Network protocols and certificate systems, called Public Key Infrastructure, still need new roots of trust and new post-quantum certificates across every machine and service.',
      'Dedicated security hardware such as hardware security modules, which protect private keys, must also be available in versions that use the new NIST standards.',
      'The UK NCSC also stresses extensive testing across applications, hardware modules, and connected services to verify interoperability and confirm systems do not quietly fall back.',
    ],
  },
  {
    section: 'real-dates',
    id: 'digital-signatures-still-need-early-planning-even',
    question:
      'Why do digital signatures still need early planning even without harvest now, decrypt later risk?',
    answer: [
      'Digital signatures do not face retroactive decryption, yet NIST notes that migrating them is urgent because the transition takes longer.',
      'IETF RFC 9958 notes that some signatures need long lifetimes, such as those on firmware active for decades or certificates embedded in hardware devices.',
      'Even short-lived signatures often rely on long-lived root keys, the top trust anchors of a public-key infrastructure, which can be difficult to replace on devices.',
      'NIST plans to deprecate vulnerable digital signatures after 2030, while federal orders require sensitive systems to adopt post-quantum signatures by December 31, 2031.',
    ],
  },
  {
    section: 'words',
    id: 'where-y2k-sha-1-analogies-help-break',
    question: 'Where do Y2K and SHA-1 analogies help or break down for post-quantum migration?',
    answer: [
      'Comparing post-quantum migration to Y2K or retiring SHA-1, an older hash algorithm, illustrates multi-year cross-system upgrades, though both analogies break down on key details.',
      'Unlike the Y2K bug, NIST explains that quantum attacks do not cause all encryption keys to fail simultaneously at one fixed midnight deadline.',
      'Instead, NIST warns that attackers can collect encrypted data before a quantum computer exists and decrypt it later once the technology matures.',
      'Unlike retiring SHA-1, NIST says this migration must replace all public-key algorithms, and RFC 9958 adds that it may require significant protocol redesign.',
    ],
  },
  {
    section: 'one-minute',
    id: 'some-older-hsms-routers-iot-devices-need',
    question:
      'Why do some older HSMs, routers, and IoT devices need hardware replacement instead of a patch?',
    answer: [
      'Post-quantum algorithms use different math with larger keys and signatures, which can exceed what older networking, security, and embedded hardware can handle.',
      'NIST CSWP 39 explains that cryptographic functions built into an integrated circuit chip cannot change after manufacture, so the chip needs replacement when algorithms change.',
      'For hardware security modules, which are dedicated key-protection devices, and Internet of Things devices, an IETF draft notes strict limits on processing power, memory, and storage.',
      'The UK NCSC notes that some legacy platforms cannot transition to post-quantum cryptography, while commodity hardware like routers is updated through hardware refreshes.',
    ],
  },
  {
    section: 'customer-questions',
    id: 'hospital-care-about-quantum-threats-now',
    question: 'Why does a hospital care about quantum threats now?',
    answer: [
      'Hospitals care now because medical records need long-term privacy, even though no quantum computer can break current encryption yet.',
      'NIST notes that encryption protects medical records, and attackers can capture encrypted data today hoping a future quantum computer will break it.',
      'The UK National Cyber Security Centre explains that a possible future quantum computer is a relevant threat now for organizations that need long-term protection of data.',
    ],
  },
  {
    section: 'one-minute',
    id: 'you-explain-harvest-now-decrypt-later-skeptical',
    question: 'How can you explain harvest now, decrypt later to skeptical executives?',
    answer: [
      'Government agencies explain harvest now, decrypt later around data lifespan rather than hype, focusing on high-value secrets that still matter years later.',
      'The UK National Cyber Security Centre notes that storing intercepted data is costly, making retrospective decryption worthwhile only for very high-value information.',
      'Canadian cybersecurity guidance adds that attackers can store encrypted data now for future decryption, putting long-lifespan records like intellectual property and privacy data at risk.',
      'CISA, NSA, and NIST say early planning is necessary because threat actors could already target data with a long secrecy lifetime.',
    ],
  },
  {
    section: 'words',
    id: 'everyday-analogy-lattice-based-cryptography',
    question: 'What is an everyday analogy for lattice-based cryptography?',
    answer: [
      'Cloudflare describes a lattice, the structure behind lattice-based encryption, as an infinite grid of points in many dimensions whose pattern resembles garden lattice work.',
      'Cloudflare explains that the core puzzle is telling points sitting close to that grid apart from points sitting far away.',
      'Cryptographer Oded Regev explains that adding small errors to approximate equations turns an easily solved puzzle into a much harder problem.',
    ],
  },
  {
    section: 'one-minute',
    id: 'multi-factor-authentication-zero-trust-not-replace',
    question:
      'Why do multi-factor authentication and zero-trust not replace post-quantum cryptography?',
    answer: [
      'Multi-factor authentication (checking more than one proof of identity) and zero-trust control who gets access, rather than replacing the math that protects connections and identities.',
      'NIST notes that zero-trust architectures rely on public key infrastructure (systems that issue digital certificates) to verify users, devices, services, and applications.',
      'CISA similarly warns that existing multi-factor authentication tools may themselves rely on public-key cryptography (two-key math for encryption and signing) to control access and manage identities.',
      'If a future quantum computer breaks those algorithms, CISA and the UK NCSC warn attackers could decrypt stored traffic, tamper with messages, or impersonate trusted sources.',
    ],
  },
  {
    section: 'one-minute',
    id: 'upgrade-external-customer-portals-long-term-archives',
    question:
      'Why upgrade external customer portals and long-term archives before internal test servers?',
    answer: [
      'Government agencies advise prioritizing systems by risk, starting with services that face outside exposure or protect valuable, long-lived data.',
      'CISA, NSA, and NIST warn that externally accessible systems are more exposed today to harvest now, decrypt later attacks, where adversaries record encrypted data to unlock later.',
      'The UK NCSC notes that storing stolen data for decades is mainly worthwhile for very high-value information needing long-term secrecy, making short-lived or low-value systems lower priority.',
    ],
  },
  {
    section: 'one-minute',
    id: 'prioritize-external-tls-long-lived-firmware-signing',
    question:
      'Why prioritize external TLS and long-lived firmware signing over migrating internal databases?',
    answer: [
      'External connections and long-lived firmware signing come first because they face immediate exposure or long hardware lifespans, whereas stored database encryption is much less affected by quantum computers.',
      'External TLS (the protocol that encrypts web traffic) faces higher outside exposure, and the UK NCSC warns attackers can record encrypted traffic today to decrypt it later.',
      'The UK NCSC also highlights signing keys for long-lived trust anchors (built-in keys that verify software and firmware updates) because devices stay in service for many years.',
      'By contrast, the UK NCSC notes that symmetric cryptography (single-key encryption like AES) is not significantly impacted by quantum computers and can continue with 128-bit keys.',
    ],
  },
  {
    section: 'one-minute',
    id: 'use-ml-dsa-web-traffic-slh-dsa',
    question: 'Why use ML-DSA for web traffic and SLH-DSA for firmware?',
    answer: [
      'ML-DSA is a faster signature method with smaller signatures for everyday web traffic, while SLH-DSA is a slower, larger backup suited to infrequent firmware signing.',
      'NIST designates lattice-based ML-DSA as its primary digital signature standard, and the UK NCSC recommends it for general-purpose use to balance security and efficiency.',
      'By contrast, SLH-DSA relies only on established hash functions, which are one-way mathematical scrambling routines, serving as a backup if ML-DSA ever proves vulnerable.',
      'Because SLH-DSA signatures are large and much slower than ML-DSA, the UK NCSC notes it fits firmware and software signing where speed is not a bottleneck.',
    ],
  },
  {
    section: 'one-minute',
    id: 'you-explain-post-quantum-cryptography-one-plain',
    question: 'How do you explain post-quantum cryptography in one plain sentence?',
    answer: [
      "Post-quantum cryptography is ordinary security math that runs on today's computers and is designed to resist attacks from future quantum computers.",
      'NIST explains that these new standards use different math problems that remain hard for both conventional computers and quantum computers to solve.',
      'The UK NCSC adds that for users of standard browsers and operating systems, the switch will be delivered as part of a software update.',
    ],
  },
  {
    section: 'one-minute',
    id: 'ml-kem-ml-dsa-slh-dsa-hqc',
    question: 'How do ML-KEM, ML-DSA, SLH-DSA, and HQC differ from each other?',
    answer: [
      'These four algorithms are not interchangeable because two handle general encryption and two handle digital signatures, with a backup for each.',
      'NIST designates ML-KEM as the primary standard for general encryption, using key encapsulation to let two parties exchange small encryption keys easily.',
      'NIST selected HQC as a code-based backup for ML-KEM, using error-correcting codes instead of structured lattices in case ML-KEM is ever cracked.',
      'For digital signatures, NIST made lattice-based ML-DSA primary and hash-based SLH-DSA the backup, while NCSC notes SLH-DSA is slower with large signatures.',
    ],
  },
]
