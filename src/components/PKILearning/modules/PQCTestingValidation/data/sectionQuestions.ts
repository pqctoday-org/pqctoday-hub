// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'capacity-verification',
    id: 'much-extra-bandwidth-packet-capture-storage-post',
    question:
      'How much extra bandwidth and packet-capture storage do post-quantum certificates and key shares add at 10 Gbps?',
    answer: [
      'No single percentage applies at 10 gigabits per second because extra bandwidth and capture storage scale with handshake rate, per-handshake bytes, and capture snapshot length.',
      'Under RFC 10024, hybrid X25519MLKEM768 key exchange sends 1,216 bytes from the client and 1,120 bytes from the server during each Transport Layer Security (TLS) handshake.',
      'Cloudflare notes that post-quantum key agreement adds 1.2 kilobytes client to server and 1.1 kilobytes server to client in each handshake.',
      'In packet capture tools like tcpdump, snapshot length (snaplen) controls how many bytes of each packet are saved, trading higher storage and buffering pressure against truncated protocol data.',
    ],
  },
  {
    section: 'capacity-verification',
    id: 'tcp-segmentation-affect-post-quantum-clienthello-key',
    question:
      'How does TCP segmentation affect a post-quantum ClientHello when the key share exceeds a 1500-byte MTU?',
    answer: [
      'When a post-quantum key share pushes a ClientHello, the opening encryption message, past a 1,500-byte Maximum Transmission Unit (MTU), TCP splits it across multiple segments.',
      "RFC 6928 raises TCP's initial congestion window to 10 segments, or 14,600 bytes, so a two-segment ClientHello transmits together without waiting an extra round trip.",
      'Cloudflare explains that operating system TCP stacks normally reassemble split packets transparently, but some middleboxes and load balancers assume every ClientHello fits inside one packet.',
      'Zscaler notes that hardware firewalls or appliances unable to reassemble a multi-segment ClientHello either drop the connection or pass the traffic through uninspected.',
    ],
  },
  {
    section: 'capacity-verification',
    id: 'continuous-network-monitoring-needed-post-quantum-cryptograp',
    question:
      'Why is continuous network monitoring needed for post-quantum cryptography instead of a one-time audit?',
    answer: [
      'Continuous network monitoring is needed because post-quantum migration is an ongoing process where configurations, software, and connected systems change long after an initial audit.',
      'The UK National Cyber Security Centre states that post-quantum migration is an iterative activity requiring multiple deployment and testing cycles.',
      'The UK National Cyber Security Centre also notes that because Transport Layer Security (TLS) has many configuration options, servers should be tested regularly.',
      'NIST SP 800-137 defines continuous monitoring as maintaining ongoing awareness of security, vulnerabilities, and threats, while CISA notes federal guidance requires keeping a current quantum-vulnerable inventory.',
    ],
  },
  {
    section: 'capacity-verification',
    id: 'difference-site-claiming-quantum-ready-actually-passing',
    question:
      'What is the difference between a site claiming to be quantum-ready and actually passing a handshake test?',
    answer: [
      'A quantum-ready claim often reflects a roadmap or planned configuration, whereas passing a handshake test proves the server negotiates post-quantum key exchange live on the wire.',
      'The UK National Cyber Security Centre states that only properly configured Transport Layer Security (TLS) 1.3 protects against quantum attacks, and advises regular server testing.',
      'A June 2026 internet measurement study found that 50.7 percent of tested domains still use classical key exchange despite growing hybrid post-quantum adoption.',
      'Cloudflare also notes that organizations face two separate post-quantum migrations, covering key agreement first and digital signatures or certificates separately.',
    ],
  },
  {
    section: 'capacity-verification',
    id: 'checking-server-config-files-not-enough-compared',
    question:
      'Why is checking server config files not enough compared with live packet captures and handshake probes?',
    answer: [
      'Server configuration files only show intended settings and cannot reveal whether clients, proxies, and network paths actually negotiate post-quantum encryption on the wire.',
      'Under RFC 9954, a hybrid-aware endpoint still falls back to a classical shared secret whenever the remote peer lacks hybrid support and downgrade is allowed.',
      'Cloudflare notes that middleboxes and load balancers expecting a single-packet ClientHello, the opening handshake message, can mishandle split post-quantum handshakes.',
      'Zscaler also notes that a legacy inspecting proxy without post-quantum support forces inspected connections back to a classical key exchange group.',
    ],
  },
  {
    section: 'fips-acvp',
    id: 'auditors-accept-passive-packet-capture-reports-alone',
    question:
      'Will auditors accept passive packet capture reports alone as compliance evidence for FIPS 203 and FIPS 204?',
    answer: [
      'No, passive packet capture reports alone cannot prove Federal Information Processing Standards (FIPS) 203 and 204 compliance because they neither show encrypted certificates nor prove module validation.',
      'Under RFC 9846, Transport Layer Security (TLS) 1.3 encrypts all handshake messages after ServerHello, and Zeek documents that TLS 1.3 hides server certificates from passive observers.',
      'Because those certificates are encrypted on the wire, a passive capture cannot verify FIPS 204 ML-DSA digital signatures without decryption or separate certificate records.',
      "For federal compliance, NIST's Cryptographic Module Validation Program (CMVP) validates modules to FIPS 140-3 through accredited independent laboratories, so module certificates are required alongside network evidence.",
    ],
  },
  {
    section: 'interop-testing',
    id: 'tls-inspecting-firewall-silently-downgrade-hybrid-post',
    question:
      'Why does a TLS-inspecting firewall silently downgrade hybrid post-quantum handshakes to X25519 without logging an error?',
    answer: [
      'A Transport Layer Security (TLS) inspecting firewall without post-quantum support terminates the handshake and negotiates a classical group like X25519, which completes normally without protocol errors.',
      'Under RFC 9954, a hybrid-aware client connecting to a non-hybrid-aware peer establishes a classical shared secret whenever the client allows backwards-compatible downgrade.',
      'Zscaler notes that a legacy proxy terminating TLS without post-quantum key exchange groups forces a classical key exchange, often via a HelloRetryRequest retry message.',
      'Because negotiating a mutually supported classical group is a valid TLS 1.3 handshake under RFC 9846, neither endpoint aborts or logs a handshake failure.',
    ],
  },
  {
    section: 'interop-testing',
    id: 'helloretryrequest-triggered-client-server-disagree-post-quan',
    question:
      'How is a HelloRetryRequest triggered when a client and server disagree on post-quantum key shares?',
    answer: [
      "A server sends a HelloRetryRequest, a retry handshake message, when the client's offered key share is unacceptable but both peers share another group in supported_groups.",
      'Under RFC 9846, the server sends HelloRetryRequest when it finds acceptable parameters overall but the opening ClientHello lacks enough key-share information to continue.',
      'Rustls explains that HelloRetryRequest instructs the client to send a new ClientHello containing a key share for the specific mutually acceptable group the server selected.',
      'Cloudflare notes that this retry adds an extra network round trip to the Transport Layer Security (TLS) 1.3 handshake.',
    ],
  },
  {
    section: 'interop-testing',
    id: 'ietf-rfc-10024-standardize-hybrid-tls-1',
    question: 'Does IETF RFC 10024 standardize the hybrid TLS 1.3 key exchange wire format?',
    answer: [
      'Yes, IETF RFC 10024 standardizes the wire format for three hybrid Transport Layer Security (TLS) 1.3 key agreement groups: X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024.',
      'RFC 10024 applies the general hybrid framework in RFC 9954, where each algorithm pairing is represented as a single NamedGroup identifier in the supported_groups extension.',
      'For X25519MLKEM768, RFC 10024 sets the client share to 1,216 bytes combining an ML-KEM-768 encapsulation key, which wraps a secret, with an X25519 share.',
      'RFC 10024 sets the server share to 1,120 bytes combining an ML-KEM ciphertext, the wrapped secret, with X25519, and concatenates both shared secrets.',
    ],
  },
  {
    section: 'passive-vs-active',
    id: 'cryptographic-bill-materials-network-scanners-help-build',
    question:
      'What is a cryptographic bill of materials and how do network scanners help build one?',
    answer: [
      'A Cryptographic Bill of Materials (CBOM) extends a software bill of materials with an object model describing cryptographic assets and their dependencies.',
      'OWASP CycloneDX states that a CBOM represents algorithms, keys, certificates, and software component relationships so organizations can spot deprecated algorithms and expired certificates.',
      'NIST SP 1800-38B explains that cryptographic discovery combines passive network observations and active network scans to collect descriptive data elements for inventory comparison.',
      'NIST SP 1800-38B notes that network sensors analyze operational network traffic in real time to discover quantum-vulnerable cryptography alongside active scans.',
    ],
  },
  {
    section: 'passive-vs-active',
    id: 'you-detect-silent-fallback-from-hybrid-ml',
    question:
      'How can you detect silent fallback from hybrid ML-KEM to classical X25519 in passive telemetry?',
    answer: [
      "Passive telemetry detects silent fallback by comparing the key-exchange groups offered in a client's opening ClientHello message against the single group chosen by the server.",
      'The Zeek network monitor documents its ssl-log-ext.zeek script, which is not loaded by default and adds detailed Transport Layer Security (TLS) handshake fields to ssl.log.',
      'In TLS 1.3, the server returns one selected key share in ServerHello or requests a mutually supported group in a HelloRetryRequest retry message.',
      'When ClientHello offers X25519MLKEM768 in supported_groups while the server selects classical X25519, comparing those handshake messages distinguishes silent fallback from a classical-only client.',
    ],
  },
  {
    section: 'passive-vs-active',
    id: 'i-check-whether-ssh-servers-clients-negotiate',
    question: 'How do I check whether SSH servers and clients negotiate mlkem768x25519-sha256?',
    answer: [
      'You can verify Secure Shell (SSH) post-quantum key exchange using verbose client logging, server configuration checks, or the ssh-audit auditing tool.',
      'OpenSSH documents running ssh -v for debugging messages about connection progress and sshd -T to print the effective server configuration.',
      'OpenSSH 10.0 made the hybrid post-quantum algorithm mlkem768x25519-sha256 the default client key agreement method after OpenSSH 9.9 added it.',
      'The ssh-audit project states that ssh-audit audits SSH server and client security settings including key exchange, encryption, and compatibility.',
    ],
  },
  {
    section: 'passive-vs-active',
    id: 'post-quantum-network-scanner-look-during-tls',
    question: 'What does a post-quantum network scanner look for during a TLS handshake?',
    answer: [
      'A post-quantum network scanner inspects Transport Layer Security (TLS) 1.3 handshake extensions for key exchange and signatures, plus algorithm identifiers in X.509 certificates.',
      "In TLS 1.3, a ClientHello without a pre-shared key must include supported_groups, key_share, and signature_algorithms, and ServerHello returns the server's chosen key_share group.",
      'For hybrid post-quantum key agreement, RFC 10024 defines X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024 and specifies their code points for TLS 1.3.',
      "Inside X.509 certificates, RFC 5280 defines signatureAlgorithm and SubjectPublicKeyInfo fields carrying algorithm identifiers for the certificate's signing and public-key algorithms.",
    ],
  },
  {
    section: 'passive-vs-active',
    id: 'tls-clienthello-serverhello-fields-confirm-x25519mlkem768-wa',
    question:
      'Which TLS ClientHello and ServerHello fields confirm X25519MLKEM768 was negotiated in Wireshark?',
    answer: [
      'Inspect the ClientHello supported_groups and key_share extensions and the ServerHello key_share extension for X25519MLKEM768, which uses code point 0x11EC (4588).',
      'In TLS 1.3, ClientHello supported_groups lists offered key-exchange groups and ServerHello key_share contains the single KeyShareEntry selected by the server.',
      'Under RFC 10024, an X25519MLKEM768 ClientHello carries a 1,216-byte client share combining 1,184 bytes for ML-KEM and 32 bytes for X25519.',
      'RFC 10024 defines a 1,120-byte ServerHello server share for X25519MLKEM768, combining 1,088 bytes for the ML-KEM ciphertext and 32 bytes for X25519.',
    ],
  },
  {
    section: 'performance-testing-method',
    id: 'safest-way-test-post-quantum-ikev2-ipsec',
    question:
      'What is the safest way to test post-quantum IKEv2 and IPsec tunnels across branch firewalls without dropping VPN links?',
    answer: [
      'The safest approach tests post-quantum Internet Key Exchange version 2 (IKEv2) tunnels in a lab before enabling optional hybrid proposals with fragmentation on branch firewalls.',
      'CISA and NIST recommend testing new post-quantum cryptographic standards in a lab environment first and validating products before production rollout.',
      'RFC 9370 lets initiators propose optional post-quantum key exchanges with NONE so unsupported peers fall back to classical IKEv2 without dropping tunnels.',
      'RFC 9370 also moves large post-quantum keys into encrypted intermediate messages so RFC 7383 IKEv2 fragmentation avoids network devices dropping IP fragments.',
    ],
  },
  {
    section: 'performance-testing-method',
    id: 'testing-post-quantum-key-exchange-differ-from',
    question:
      'How does testing post-quantum key exchange differ from testing post-quantum digital signatures in TLS certificate chains?',
    answer: [
      'Testing post-quantum key exchange checks group negotiation and oversized ClientHello delivery, while testing certificate chains checks signature negotiation and certificate authority trust.',
      'In TLS 1.3, RFC 9846 uses supported_groups and key_share to negotiate key exchange, and hybrid groups enlarge the opening ClientHello message past one packet.',
      'By contrast, RFC 9846 uses signature_algorithms for handshake signatures and signature_algorithms_cert to advertise which digital signature algorithms a client can validate in X.509 certificates.',
      'Cloudflare notes that server authentication also requires clients to check trust in the issuing certificate authority and verify the handshake signature over the transcript.',
    ],
  },
  {
    section: 'performance-testing-method',
    id: 'much-slower-websites-apis-feel-users-after',
    question:
      'How much slower will websites and APIs feel to users after turning on hybrid ML-KEM?',
    answer: [
      'Most website and API users will barely notice hybrid ML-KEM, a post-quantum key exchange algorithm, because connection reuse spreads its tiny handshake cost across many requests.',
      'Amazon Web Services reports hybrid ML-KEM adds roughly 1,600 bytes and 80 to 150 microseconds per handshake, reducing API throughput by just 0.05 percent with reuse.',
      'Amazon Web Services measured a 2.3 percent throughput drop without connection reuse, when every single HTTP request opened a fresh TLS handshake.',
      'Cloudflare cites a 4 percent TLS handshake slowdown for post-quantum key agreement, while Amazon Science found extra handshake kilobytes unnoticeable on transfers of hundreds of kilobytes.',
    ],
  },
  {
    section: 'performance-testing-method',
    id: 'lab-benchmarks-show-big-handshake-latency-spikes',
    question:
      'Why do lab benchmarks show big handshake latency spikes for PQC while real-world Time-to-Last-Byte barely changes?',
    answer: [
      'Lab benchmarks isolate fresh handshake setup time, whereas real-world Time-to-Last-Byte (TTLB), the full time until data finishes arriving, includes payload transfer and connection reuse.',
      'Amazon Science explains that handshake-only comparisons measure time to first byte and ignore the data transfer time that makes up total connection delay.',
      'Amazon Science reports that a few extra post-quantum handshake kilobytes are not noticeable when connections transfer hundreds of kilobytes or more, unlike transfers under 20 kilobytes.',
      'Amazon Web Services also shows that reusing TLS connections amortizes handshake overhead across many HTTP requests, shrinking throughput loss from 2.3 percent down to 0.05 percent.',
    ],
  },
  {
    section: 'why-pqc-testing',
    id: 'true-turning-post-quantum-encryption-breaks-older',
    question:
      'Is it true that turning on post-quantum encryption breaks older routers and doubles internet bandwidth usage?',
    answer: [
      'No, post-quantum encryption does not double internet bandwidth, and failures stem from buggy middleboxes, load balancers, or routers inspecting split handshake packets rather than normal forwarding.',
      'Cloudflare notes that protocol ossification affects middleboxes, load balancers, and other software that tacitly assume the opening TLS ClientHello message always fits in one packet.',
      'Cloudflare explains that bulk data does not double bandwidth because existing symmetric ciphers such as AES128-GCM and ChaCha20-Poly1305 remain secure for ongoing encrypted traffic.',
      'Cloudflare reports that only the opening handshake grows, adding 1.2 kilobytes from client to server and 1.1 kilobytes from server to client.',
    ],
  },
]
