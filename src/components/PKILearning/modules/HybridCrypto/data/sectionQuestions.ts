// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cert-formats',
    id: 'hybrid-cert-chaining',
    question: 'Can a hybrid leaf certificate chain up to a classical root CA?',
    answer: [
      'A hybrid leaf certificate can chain to a classical certificate in what RFC 9794 calls a mixed certificate chain, without replacing the entire chain first.',
      'RFC 9794 defines a mixed chain as one combining at least two of three types: hybrid, post-quantum, and traditional certificates.',
      "However, RFC 9794 explains that an end-entity certificate containing a composite public key but signed with a single-algorithm signature can provide hybrid authentication of a message's source, but does not achieve hybrid authentication of the sender's identity.",
      'A full hybrid chain requires every certificate in the chain to be a hybrid certificate signed with both a traditional and a post-quantum algorithm.',
    ],
  },
  {
    section: 'cert-formats',
    id: 'public-ca-hybrid-certs',
    question: 'Can you get a publicly trusted hybrid TLS certificate from a public CA?',
    answer: [
      'Publicly trusted hybrid TLS certificates are not permitted today because CA/Browser Forum Baseline Requirements v2.3.2 allow only specified public key encodings and algorithms.',
      'Sectigo calls hybrid certificates a proposed approach not yet deployable, and DigiCert says composite signatures are unnecessary over pure ML-DSA unless regulations require them.',
      "Let's Encrypt plans Merkle Tree Certificates for post-quantum web certificates, with a staging profile issuing 6-day ML-DSA certificates and production targeted for 2027.",
      'DigiCert notes that Merkle Tree Certificates are motivated by the much larger keys and signatures of ML-DSA and other quantum-resistant algorithms, which can add network latency.',
    ],
  },
  {
    section: 'cert-formats',
    id: 'hybrid-ca-hierarchy',
    question: 'How can a private PKI issue hybrid certificates without breaking legacy clients?',
    answer: [
      'Standards documents describe non-composite options for legacy compatibility because RFC 10073 composite ML-DSA certificates explicitly offer no application backwards compatibility.',
      "RFC 9763's RelatedCertificate extension lets the same certificates work in hybrid, traditional-only, or post-quantum-only authentication.",
      'The IETF draft draft-davidben-lamps-turducken-certs embeds alternate certificates inside a single outer certificate that unaware legacy verifiers can still parse.',
      'That draft also notes that migrating a public key infrastructure requires reconfiguring verifiers to reject legacy trust anchors before cryptographically relevant quantum computers become available.',
    ],
  },
  {
    section: 'crypto-apis',
    id: 'openssl-hybrid-support',
    question:
      'Which OpenSSL version adds native hybrid ML-KEM and ML-DSA support instead of using oqs-provider on OpenSSL 3.0?',
    answer: [
      'OpenSSL 3.5 added native ML-KEM, ML-DSA, SLH-DSA, and standardized hybrid key encapsulation mechanisms (KEMs) including X25519MLKEM768, so oqs-provider disables its copies on 3.5 and later.',
      'OpenSSL 3.0 stopped receiving security fixes on September 7, 2026, while OpenSSL 3.5 is a long-term stable release supported until April 8, 2030.',
      'Because the OpenSSL project no longer supports versions older than 3.5, Open Quantum Safe no longer tests oqs-provider with OpenSSL 3.0.',
      'On OpenSSL 3.5 and later, oqs-provider still supplies any hybrid combination that OpenSSL does not implement natively.',
    ],
  },
  {
    section: 'crypto-apis',
    id: 'go-tls-config',
    question: "What needs to change in Go's tls.Config to enable hybrid key exchange?",
    answer: [
      'Nothing needs to be added to tls.Config when Config.CurvePreferences is left nil, because Go 1.24 enables X25519MLKEM768 by default and Go 1.26 adds SecP256r1MLKEM768 and SecP384r1MLKEM1024.',
      "If Config.CurvePreferences is populated, Go's crypto/tls package ignores the slice order and uses it only to choose which key exchanges are enabled.",
      'Setting GODEBUG=tlsmlkem=0 reverts the X25519MLKEM768 default, and GODEBUG=tlssecpmlkem=0 disables the SecP256r1MLKEM768 and SecP384r1MLKEM1024 defaults.',
    ],
  },
  {
    section: 'hpke',
    id: 'hybrid-terminology',
    question: 'Is post-quantum hybrid cryptography the same as classical hybrid encryption?',
    answer: [
      'No, post-quantum hybrid cryptography is different from traditional hybrid encryption, even though both use the same word.',
      'RFC 9958 describes hybrid encryption as using an asymmetric algorithm to establish a key and a symmetric algorithm for bulk content encryption.',
      'RFC 9794 explains that post-quantum hybrids instead combine post-quantum and traditional algorithms for key establishment or digital signatures.',
      'Because the word hybrid is already used for combining asymmetric and symmetric encryption, RFC 9794 warns that reusing it in the post-quantum context risks misunderstandings.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'kex-before-certs',
    question: 'Why does hybrid key exchange roll out before hybrid website certificates?',
    answer: [
      'NIST IR 8547 states that network protocols can transition authentication algorithms at a different time from key establishment.',
      'Key establishment creates the symmetric keys that protect confidentiality, so its schedule needs to account for harvest now, decrypt later attacks.',
      'By contrast, authentication stays secure as long as its algorithms and keys are secure at the moment authentication happens.',
      'RFC 9958 adds that deploying hybrid key exchange early gives organizations operational experience while they plan and prototype post-quantum signatures.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'long-lived-signatures',
    question:
      'Why do hybrid signatures matter more for archived contracts and firmware than for websites?',
    answer: [
      'RFC 9958 notes that some authentication use cases require long lifetimes, including firmware or software active for decades, legal documents, and certificates embedded in hardware such as smart cards.',
      'NIST IR 8547 states that devices should be designed to require quantum-resistant signatures on executable code if they may still be in use after cryptanalytically relevant quantum computers become available.',
      'RFC 9958 adds that hybrid authentication provides resilience against severe breaks or unforeseen flaws in post-quantum algorithms while systems stabilize.',
      'RFC 10073 notes that composite ML-DSA suits certificate systems where operators want extra protection against breaks or catastrophic bugs in ML-DSA.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'rfp-hybrid-requirements',
    question: 'Which hybrid standards apply to firewalls and VPNs in procurement specifications?',
    answer: [
      'For TLS 1.3, RFC 10024 defines three standard hybrid key agreement methods combining ML-KEM with elliptic-curve Diffie-Hellman: X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024.',
      'RFC 9370 extends IKEv2, the Internet Key Exchange protocol, to allow multiple key exchanges while computing a shared secret during Security Association setup.',
      'NIST updated FIPS 140-3 Implementation Guidance D.S to reference RFC 10024, accept the TLS 1.3 key combiner, and add an SP 800-227 hybrid KEM scenario.',
      'For firewall procurement, note that Cloudflare reports adding ML-KEM to TLS typically splits the opening ClientHello message across two network packets, so devices inspecting TLS must handle multi-packet handshakes.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'agency-hybrid-positions',
    question:
      'Why does the French agency ANSSI ask for hybrids instead of pure post-quantum cryptography?',
    answer: [
      "France's ANSSI will not endorse a direct drop-in replacement of current algorithms in the short or medium term because it considers post-quantum cryptography still immature.",
      'ANSSI explains that a hybrid pairs strong classical-attack assurance from the first algorithm with conjectured quantum-attack resistance from the second.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'dropping-classical-half',
    question:
      'When do organizations have to remove the classical half of a hybrid under NIST guidance?',
    answer: [
      'NIST does not set a mandatory deadline to remove the classical half: NIST IR 8547 allows its generic composite key-establishment method even when the extra shared secret comes from an unapproved or disallowed algorithm.',
      'Existing NIST standards and guidelines also accommodate dual signatures on user data or certificates as long as at least one component algorithm is NIST-approved.',
      'Even so, NIST states that hybrid solutions are typically expected to be temporary measures leading to a later transition to post-quantum-only tools.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'hybrid-cert-chain-size',
    question: 'How much larger are hybrid certificate chains, and what is their bandwidth impact?',
    answer: [
      "RFC 10073 builds composite ML-DSA public keys by joining the component public keys together, so hybrid chains carry both algorithms' key material.",
      'Cloudflare calculated that adding ML-DSA alone adds 14.7 kB to a TLS handshake from two 1,312-byte public keys and five 2,420-byte signatures.',
      'In November 2024, Cloudflare estimated that moving its then-average 15 million TLS connections per second to ML-DSA would take 1.8 Tbps, or 0.6% of its total network capacity at the time.',
      "A 2026 study adds that TCP's initial congestion window limits the first round trip to 14 KB, so larger chains trigger an extra round trip.",
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'iot-performance-overhead',
    question: 'Do hybrid algorithms drain battery life or overload small IoT microcontrollers?',
    answer: [
      'A 2026 energy model of a hybrid key exchange finds radio transmission uses 11.45 mJ, or 86% of the 13.28 mJ total, while computation uses 1.83 mJ.',
      'In that model, peak stack memory reaches 6,468 bytes, driven mostly by ML-KEM-768, which fits within a Class-2 constrained-node memory budget.',
      'On ARM Cortex-M4 microcontrollers, 2026 benchmarks report 3.7 to 8.8 million cycles for lattice hybrid KEMs and 19.6 to 74.5 million cycles for HQC hybrids.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'tls-downgrade-attack',
    question: 'Can a Wi-Fi attacker silently strip the hybrid option from a TLS 1.3 handshake?',
    answer: [
      'No, ETSI TR 103 966 notes that TLS handshake authentication protects hybrid key exchange negotiation against silent downgrade attacks.',
      'Under RFC 9846, TLS 1.3 downgrade protection ensures both sides arrive at the same cryptographic parameters they would choose without an attacker.',
      "The CertificateVerify message proves possession of the certificate's private key and protects the integrity of the handshake up to that point.",
      'The Finished message then closes the authentication block by authenticating both the handshake and the computed keys.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'classical-break-pqc-hedge',
    question:
      'Why pair a post-quantum algorithm with elliptic-curve Diffie-Hellman if post-quantum algorithms already target classical security?',
    answer: [
      'RFC 9794 defines a post-quantum asymmetric algorithm as one intended to resist attacks from both classical and quantum computers.',
      'The UK NCSC explains that these algorithms rest on mathematical problems believed to be hard for both classical and quantum machines.',
      'RFC 9954 states that a hybrid key exchange exists so the shared secret stays secure as long as at least one component mechanism remains unbroken.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'composite-chain-size',
    question:
      "Do composite ML-DSA certificate chains exceed QUIC's initial anti-amplification limit?",
    answer: [
      "Yes, even an ML-DSA-65 leaf-plus-intermediate chain with CertificateVerify reaches about 14 KB, which is several times larger than QUIC's initial response limit.",
      "Microsoft notes that because a QUIC client's first Initial datagram must be padded to at least 1,200 bytes, the server's initial unvalidated budget is roughly 3,600 bytes.",
      'Each ML-DSA-65 certificate is roughly 5.3 KB, and RFC 10073 composite ML-DSA presents a single public key and a single signature value so protocols can treat the pair as one atomic algorithm.',
    ],
  },
  {
    section: 'kem',
    id: 'hybrid-kem-combiner',
    question: 'What must the function that combines X25519 and ML-KEM secrets provide?',
    answer: [
      'The IRTF CFRG hybrid key encapsulation mechanism (KEM) draft says the key derivation function must behave like a random oracle, an ideal random function, against quantum attackers.',
      'That draft notes that sponge designs such as SHA-3 have been shown to meet this random oracle standard against both classical and quantum attackers.',
      'It explains that security against active ciphertext attacks, called IND-CCA security, often relies on including a label for domain separation so the function behaves as an independent random oracle.',
      'NIST SP 800-227 likewise encourages key combiners that preserve IND-CCA security whenever at least one component KEM keeps that security.',
    ],
  },
  {
    section: 'kem',
    id: 'iot-hybrid-memory',
    question: 'How much memory does ML-KEM need on a small microcontroller?',
    answer: [
      'wolfSSL reports that its reworked low-memory paths in wolfCrypt run ML-KEM-768 key decapsulation on a Cortex-M microcontroller using under 3 KB of heap memory.',
      'wolfSSL says its small-memory ML-KEM code processes one polynomial at a time instead of holding whole vectors, roughly halving heap usage.',
      'wolfSSL also reports that its WOLFSSL_SMALL_STACK option cuts call stack usage from roughly 23–42 KB down to 2,112 bytes.',
    ],
  },
  {
    section: 'kem-implementation',
    id: 'hybrid-side-channel-leak',
    question: 'Can a bug or side-channel leak in ML-KEM code compromise a hybrid?',
    answer: [
      'Yes, a flaw in hybrid code can still weaken security, though a well-designed hybrid can reduce the impact of a post-quantum implementation bug.',
      'ETSI reports that defenses against side-channel attacks, which extract secrets from timing or memory behavior, are still developing for post-quantum code.',
      'ETSI also warns that errors in the logic that combines shared secrets or checks signatures can weaken the hybrid scheme.',
      'NIST SP 800-227 adds that composite key-encapsulation mechanisms increase complexity in implementations and applications, which can introduce new security vulnerabilities.',
    ],
  },
  {
    section: 'kem-tls',
    id: 'tls-classical-fallback',
    question:
      'How does a hybrid TLS 1.3 client fall back to a classical-only server without an extra round trip?',
    answer: [
      'Under RFC 9954, a hybrid-aware client connecting to a classical-only server falls back to establishing a non-hybrid shared secret.',
      'Under RFC 9846, a server selects a supported group and sends a HelloRetryRequest retry message if the client omitted a matching key share.',
      'To avoid that extra round trip, a client can send both hybrid and traditional key shares in its initial ClientHello.',
      'RFC 9954 allows the client to reuse the same classical key exchange value across multiple key share entries in that single ClientHello.',
    ],
  },
  {
    section: 'kem-tls',
    id: 'test-middlebox-hybrid-tls',
    question:
      'How can organizations test corporate proxies and inspection firewalls for hybrid TLS compatibility before rollout?',
    answer: [
      "Administrators can run Apple's nscurl --tls-diagnostics command on macOS Tahoe 26 or later against an HTTPS server—such as one reached through a corporate proxy or firewall—to verify whether X25519MLKEM768 is negotiated.",
      'Apple warns that its 26-series operating systems can fail to reach legacy servers whose TLS implementations cannot read large ClientHello messages.',
      "Mozilla documents that Firefox's PostQuantumKeyAgreementEnabled enterprise policy can be set to false as a temporary workaround when a proxy or middlebox rejects hybrid ClientHellos.",
    ],
  },
  {
    section: 'kem-tls',
    id: 'hybrid-tls-performance',
    question: 'Will hybrid post-quantum TLS make a website noticeably slower on mobile networks?',
    answer: [
      'Handshake delays from hybrid key exchange are more noticeable on mobile networks, though the handshake is only one small part of loading a webpage.',
      'In May 2024, Google reported that added handshake overhead from its earlier hybrid Kyber experiment was noticeable on Android because mobile connections often have lower bandwidth and higher latency.',
      'In a 2019 experiment, Cloudflare observed that mobile devices resumed TLS sessions only about 25% of the time, compared with 40% to 70% on laptops and desktops, so mobile connections benefited less often from the 30% to 50% speedup of session resumption.',
      'Cloudflare also noted that because the TLS handshake is only 5% to 20% of loading a webpage, even a 60% slower handshake is hard to notice casually.',
    ],
  },
  {
    section: 'kem-tls',
    id: 'cdn-origin-fallback',
    question:
      'Why can enabling hybrid TLS between a CDN and an origin server cause handshake errors or fall back to X25519?',
    answer: [
      'Origin connections can error or fall back to X25519 due to non-hybrid origins, packet splitting, zone key share selection, or incompatible draft Kyber codepoints.',
      'Under RFC 9954, a hybrid-aware client falls back to a non-hybrid shared secret when connecting to a server that does not support hybrid groups.',
      'Cloudflare notes that ML-KEM splits its origin ClientHello across two packets, risking origin or middlebox failures, and automatic key exchange may send a classical share first.',
      'RFC 10024 obsoleted the pre-standard Kyber768 codepoints, and Google noted that final ML-KEM is incompatible with earlier draft Kyber deployments.',
    ],
  },
  {
    section: 'kem-tls',
    id: 'tls-kex-vs-auth',
    question:
      'Does hybrid cryptography in TLS 1.3 cover server certificate signatures or only the key exchange?',
    answer: [
      'Standardized hybrid TLS 1.3 mechanisms (RFC 9954 and RFC 10024) cover only key exchange, not server certificate signatures.',
      'RFC 9954 excludes next-generation authentication from its hybrid key exchange framework because quantum computers can retroactively decrypt recorded sessions, whereas past session authentication cannot be retroactively broken.',
      'RFC 10024 defines three TLS 1.3 hybrid key agreement groups combining ML-KEM with elliptic curve Diffie-Hellman: X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024.',
      'NIST IR 8547 likewise notes that authentication algorithms may transition to post-quantum cryptography on a different timeline from key establishment.',
    ],
  },
  {
    section: 'kem-tls',
    id: 'tls-hrr-spike',
    question: 'Why can the HelloRetryRequest rate spike after enabling hybrid key exchange?',
    answer: [
      'HelloRetryRequest rates spike when a server selects a hybrid group from supported_groups that the client did not include as a predicted key share.',
      "Under RFC 9846, a server that respects the client's group preferences should choose a group from supported_groups first and send a HelloRetryRequest if the client's initial ClientHello omitted that group's key share.",
      "OpenSSL documentation notes that servers can use group tuples to request a stronger key share via HelloRetryRequest even when they also support a client's predicted group.",
      'Cloudflare reported that rolling out Automatic Key Exchange on origin connections cut HelloRetryRequests from roughly 52% to 3.7% and reduced p90 handshake latency by over 150 ms.',
    ],
  },
  {
    section: 'why-hybrid',
    id: 'symmetric-vs-asymmetric-hybrid',
    question: 'Do AES-256 and SHA-256 need hybrid post-quantum versions?',
    answer: [
      'The UK National Cyber Security Centre says organizations can keep using existing symmetric ciphers like AES with at least 128-bit keys and hash functions like SHA-256.',
      'Unlike public-key cryptography used for key exchange and signatures, neither symmetric encryption nor hash functions are significantly affected by quantum computers.',
      'NIST IR 8547 likewise notes that existing symmetric standards are less vulnerable to quantum attacks, so NIST does not expect to replace them during post-quantum migration.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'ikev2-hybrid-vs-ppk',
    question:
      'Is hybrid IKEv2 post-quantum key exchange better than a pre-shared key workaround for VPNs?',
    answer: [
      'Yes, RFC 9370 describes multiple key exchanges in IKEv2 (the IPsec VPN setup protocol) as a long-term solution, whereas RFC 8784 pre-shared keys are short-term.',
      'Post-quantum pre-shared keys (PPKs) require out-of-band setup, rarely rotate under RFC 8784, and do not scale as each peer pair needs its own secret.',
      'A leaked static PPK breaks post-quantum forward secrecy (protection of recorded past sessions), while IKEv2 post-quantum key exchanges require fresh ephemeral keys each time.',
      'RFC 9370 handles large post-quantum messages through encrypted intermediate exchanges that allow IKE fragmentation, though extra pre-authentication work raises denial-of-service risk for responders.',
    ],
  },
  {
    section: 'kem-tls',
    id: 'check-hybrid-tls',
    question: 'How can an ordinary person check if a website uses hybrid post-quantum encryption?',
    answer: [
      'In Chrome or Microsoft Edge, opening Developer Tools (the built-in inspection panel) and viewing an origin in the Security section shows connection and certificate details.',
      'In Firefox, the Network Monitor displays a Security tab for HTTPS requests containing the protocol, cipher suite, and certificate details for that connection.',
      'A hybrid post-quantum connection over TLS 1.3 (the HTTPS encryption protocol) uses a combined group like X25519MLKEM768 (pairing X25519 with ML-KEM-768), named mlkem768x25519 in Firefox.',
      'Cloudflare also offers a test page at pq.cloudflareresearch.com to confirm whether a browser negotiates post-quantum key agreement with Cloudflare servers.',
    ],
  },
  {
    section: 'who-recommends',
    id: 'code-signing-hash-based',
    question:
      'For long-term code and firmware signing, should you use hybrid ML-DSA+RSA or standalone LMS or SLH-DSA?',
    answer: [
      'NIST standards allow standalone hash-based signatures for long-term firmware and code signing, so the choice depends on state tracking, signature size, and hybrid hedging.',
      'LMS is a stateful hash-based scheme suited to firmware updates, meaning hardware signing modules must track one-time keys so none are ever reused.',
      'SLH-DSA, standardized from SPHINCS+ in FIPS 205, removes state tracking, but its signatures start around 8 kilobytes and signing is much slower than verification.',
      'RFC 10073 hybrid ML-DSA+RSA signatures hedge against flaws in ML-DSA, yet give no backwards compatibility with legacy apps because only upgraded systems recognize their identifiers.',
    ],
  },
  {
    section: 'hybrid-risks',
    id: 'urgency-hybrid-signatures',
    question:
      'Why deploy hybrid digital signatures or certificates now if harvest-now-decrypt-later targets confidentiality?',
    answer: [
      'Unlike encryption, authentication stays secure as long as its algorithms and keys are secure at the moment they are used, so recording traffic today does not break it later.',
      'NIST still calls the move to post-quantum signatures urgent, because the transition takes longer, is more complex, and needs more parties to coordinate.',
      'Some devices also cannot have their signature verification code updated after they are manufactured.',
      'NIST describes hybrid solutions as a hedge against a cryptographic or implementation flaw in one of the component algorithms.',
    ],
  },
  {
    section: 'kem-tls',
    id: 'test-hybrid-tls-cli',
    question:
      'How can you test from the command line whether Nginx or HAProxy negotiates X25519MLKEM768?',
    answer: [
      'OpenSSL provides s_client, a generic command line client that connects to any TLS server such as Nginx or HAProxy for handshake diagnostics.',
      'NGINX documents running openssl s_client from OpenSSL 3.5 or later with -connect host:443, -servername, -tls1_3, and -groups X25519MLKEM768 to force that hybrid group.',
      'OpenSSL prints Negotiated TLS1.3 group: X25519MLKEM768 when the endpoint accepts the hybrid key exchange, Peer Temp Key for classical groups, and <NULL> if the handshake fails.',
      'NGINX notes that running verbose curl built with OpenSSL 3.5 also prints the negotiated group in its SSL connection line.',
    ],
  },
  {
    section: 'kem-tls',
    id: 'tls-middlebox-hangs',
    question:
      'Why does enabling hybrid TLS in Chrome cause handshake hangs, timeouts, and resets behind corporate firewalls?',
    answer: [
      'Hybrid post-quantum key exchange enlarges the ClientHello, the opening message of a TLS handshake, so it no longer fits in one network packet and splits across two.',
      'Cloudflare reports that although TLS permits a split ClientHello, many middleboxes, meaning network devices inspecting or forwarding traffic, tacitly assume the entire message fits inside a single packet.',
      'Cloudflare notes that this protocol ossification, where devices reject valid new protocol behavior, has caused middleboxes to drop connections with a split ClientHello.',
      'Microsoft states that networking middleware with flawed TLS implementations can malfunction and disconnect when clients send unrecognized options or larger post-quantum handshake messages.',
    ],
  },
  {
    section: 'who-recommends',
    id: 'browser-cloud-hybrid-support',
    question:
      'Which major browsers and cloud providers enable hybrid post-quantum key exchange by default, and which need manual settings?',
    answer: [
      'Cloudflare reports that all major browsers have joined Chrome in turning on post-quantum key agreement by default, and Apple does so in iOS 26 and macOS Tahoe 26.',
      'Cloudflare, Google Cloud load balancers since October 2026, and Microsoft Azure Front Door all enable hybrid post-quantum TLS 1.3 key exchange by default.',
      'AWS enables hybrid post-quantum key exchange across all existing CloudFront TLS security policies and defaults Console Application Load Balancer listeners to a post-quantum policy.',
      'AWS documents that Application Load Balancer listeners created with the AWS CLI, CloudFormation, or CDK still default to ELBSecurityPolicy-2016-08 and need manual policy selection.',
    ],
  },
]
