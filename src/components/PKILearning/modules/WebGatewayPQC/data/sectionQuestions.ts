// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'architecture',
    id: 'organizations-upgrade-premises-load-balancers-post-quantum',
    question:
      'Should organizations upgrade on-premises load balancers for post-quantum TLS or offload it to a cloud CDN?',
    answer: [
      'Putting a cloud content delivery network (CDN) in front of on-premises load balancers adds internet-facing post-quantum protection faster, while leaving separate origin hops exposed until upgraded.',
      'The UK National Cyber Security Centre lists switching to a new platform, for example moving from on-premises to cloud infrastructure, as one migration option.',
      'Microsoft documents that edge offload terminates Transport Layer Security (TLS) and opens a separate origin connection, while Cloudflare notes origin protection still requires origin support.',
      'Cloudflare also documents that keeping TLS private keys off its edge via Keyless SSL is available only to Enterprise customers with their own certificates.',
    ],
  },
  {
    section: 'architecture',
    id: 'high-security-internal-apps-teams-terminate-post',
    question:
      'For high-security internal apps, should teams terminate post-quantum TLS at the load balancer or use TLS passthrough?',
    answer: [
      'Transport Layer Security (TLS) passthrough keeps private keys on backend servers for end-to-end encryption, whereas terminating and re-encrypting at the load balancer enables centralized traffic inspection.',
      'Google Cloud documents that a passthrough load balancer does not terminate user connections, forwarding unchanged packets so the backend servers terminate TLS directly.',
      'Amazon Web Services documents that terminating TLS at an Application Load Balancer lets the load balancer decrypt client requests and apply AWS WAF filtering rules.',
      'Microsoft documents that when unencrypted backend links violate security requirements, terminating TLS at the gateway to inspect traffic and re-encrypting a new backend session protects both legs.',
    ],
  },
  {
    section: 'cdn-edge',
    id: 'aws-alb-cloudfront-security-policies-enable-ml',
    question:
      'Which AWS ALB and CloudFront security policies enable ML-KEM key exchange, and are they on by default?',
    answer: [
      'Amazon Web Services enables Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) key exchange automatically on CloudFront TLS 1.3 connections, while Application Load Balancer (ALB) defaults depend on how listeners are created.',
      'AWS documents that ALB security policies with PQ in their names, such as ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09 and ELBSecurityPolicy-TLS13-1-3-PQ-2025-09, support hybrid ML-KEM key exchange over TLS 1.3.',
      'AWS documents that new ALB HTTPS listeners created in the console default to ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09, whereas CLI, CloudFormation, and CDK listeners default to classical ELBSecurityPolicy-2016-08.',
      'AWS documents that CloudFront supports X25519MLKEM768 and SecP256r1MLKEM768 over TLS 1.3, and updated AWS service endpoints automatically prefer post-quantum key exchange when clients support it.',
    ],
  },
  {
    section: 'cdn-edge',
    id: 'post-quantum-tls-at-cdn-edge-protect',
    question:
      'Does post-quantum TLS at the CDN edge protect traffic if the edge-to-origin connection still uses X25519?',
    answer: [
      'No, enabling post-quantum Transport Layer Security (TLS) only at the content delivery network (CDN) edge protects the visitor hop while leaving the classical origin hop exposed.',
      'Microsoft documents that a CDN edge terminates the client TLS session and opens a separate connection to the origin server.',
      "Cloudflare explains that classical X25519 elliptic curve key agreement is vulnerable to future quantum computers running Shor's algorithm.",
      'IETF RFC 9954 notes that an attacker who passively records classically encrypted traffic today can break its confidentiality retroactively once a quantum computer arrives.',
    ],
  },
  {
    section: 'cdn-edge',
    id: 'cdns-cloud-load-balancers-charge-extra-post',
    question:
      'Do CDNs and cloud load balancers charge extra for post-quantum TLS policies, or is it in standard tiers?',
    answer: [
      'Major content delivery networks (CDNs) and cloud load balancers include hybrid post-quantum Transport Layer Security (TLS) key exchange in standard tiers, though custom certificate features can cost extra.',
      'Cloudflare states that it offers post-quantum cryptography free of charge and makes automatic origin key exchange available on all plans.',
      'Google Cloud, Fastly, and Akamai all document hybrid post-quantum key exchange as enabled by default on standard TLS 1.3 load balancers and hostnames.',
      'Cloudflare documents that Custom Origin Trust Store for ML-DSA origin certificate authorities requires Advanced Certificate Manager, and Keyless SSL is available only to Enterprise customers.',
    ],
  },
  {
    section: 'cdn-edge',
    id: 'cloudflare-akamai-fastly-support-post-quantum-tls',
    question:
      'Which of Cloudflare, Akamai, and Fastly support post-quantum TLS on both visitor-to-edge and edge-to-origin connections?',
    answer: [
      'Cloudflare, Akamai, and Fastly all support hybrid post-quantum Transport Layer Security (TLS) key exchange on both visitor-to-edge and edge-to-origin connections.',
      'Cloudflare documents hybrid key agreement for all TLS 1.3 websites and APIs at its edge, plus X25519MLKEM768 key agreement and ML-DSA origin authentication to compatible origins.',
      'Akamai documents that Post Quantum Cryptography (PQC) Client to Edge is enabled by default for Standard and Enhanced TLS hostnames, while PQC to Origin is disabled by default.',
      'Fastly states that post-quantum key exchange is live for client-to-edge and origin connections, enabled by default in Compute and configurable in the UI for VCL services.',
    ],
  },
  {
    section: 'cdn-edge',
    id: 'cdn-origin-health-checks-fail-after-enabling',
    question:
      'Why do CDN-to-origin health checks fail after enabling post-quantum TLS to a WAF-protected origin?',
    answer: [
      'Post-quantum key exchange makes the TLS ClientHello (opening handshake message) split across two network packets, which buggy firewalls or middleboxes can drop and break origin probes.',
      'Cloudflare documents that adding ML-KEM typically splits the ClientHello across two packets, raising compatibility risks for origin servers and middleboxes in front of them.',
      'Cloudflare reports that during earlier post-quantum experiments, middleboxes dropped connections with a split ClientHello or tripped over large post-quantum handshakes.',
      'If policy allows classical key exchange, Cloudflare documents clearing the Post-quantum hybrid compliance setting, although an origin can still select a hybrid group that Cloudflare offers.',
    ],
  },
  {
    section: 'cert-lifecycle',
    id: 'composite-x-509-certificates-compare-merkle-tree',
    question:
      'How do composite X.509 certificates compare to Merkle Tree Certificates for solving certificate chain bloat at CDN edges?',
    answer: [
      'Composite X.509 certificates increase handshake size by combining two signature algorithms, whereas Merkle Tree Certificates reduce chain bloat by replacing authority signatures with compact hash inclusion proofs.',
      'IETF RFC 10073 defines composite signatures that combine ML-DSA with RSA or elliptic curve algorithms, so ML-DSA-44 with RSA-2048 takes 2,676 bytes instead of 2,420.',
      'By contrast, the IETF Merkle Tree Certificates draft shows a landmark-relative inclusion proof takes 736 bytes with no signatures, nearly ten times smaller than three ML-DSA-44 signatures.',
      'The Merkle Tree Certificates draft assumes 7-day short-lived certificates for its issuance estimates while noting that existing revocation mechanisms like CRLs and OCSP still apply unchanged.',
    ],
  },
  {
    section: 'inspection',
    id: 'enterprises-still-use-chrome-edge-group-policy',
    question:
      'Can enterprises still use a Chrome or Edge Group Policy to disable post-quantum TLS while waiting for firewall patches?',
    answer: [
      'No, both Google Chrome and Microsoft Edge removed the temporary PostQuantumKeyAgreementEnabled enterprise policy after version 146.',
      'Microsoft documents that PostQuantumKeyAgreementEnabled is obsolete and was removed starting in Microsoft Edge version 147, so post-quantum key agreement can no longer be disabled.',
      "Chromium's policy definition likewise marks PostQuantumKeyAgreementEnabled deprecated and supported only on Chrome versions 116 through 146.",
      'Both Microsoft and Chromium state that administrators encountering malfunctioning network devices should contact their device vendors for fixes that add proper post-quantum support.',
    ],
  },
  {
    section: 'inspection',
    id: 'post-quantum-tls-stop-employers-from-inspecting',
    question: 'Does post-quantum TLS stop employers from inspecting employee web traffic?',
    answer: [
      'No, post-quantum Transport Layer Security (TLS) does not stop employers from inspecting employee web traffic through a corporate proxy.',
      'Palo Alto Networks explains that an inspecting firewall establishes two separate encrypted sessions, decrypting traffic to plaintext and re-encrypting it toward the destination.',
      'Palo Alto Networks adds that the proxy presents a copy of the website certificate signed by a trusted enterprise Certificate Authority installed on managed devices.',
      'Because each proxy leg negotiates TLS independently, updated gateways support post-quantum key exchange or fall back to classical groups under RFC 9954.',
    ],
  },
  {
    section: 'inspection',
    id: 'deep-packet-inspection-appliance-fail-read-sni',
    question:
      'Why does a deep packet inspection appliance fail to read SNI in a two-packet post-quantum ClientHello?',
    answer: [
      'A deep packet inspection appliance fails to read the Server Name Indication (SNI) hostname when it inspects only the first packet without reassembling the split ClientHello.',
      'Cloudflare notes that the ClientHello carries the SNI hostname and key agreement methods, and adding a large post-quantum key share splits it across packets.',
      'Cloudflare explains that optimized middleboxes inspecting each packet separately may fail to track partial messages across packets instead of reassembling the full Transmission Control Protocol (TCP) stream.',
      'When an appliance reads only an incomplete first packet, it cannot parse the full ClientHello or match policies that rely on the SNI.',
    ],
  },
  {
    section: 'inspection',
    id: 'middlebox-failure-post-quantum-tls-browser-updates',
    question:
      'What is a middlebox failure in post-quantum TLS, and why did browser updates break corporate offices?',
    answer: [
      'A middlebox failure occurs when a network device inspecting or forwarding traffic, such as a firewall or proxy, drops a valid post-quantum TLS handshake.',
      'Cloudflare explains that post-quantum key shares expand the opening ClientHello beyond one network packet, exposing middleboxes that tacitly assume every ClientHello fits inside one packet.',
      'Google reports that some TLS middleboxes failed during hybrid post-quantum testing because of improperly hardcoded restrictions on handshake message size.',
      'When browsers enabled hybrid post-quantum key exchange by default, offices behind such devices could lose connections, because the devices may drop a fragmented ClientHello.',
    ],
  },
  {
    section: 'inspection',
    id: 'secure-web-gateway-post-quantum-https-traffic',
    question:
      'What does a Secure Web Gateway do to post-quantum HTTPS traffic during TLS inspection?',
    answer: [
      "When TLS inspection is enabled, a Secure Web Gateway (SWG) terminates the user's HTTPS session, scans plaintext for threats, and opens a second session to the website.",
      'Cloudflare explains that an SWG acts as a protective proxy between employees and the internet, decrypting HTTPS traffic to block malware, unsafe sites, and data loss.',
      'Palo Alto Networks explains that in forward proxy mode, the gateway acts as a trusted third party, re-signing a website certificate copy with an enterprise Certificate Authority.',
      'Because the gateway terminates and re-encrypts traffic across two separate connections, each side negotiates post-quantum or classical TLS independently.',
    ],
  },
  {
    section: 'performance',
    id: 'adding-ml-kem-768-push-tls-clienthello',
    question:
      'Why does adding ML-KEM-768 push the TLS ClientHello past 1,500 bytes across two TCP packets?',
    answer: [
      'Adding ML-KEM-768 pushes the opening TLS ClientHello past one Ethernet packet because its hybrid key share adds 1,216 bytes, exceeding the 1,460-byte TCP payload limit.',
      'IETF RFC 10024 specifies that the X25519MLKEM768 client key share totals 1,216 bytes, combining 1,184 bytes for ML-KEM-768 with 32 bytes for X25519.',
      'Cloudflare explains that a 1,500-byte Maximum Transmission Unit (MTU, the largest packet size) minus 20-byte IP and 20-byte TCP headers leaves a 1,460-byte Maximum Segment Size (MSS).',
      'An IETF draft notes that when the post-quantum key share pushes ClientHello past the MTU, TCP splits the message across multiple segments.',
    ],
  },
  {
    section: 'performance',
    id: 'cdns-keep-handshake-latency-low-ml-dsa',
    question: 'How do CDNs keep handshake latency low when ML-DSA chains and SCTs exceed TCP IW10?',
    answer: [
      'Content delivery networks (CDNs) can keep handshake latency low with larger initial congestion windows at edge servers and, in experiments, compact Merkle Tree Certificates.',
      'Cloudflare explains that TCP starts with ten packets, around 14 kilobytes, so large ML-DSA chains and Signed Certificate Timestamps (SCTs) trigger an extra round trip.',
      'Cloudflare notes that because its edge servers sit close to users, it uses a larger congestion window that pushes the extra round-trip jump to around 40 kilobytes.',
      'Cloudflare also deployed experimental Merkle Tree Certificates, replacing multiple chain and SCT signatures with one public key, one signature, and an inclusion proof under 1 kilobyte.',
    ],
  },
  {
    section: 'performance',
    id: 'quic-http-3-traffic-stall-fall-back',
    question:
      'Why does QUIC and HTTP/3 traffic stall or fall back to HTTP/2 after enabling post-quantum key exchange?',
    answer: [
      'Post-quantum key shares enlarge the opening ClientHello so a QUIC client sends multiple Initial User Datagram Protocol (UDP) packets, which can stall and trigger HTTP/2 fallback.',
      'Cloudflare explains that a large ClientHello makes a QUIC client send multiple Initial packets with one random connection identifier, which some QUIC load balancers do not expect.',
      'An IETF draft adds that middleboxes often mishandle fragmented UDP packets, causing handshake delays or drops.',
      'IETF RFC 9308 and tldr.fail note that HTTP over QUIC is engineered with a TCP fallback, so stalls silently fall back to HTTP/2 over TCP.',
    ],
  },
  {
    section: 'pq-tls-termination-point',
    id: 'hybrid-x25519mlkem768-reverse-proxy-handle-older-classical',
    question:
      'How does a hybrid X25519MLKEM768 reverse proxy handle an older classical TLS 1.3 mobile client?',
    answer: [
      'When a classical-only TLS 1.3 client connects to a hybrid-enabled reverse proxy, the proxy selects a mutually supported classical group and completes a standard classical handshake.',
      'In TLS 1.3, the client lists its supported groups in the supported_groups extension and sends shares for some or all of them in the key_share extension.',
      'Under IETF RFC 9954, a hybrid-aware server connecting to a non-hybrid-aware client establishes a non-hybrid shared secret if it is willing to downgrade.',
      'If the server and client share no overlapping group, TLS 1.3 requires the server to abort the handshake with a fatal alert.',
    ],
  },
  {
    section: 'pq-tls-termination-point',
    id: 'safest-way-roll-out-post-quantum-tls',
    question:
      'What is the safest way to roll out post-quantum TLS on production load balancers without breaking legacy API clients?',
    answer: [
      'Operators roll out post-quantum Transport Layer Security (TLS) in phases by enabling hybrid policies that keep classical key exchange active alongside ML-KEM for older clients.',
      'Amazon Web Services documents that its post-quantum Application Load Balancer security policies support both classical and ML-KEM key exchange, letting teams test on selected listeners first.',
      'Cloudflare warns that larger post-quantum handshake messages can break buggy middleboxes and load balancers that inspect single packets without reassembly, so phased testing matters.',
      'Amazon Web Services also documents enabling connection logs to monitor TLS handshake status, latency, and negotiated key exchange groups so teams can catch failures and roll back.',
    ],
  },
  {
    section: 'pq-tls-termination-point',
    id: 'turning-tls-1-3-aes-256-load',
    question:
      'Does turning on TLS 1.3 and AES-256 on load balancers make connections quantum-safe?',
    answer: [
      'No, enabling Transport Layer Security (TLS) 1.3 and AES-256 on load balancers does not make connections quantum-safe by itself.',
      'The UK National Cyber Security Centre states that symmetric encryption such as AES is not significantly impacted by quantum computers, unlike public-key cryptography.',
      "RFC 9958 explains that Shor's algorithm on a quantum computer can break classical public-key schemes such as RSA and elliptic curve cryptography used for key exchange and authentication.",
      'To protect TLS 1.3 handshakes, load balancers also need a post-quantum hybrid key exchange group such as X25519MLKEM768, which RFC 10024 standardizes for TLS 1.3.',
    ],
  },
  {
    section: 'vendor-paths',
    id: 'i-check-nginx-load-balancer-access-logs',
    question:
      'How can I check NGINX or load balancer access logs to measure X25519MLKEM768 visitor share?',
    answer: [
      "In NGINX, operators add the $ssl_curve variable to a custom log_format directive and write it via access_log to record each visitor's negotiated key exchange group.",
      'NGINX documents that $ssl_curve returns the negotiated curve name when running OpenSSL 3.0 or higher, letting teams count X25519MLKEM768 entries as a share of logged TLS requests.',
      'On HAProxy, operators log the ssl_fc_curve fetch, while Cloudflare records ClientTLSKeyExchangeGroup with values such as X25519MLKEM768 in HTTP request logs.',
      'On Amazon Web Services Application Load Balancers, connection logs record tls_keyexchange in Amazon S3, where Amazon Athena can query the percentage of post-quantum handshakes with SQL.',
    ],
  },
  {
    section: 'vendor-paths',
    id: 'nginx-openssl-versions-support-x25519mlkem768-ssl-ecdh',
    question:
      'Which NGINX and OpenSSL versions support X25519MLKEM768 in ssl_ecdh_curve without compiling from source?',
    answer: [
      'NGINX needs OpenSSL 3.5 or higher to configure X25519MLKEM768 in ssl_ecdh_curve, and OpenSSL 3.5 already enables and prefers hybrid post-quantum groups by default.',
      'NGINX documents that OpenSSL 3.5 or higher supports quoted curve tuples in ssl_ecdh_curve, such as X25519MLKEM768 paired with classical fallback curves.',
      'To avoid compiling from source, Debian 13 ships prebuilt NGINX 1.26 with OpenSSL 3.5, and Ubuntu 26.04 ships prebuilt NGINX 1.28.3 with OpenSSL 3.5.5.',
    ],
  },
]
