// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'certificates',
    id: 'pq-cert-ca-timelines',
    question:
      'When will public certificate authorities issue browser-trusted post-quantum TLS certificates?',
    answer: [
      'Mozilla states that no publicly trusted post-quantum certificate authorities exist yet and endorses Merkle Tree Certificates as the path forward for web authentication.',
      "Let's Encrypt notes that its early February 2027 target for Merkle Tree Certificates depends on its own progress and coordination with root programs and browsers.",
      'Google Trust Services plans a Merkle Tree Certificate test endpoint in January 2027 and production soon after, while DigiCert plans production in 2027 after early access.',
      'Microsoft is working with the Microsoft Trusted Root Program and certificate authorities to make Merkle Tree Certificates available in Microsoft Edge in early 2027.',
    ],
  },
  {
    section: 'certificates',
    id: 'mtc-vs-x509-certs',
    question:
      'How do Merkle Tree Certificates compare to standard ML-DSA certificates for keeping TLS handshakes fast?',
    answer: [
      "Google Chrome's security team states that Merkle Tree Certificates aim to keep post-quantum web connections fast by minimizing the authentication data sent in a TLS handshake.",
      'Standard ML-DSA-44 signatures are 2,420 bytes long (compared with 64 bytes for ECDSA-P256), adding significant handshake overhead, whereas Merkle Tree Certificates are designed to shrink authentication data by replacing multiple large chain signatures with compact inclusion proofs.',
    ],
  },
  {
    section: 'certificates',
    id: 'pki-acme-pqc-prep',
    question:
      'How can organizations prepare internal PKI and ACME automation for post-quantum certificates?',
    answer: [
      'UK NCSC states that migrating an enterprise public key infrastructure requires creating a new post-quantum root of trust and issuing new certificates to every network entity.',
      'UK NCSC also notes that larger post-quantum parameter sets offer higher security margins but demand more processing power, bandwidth, and space for keys and signatures.',
      "Let's Encrypt advises checking ACME client documentation for certificate profile selection support and fetching the certificate authority's staging or production directory to see available profiles.",
      "Let's Encrypt offers an mtcshortlived staging profile for testing that issues 6-day Merkle Tree Certificates exclusively for ML-DSA public keys.",
    ],
  },
  {
    section: 'certificates',
    id: 'mldsa-chain-latency',
    question:
      'Why would dropping raw ML-DSA certificates into a standard TLS 1.3 chain slow down page loads?',
    answer: [
      "Large post-quantum certificate chains can exceed TCP's initial congestion window, which caps first-round-trip data at 14 KB and forces an extra network round trip.",
      'Whenever a sender fills the congestion window, it waits a full round trip before continuing, and transfers over 42 KB incur yet another round trip.',
      "In Cloudflare's experiments, adding about 17 kB for a drop-in Dilithium2 (the pre-standardization predecessor to ML-DSA-44) replacement caused a 20 percent median handshake slowdown—with worse delays for tail-end users—even though it still fit within Cloudflare's initial congestion window.",
      'Research also shows that larger post-quantum handshakes are more sensitive to congestion limits and that even small amounts of packet loss notably raise overall latency.',
    ],
  },
  {
    section: 'certificates',
    id: 'ecdsa-vs-rsa-certs',
    question: 'How do ECDSA certificates compare to RSA certificates in TLS 1.3 handshakes?',
    answer: [
      'ECDSA certificates are smaller than RSA certificates—reducing the data transmitted during a TLS handshake—and allow servers to generate handshake signatures faster.',
      "Let's Encrypt notes that using an ECDSA key and signature instead of RSA saves nearly 400 bytes per certificate.",
      'RFC 6605 reports that ECDSA signing is significantly faster than RSA signing, whereas validating RSA signatures is significantly faster than validating ECDSA signatures.',
    ],
  },
  {
    section: 'ciphers',
    id: 'symmetric-quantum-security',
    question:
      'Does TLS 1.3 require AES-256-GCM instead of AES-128-GCM to stay safe against quantum computers?',
    answer: [
      "NIST concludes that variants of Grover's quantum search algorithm will likely give attackers no practical advantage for cryptanalytic attacks completed within years or decades.",
      'RFC 9846 states that TLS 1.3 applications must implement TLS_AES_128_GCM_SHA256 and recommends also implementing TLS_AES_256_GCM_SHA384 and TLS_CHACHA20_POLY1305_SHA256.',
      'Under the CNSA 2.0 TLS 1.3 profile, however, a compliant server must reject any cipher suite other than TLS_AES_256_GCM_SHA384.',
    ],
  },
  {
    section: 'ciphers',
    id: 'chacha20-vs-aes',
    question:
      'Is TLS_CHACHA20_POLY1305_SHA256 faster than TLS_AES_128_GCM_SHA256 without AES hardware acceleration?',
    answer: [
      'Yes, RFC 8439 reports that ChaCha20 is roughly three times as fast as AES in software-only implementations on platforms without specialized AES hardware.',
      'While AES runs very fast on processors with dedicated AES instructions, its speed drops considerably on devices that lack that hardware.',
      'RFC 7905 and RFC 8439 explain that ChaCha20 and Poly1305 use compact, low-resource operations that are easy to implement in constant time to prevent timing side-channel leaks.',
    ],
  },
  {
    section: 'handshake',
    id: 'tls13-1rtt-handshake',
    question: 'How does TLS 1.3 finish a handshake in one round trip when TLS 1.2 needed two?',
    answer: [
      "TLS 1.3 finishes in one round trip by letting the client send a key-exchange share in its initial ClientHello, whereas TLS 1.2 could not send the client's key exchange until after the hello messages selected an algorithm.",
      'In TLS 1.2, the server finishes the hello phase with a ServerHelloDone message and then waits for the client to respond.',
      'The client then sends ClientKeyExchange based on the chosen public key algorithm, so a full TLS 1.2 handshake needs two protocol rounds before application data flows.',
    ],
  },
  {
    section: 'handshake',
    id: 'hybrid-secret-combining',
    question:
      'How does a hybrid X25519MLKEM768 handshake combine both shared secrets into the TLS 1.3 key schedule?',
    answer: [
      'For X25519MLKEM768, TLS 1.3 concatenates the 32-byte ML-KEM shared secret and the 32-byte X25519 shared secret into a 64-byte input for the key schedule.',
      'TLS 1.3 mixes each new secret into its key schedule using HKDF-Extract, passing the current secret state as the salt and the new secret as keying material.',
      'RFC 10024 places the ML-KEM secret first in X25519MLKEM768, whereas SecP256r1MLKEM768 and SecP384r1MLKEM1024 place the elliptic-curve Diffie-Hellman secret first.',
      'RFC 10024 notes that the security analysis for this hybrid key agreement relies crucially on the TLS 1.3 message transcript and cannot be assumed to hold in other protocols.',
    ],
  },
  {
    section: 'handshake',
    id: 'tls13-record-version-compat',
    question:
      'Why does the outer record header of a TLS 1.3 handshake still say TLS 1.2 in packet captures?',
    answer: [
      'TLS 1.3 keeps the outer record version set to TLS 1.2 so the handshake looks like TLS 1.2 and passes through older network middleboxes more reliably.',
      'RFC 9846 states that the legacy_record_version field must be 0x0303 for all TLS 1.3 records except an initial ClientHello, which may also use 0x0301 for compatibility.',
      'Instead of relying on that header, the client and server negotiate the actual protocol version using the supported_versions extension.',
    ],
  },
  {
    section: 'handshake',
    id: 'encrypted-handshake-rationale',
    question:
      'Why did TLS 1.3 encrypt the server certificate and most handshake messages unlike TLS 1.2?',
    answer: [
      "RFC 9846 specifies that TLS 1.3 encrypts handshake messages to hide the server's certificate from passive observers and the client's certificate from both passive and active attackers.",
      'TLS 1.3 also introduces the EncryptedExtensions message so server extensions previously sent in plaintext inside ServerHello receive confidentiality protection.',
      'RFC 9065 adds that encrypting and authenticating transport protocol headers helps protect communication metadata, mitigate protocol attacks, and avoid ossification by middleboxes.',
    ],
  },
  {
    section: 'handshake',
    id: 'tls13-downgrade-protection',
    question: 'How does TLS 1.3 downgrade protection stop an active attacker from forcing TLS 1.2?',
    answer: [
      'When negotiating TLS 1.2, a TLS 1.3 server must set the last 8 bytes of its ServerHello random value to the downgrade sentinel 444F574E47524401.',
      'Any TLS 1.3 client offered TLS 1.2 or lower must check those 8 bytes and abort with an illegal_parameter alert if a downgrade sentinel matches.',
      'Because TLS 1.2 signs both random values inside ServerKeyExchange when ephemeral ciphers are used, an active attacker cannot erase that sentinel without detection.',
    ],
  },
  {
    section: 'handshake',
    id: 'tls13-extension-negotiation',
    question:
      'How are certificate signatures and key exchange groups negotiated separately in TLS 1.3 extensions?',
    answer: [
      'In TLS 1.3, the server independently chooses a cipher suite, a key exchange group and share, and a signature algorithm and certificate pair.',
      'The client sends the supported_groups extension to list its supported key exchange groups from most preferred to least preferred.',
      'For authentication, TLS 1.3 separates signature_algorithms_cert for signatures inside certificates from signature_algorithms for signatures in CertificateVerify messages.',
    ],
  },
  {
    section: 'handshake',
    id: 'clienthello-mtu-fragmentation',
    question:
      'How does a hybrid ML-KEM-768 key share affect ClientHello packet size and connection setup?',
    answer: [
      'Cloudflare reports that an X25519MLKEM768 key share is 1,216 bytes instead of 32 bytes for X25519, pushing the ClientHello past a single network packet.',
      'An IETF draft notes that splitting a ClientHello across multiple packets beyond the Maximum Transmission Unit raises the risk of packet loss, retransmissions, and handshake delays.',
      "Although RFC 6928 allows TCP's initial congestion window up to 10 segments (14,600 bytes), Cloudflare notes that some legacy middleboxes and origin servers fail on multi-packet ClientHellos.",
    ],
  },
  {
    section: 'hello-retry-request',
    id: 'vendor-rfp-mlkem',
    question:
      'What should an organization ask a firewall or load balancer vendor in an RFP about ML-KEM support?',
    answer: [
      'CISA advises organizations to procure only post-quantum-capable products in categories where those products are widely available.',
      "CISA's vendor-neutral questions help buyers check whether a vendor understands quantum risks, maintains cryptographic transparency, and supports a timely transition.",
      'Buyers can verify support for standardized RFC 10024 groups instead of the obsoleted experimental Kyber768 entries X25519Kyber768Draft00 and SecP256r1Kyber768Draft00.',
      'For certification requirements, RFC 10024 notes that X25519MLKEM768 requires a certified ML-KEM implementation, whereas SecP256r1MLKEM768 and SecP384r1MLKEM1024 require a certified ECDHE implementation (without requiring ML-KEM certification).',
    ],
  },
  {
    section: 'hello-retry-request',
    id: 'middlebox-clienthello-fragmentation',
    question:
      'Why do corporate firewalls and TLS inspection appliances drop multi-packet X25519MLKEM768 ClientHello connections, even with decryption disabled?',
    answer: [
      'Hybrid post-quantum key shares can exceed the Maximum Transmission Unit (MTU), splitting the TLS ClientHello message across multiple network packets.',
      'Cloudflare notes that some middleboxes and load balancers assume a ClientHello fits in one packet, and an IETF draft adds that TLS inspection middleboxes unable to reassemble a multi-segment ClientHello can cause the handshake to fail.',
      'Palo Alto Networks reports that even with SSL decryption disabled, firewalls still read the plaintext Server Name Indication (SNI) field in the ClientHello to classify traffic.',
      'When a fragmented ClientHello leaves the SNI unreadable in the incomplete first packet, Palo Alto Networks notes the firewall can misclassify the traffic, leading to unexpected policy matches and even allowed traffic.',
    ],
  },
  {
    section: 'hello-retry-request',
    id: 'no-suitable-key-share',
    question:
      "What causes 'no suitable key share' handshake failures in OpenSSL logs after tightening TLS 1.3 group settings?",
    answer: [
      'OpenSSL 3.5 logs SSL_R_NO_SUITABLE_KEY_SHARE and aborts with a fatal alert when it finds no shared group to use or request via HelloRetryRequest.',
      "Under RFC 9846, a server must abort with a handshake_failure or insufficient_security alert whenever the client's supported_groups list has no overlap with the server's groups.",
      "In OpenSSL's Groups setting, a client sends an initial key_share only for its first listed group, and if a restrictive server list has no overlap with any of the client's supported groups, the handshake fails with no matching group.",
      "In nginx, setting ssl_ecdh_curve to auto uses OpenSSL's built-in group list on OpenSSL 1.0.2 or higher instead of a restricted manual list.",
    ],
  },
  {
    section: 'key-exchange',
    id: 'hybrid-key-exchange',
    question: 'What does TLS 1.3 with X25519MLKEM768 mean in Chrome DevTools?',
    answer: [
      'X25519MLKEM768 is a TLS 1.3 hybrid key agreement mechanism defined in RFC 10024 that pairs Ephemeral Elliptic Curve Diffie-Hellman (ECDHE) with post-quantum ML-KEM.',
      'Hybrid key exchange runs both algorithms at the same time and combines their outputs, with the goal of preserving security even if one of the component algorithms is defeated.',
      'In Chrome DevTools, selecting an entry in the Security section opens an origin details page that displays this connection and certificate information.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'tls12-no-mlkem',
    question: "Why can't ML-KEM be added to TLS 1.2 instead of migrating services to TLS 1.3?",
    answer: [
      'Organizations cannot use ML-KEM in TLS 1.2 because RFC 9851 states that post-quantum cryptography for TLS 1.2 will never be specified.',
      'RFC 9851 places TLS 1.2 in a feature freeze, approving only urgent security fixes, new TLS Exporter Labels, and new Application-Layer Protocol Negotiation (ALPN) identifiers.',
      'RFC 9852 notes that the TLS Working Group focuses on TLS 1.3 or later, and Amazon CloudFront and Cloudflare restrict post-quantum key exchanges to TLS 1.3.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'kem-vs-dh',
    question:
      'How does ML-KEM key encapsulation work in TLS 1.3 compared to Diffie-Hellman key exchange?',
    answer: [
      'In a Key Encapsulation Mechanism (KEM) like ML-KEM, one side sends a public encapsulation key and the other side encapsulates a shared secret into a ciphertext.',
      'The first side then runs decapsulation using its secret key and the received ciphertext to recover the same shared secret.',
      'When X25519MLKEM768 is negotiated in TLS 1.3, the client sends its ML-KEM-768 encapsulation key concatenated with its ephemeral X25519 share.',
      'The server replies with an ML-KEM ciphertext encapsulated to that client key, concatenated with its own ephemeral X25519 share; unlike Diffie-Hellman, where both sides symmetrically exchange ephemeral shares, ML-KEM is asymmetric, with the client sending an encapsulation key and the server returning a ciphertext.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'testing-pq-tls',
    question:
      'How can operators check whether a website negotiates post-quantum TLS and test for network compatibility issues?',
    answer: [
      "Operators can check negotiated groups using OpenSSL's s_client with -connect and -brief, Chrome DevTools' Security section, or AWS CloudTrail's tlsDetails.keyExchange field for Amazon S3.",
      'Cloudflare notes that adding ML-KEM typically splits the TLS ClientHello across two packets, which can expose compatibility issues in origin servers, routers, and load balancers.',
      "Because Chrome's rollout uncovered bugs in several TLS middlebox products—prompting a temporary enterprise opt-out policy while fixes rolled out—operators should test connections through their origin servers, routers, and load balancers using a post-quantum client such as OpenSSL s_client.",
    ],
  },
  {
    section: 'key-exchange',
    id: 'server-config-mlkem',
    question:
      "How do NGINX and Apache configure X25519MLKEM768 with OpenSSL 3.5, and why can 'unknown curve' reload errors happen?",
    answer: [
      'OpenSSL 3.5 includes and prefers hybrid post-quantum groups by default, so NGINX states that omitting ssl_ecdh_curve enables X25519MLKEM768 automatically.',
      'In nginx with OpenSSL 3.5 or higher, requesting X25519MLKEM768 via HelloRetryRequest requires placing it in a separate tuple in ssl_ecdh_curve enclosed in quotes (such as ssl_ecdh_curve "X25519MLKEM768 / X25519:prime256v1"), while Apache mod_ssl configures supported groups through SSLOpenSSLConfCmd Groups (or its synonym Curves) when using a compatible OpenSSL version.',
      'OpenSSL fails to parse a group list containing an unknown group name—and whether a group is recognized depends on the OpenSSL version, compilation options, and loaded providers—which causes reload errors if nginx is not built with OpenSSL 3.5.',
      'Running nginx -V prints the nginx version, compiler version, and configure parameters to inspect the build.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'nginx-hybrid-pqc-config',
    question:
      'How does nginx enable X25519MLKEM768 without breaking older TLS 1.2 and classical clients?',
    answer: [
      "In nginx, ssl_ecdh_curve accepts hybrid groups alongside classical elliptic curves in OpenSSL format, and setting it to auto uses OpenSSL's built-in list on OpenSSL 1.0.2 or higher.",
      'With OpenSSL 3.5 or higher, nginx supports quoted tuples such as "X25519MLKEM768 / X25519:prime256v1" so servers can prefer X25519MLKEM768 while keeping classical curves available.',
      'To keep ECDSA certificates working for TLS 1.2 clients under OpenSSL 1.0.2 or higher, ssl_ecdh_curve needs to include the curves used in those certificates.',
      'In nginx, the TLSv1.3 parameter of ssl_protocols works only with OpenSSL 1.1.1 or higher and has been enabled by default since nginx 1.23.4.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'ecosystem-support-mlkem',
    question:
      'Which server stacks, CDNs, and cloud load balancers natively support X25519MLKEM768, including to the origin?',
    answer: [
      'Go 1.24 natively enables X25519MLKEM768 by default when Config.CurvePreferences is nil, while open-source NGINX must be compiled with OpenSSL 3.5 or newer.',
      'Cloudflare reports that it supports both X25519MLKEM768 key agreement and ML-DSA signatures on TLS connections between its edge and origin servers.',
      "Microsoft documents that Azure Front Door's TLS key exchange policy applies only to the client-to-edge connection, using a separate TLS connection to HTTPS origins.",
      'Amazon Web Services states that its Application Load Balancer hybrid post-quantum policies support X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'kyber-to-mlkem-transition',
    question:
      'Why did browsers switch from X25519Kyber768Draft00 to X25519MLKEM768 instead of supporting both?',
    answer: [
      'Google explains that changes in the final ML-KEM standard made it incompatible with the earlier Kyber draft, moving the TLS codepoint from 0x6399 to 0x11EC.',
      'Google states that Chrome dropped the experimental Kyber group because continuing to support it risked locking the internet into non-standard algorithms.',
      'Post-quantum key shares are also too large for clients to send two post-quantum key share predictions at the same time.',
      'RFC 10024 obsoletes the experimental X25519Kyber768Draft00 and SecP256r1Kyber768Draft00 entries, and Go 1.24 removed X25519Kyber768Draft00 support.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'cdn-origin-tls-split',
    question:
      'Why can a browser show post-quantum TLS through a CDN while origin server logs show plain X25519?',
    answer: [
      'Cloudflare documents that a CDN maintains a separate TLS connection between its edge and the origin server, so the browser hop and origin hop negotiate independently.',
      'Cloudflare reports that it automatically tests which key exchange groups an origin supports and selects one preferred key share for the zone.',
      'Amazon Web Services notes that quantum-safe key exchanges work only with TLS 1.3 and are not supported on TLS 1.2 or earlier versions.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'mlkem-768-vs-1024',
    question: 'Why do browsers prefer ML-KEM-768 while CNSA 2.0 selects ML-KEM-1024?',
    answer: [
      'NIST recommends ML-KEM-768 as the default parameter set in FIPS 203 because it provides a large security margin at a reasonable performance cost.',
      'NIST allows other parameter sets such as ML-KEM-1024 when higher security is required or when ML-KEM-768 is impractical.',
      'RFC 10024 notes that X25519MLKEM768 uses widely deployed X25519 and often serves as the most practical single hybrid choice for TLS 1.3.',
      'The NSA selected the Commercial National Security Algorithm (CNSA) Suite for US national security information based on security, performance, data retention, advanced threat actors, and certification.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'tls13-quantum-safety-check',
    question:
      'Does seeing the HTTPS lock icon or TLS 1.3 in a browser mean a connection is quantum-safe?',
    answer: [
      'No; the browser lock icon indicates only an encrypted, tamper-resistant HTTPS channel between the browser and the site, and TLS 1.3 alone does not mean post-quantum key exchange was used.',
      "To inspect whether a connection uses post-quantum key exchange, click an entry in Chrome DevTools' Security section to open the origin's details page, which shows connection and certificate information.",
      'Cloudflare states that X25519MLKEM768 is the only recommended TLS 1.3 key exchange group for post-quantum encryption.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'openssl-group-tuples',
    question: 'How do OpenSSL 3.5 group tuples work when preferring a stronger post-quantum group?',
    answer: [
      'OpenSSL 3.5 group tuples let a TLS server send a HelloRetryRequest for a stronger group even when it also supports a group the client predicted.',
      'In OpenSSL 3.5 group list syntax, a slash (/) separates tuples of comparable security, while a star (*) marks predicted key shares for clients to send.',
      'Prefixing a group name with a question mark (?) tells OpenSSL to ignore it if an implementation is missing instead of failing to parse the list.',
      "Choosing a group outside the client's predicted key shares adds an extra round trip to the TLS 1.3 handshake.",
    ],
  },
  {
    section: 'key-exchange',
    id: 'openssl-version-support',
    question:
      'Which OpenSSL version introduced native X25519MLKEM768 support, and why do released Ubuntu versions not get it automatically?',
    answer: [
      'OpenSSL 3.5 introduced default TLS key shares offering X25519MLKEM768 and X25519.',
      "Ubuntu's Stable Release Updates (SRU) policy generally limits updates in released versions to fixing high-impact bugs rather than adding features.",
      "Ubuntu's SRU documentation states that new upstream package versions adding features without fixing critical bugs should be requested as backports instead.",
      "Ubuntu's regression-minimisation principle also states that behaviour a user reasonably relies upon today must not break tomorrow due to an update.",
    ],
  },
  {
    section: 'key-exchange',
    id: 'hybrid-regulatory-policy',
    question: 'Are hybrid key exchanges like X25519MLKEM768 allowed under FIPS 140-3?',
    answer: [
      "NIST's FIPS 140-3 Implementation Guidance D.S references RFC 10024 and includes the TLS 1.3 key derivation function as a valid key combiner for hybrid TLS 1.3.",
      "Under RFC 10024's FIPS notes, X25519MLKEM768 requires a certified ML-KEM implementation, whereas SecP256r1MLKEM768 and SecP384r1MLKEM1024 require a certified ECDHE implementation instead.",
    ],
  },
  {
    section: 'key-exchange',
    id: 'troubleshoot-x25519-fallback',
    question:
      'Why might a server still negotiate plain X25519 with Chrome after upgrading to OpenSSL 3.5?',
    answer: [
      "If a server enables server preference (via SSL_OP_CIPHER_SERVER_PREFERENCE in OpenSSL or ssl_prefer_server_ciphers in nginx) with classical groups prioritized—or if the client itself prefers X25519 under OpenSSL's default client-preference behavior—the handshake can still pick plain X25519.",
      'OpenSSL also notes that recognizing a TLS group depends on the OpenSSL version, how it was compiled, and which cryptographic providers are loaded.',
      'In nginx with OpenSSL 3.5 or higher, requesting a group via TLS 1.3 HelloRetryRequest depends on placing that group in a separate tuple.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'hybrid-group-comparison',
    question:
      'What is the practical difference between X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024 in TLS 1.3?',
    answer: [
      'RFC 10024 notes that X25519MLKEM768 is widely deployed and often serves as the most practical choice for a single hybrid combiner in TLS 1.3, using a 1,216-byte client share made of ML-KEM-768 and X25519.',
      'SecP256r1MLKEM768 pairs ML-KEM-768 with NIST P-256 for environments where both shared secrets must come from FIPS-approved mechanisms.',
      'SecP384r1MLKEM1024 pairs ML-KEM-1024 with NIST P-384 for high-security environments requiring FIPS-approved mechanisms with a higher security margin.',
      'That higher margin comes with larger messages, such as a 1,665-byte server share containing a 1,568-byte ML-KEM-1024 ciphertext and a 97-byte P-384 share.',
    ],
  },
  {
    section: 'key-schedule',
    id: 'tls13-0rtt-replay',
    question: 'How does TLS 1.3 0-RTT early data work, and why is it vulnerable to replay attacks?',
    answer: [
      'When a client and server already share a Pre-Shared Key (PSK), TLS 1.3 lets the client send early data in its very first message flight.',
      "Ordinary 1-RTT data gets replay protection from the server's Random value, whereas 0-RTT early data does not depend on ServerHello and has weaker guarantees.",
      'RFC 9846 warns that replayable 0-RTT data threatens applications unless they are specifically engineered to handle replays, which minimally means idempotent requests that are safe to repeat.',
      'Servers can prevent duplicate-flight replays by sharing state so that each 0-RTT data flight is accepted at most once.',
    ],
  },
  {
    section: 'key-schedule',
    id: 'psk-resumption-fs',
    question:
      'How does TLS 1.3 session resumption with PSKs work, and when does it preserve forward secrecy?',
    answer: [
      'In TLS 1.3, Pre-Shared Keys (PSKs) preserve forward secrecy when paired with a fresh asymmetric key exchange, and lose forward secrecy for application data when used alone.',
      'In psk_ke mode, key establishment relies solely on the pre-shared key, and RFC 9846 states that the server must not supply a key_share value.',
      'In psk_dhe_ke mode, TLS 1.3 combines the pre-shared key with asymmetric key establishment, and both client and server must supply key_share values.',
    ],
  },
  {
    section: 'pqc-tls',
    id: 'mlkem-vs-mldsa',
    question:
      'What is the difference between post-quantum key exchange like ML-KEM and post-quantum signatures like ML-DSA?',
    answer: [
      'ML-KEM is a key-encapsulation mechanism standardized in FIPS 203 that lets two parties establish a shared secret key over a public channel to protect confidentiality.',
      'ML-DSA is a digital signature standard in FIPS 204 used to generate and verify signatures, believed to remain secure against a large-scale quantum computer.',
      'Confidentiality faces the harvest-now-decrypt-later threat, where an attacker records encrypted data today hoping to decrypt it once a cryptographically relevant quantum computer exists.',
    ],
  },
  {
    section: 'pqc-tls',
    id: 'harvest-now-decrypt-later',
    question:
      "Why doesn't TLS 1.3 forward secrecy protect recorded sessions from a future quantum computer?",
    answer: [
      'Forward secrecy protects past sessions against a stolen long-term key, not against a future quantum computer breaking the recorded ephemeral key exchange itself.',
      "Shor's algorithm efficiently solves the integer factorization and discrete logarithm problems that classical public-key cryptography relies on.",
      'As the IETF notes, if a quantum computer breaks that underlying math, an adversary who passively recorded handshakes and encrypted traffic can break confidentiality retroactively.',
    ],
  },
  {
    section: 'pqc-tls',
    id: 'pq-migration-priorities',
    question:
      'With limited budget, should teams prioritize moving off TLS 1.2, enabling ML-KEM, or seeking post-quantum certificates?',
    answer: [
      'The UK National Cyber Security Centre (NCSC) advises moving to TLS 1.3 first because only TLS 1.3 supports post-quantum cryptography and older versions will not be upgraded.',
      'The NCSC advises configuring TLS 1.3 for post-quantum cryptography now using standardized configurations and well-studied libraries, while tracking technology suppliers to know when their products will support PQC.',
      'Mozilla notes that no publicly trusted post-quantum certificate authorities exist yet and views Merkle Tree Certificates as the right path for web authentication.',
    ],
  },
  {
    section: 'pqc-tls',
    id: 'hndl-business-need',
    question:
      'Is post-quantum TLS genuinely needed for normal businesses, or is it mostly vendor hype?',
    answer: [
      'CISA, NSA, and NIST advise early planning because attackers could harvest encrypted data today that requires a long secrecy lifetime and decrypt it later.',
      'The UK NCSC notes that small and medium-sized businesses relying on standard browsers, operating systems, and mobile devices will largely receive post-quantum migration automatically through vendor updates.',
      'Google already rolled out hybrid post-quantum key exchange by default to all Chrome desktop clients via normal browser updates.',
    ],
  },
  {
    section: 'what-is-tls-13',
    id: 'tls-vs-https',
    question: 'Is TLS 1.3 the same thing as HTTPS, or is TLS the security layer underneath it?',
    answer: [
      'TLS is the underlying security layer, while HTTPS is HTTP running over a TLS connection.',
      'RFC 9846 explains that TLS provides a secure channel between two communicating peers over any reliable, in-order data stream.',
      'Because TLS is independent of the application protocol, higher-level protocols such as HTTP can layer on top of it transparently.',
    ],
  },
  {
    section: 'what-is-tls-13',
    id: 'legacy-client-tls13-compat',
    question:
      'Why do older mobile apps and embedded devices fail to connect when TLS 1.2 is disabled?',
    answer: [
      'Under RFC 9846, when a client omits the supported_versions extension and offers only an older protocol version, a server that only supports newer versions such as TLS 1.3 must abort with a protocol_version alert.',
      'Google enabled TLS 1.3 by default starting in Android 10, so older Android devices may not offer it.',
      'Apple enabled TLS 1.3 by default in iOS 12.2 for Network.framework and NSURLSession, whereas apps using legacy SecureTransport APIs cannot use TLS 1.3.',
      'NIST SP 800-52 Rev. 2 advises servers supporting TLS 1.3 to keep TLS 1.2 enabled unless operators confirm it is unnecessary for interoperability.',
    ],
  },
  {
    section: 'what-is-tls-13',
    id: 'tls13-forward-secrecy',
    question:
      'Why does TLS 1.3 remove static RSA key transport and require ephemeral key exchange?',
    answer: [
      'TLS 1.3 removed static RSA and static Diffie-Hellman cipher suites so that every public-key key exchange provides forward secrecy.',
      'NIST defines perfect forward secrecy as ensuring that compromising a long-term private key later does not compromise earlier session keys.',
      'NIST notes that RSA key transport using PKCS #1 v1.5 padding is vulnerable to Bleichenbacher oracle attacks, and RFC 9846 explains that because TLS 1.3 omits RSA key transport, it is not directly susceptible to such attacks.',
    ],
  },
  {
    section: 'what-is-tls-13',
    id: 'zero-rtt-replay',
    question:
      'What anti-replay safeguards are needed before enabling TLS 1.3 0-RTT early data on a public API?',
    answer: [
      'RFC 8470 recommends letting HTTP origin servers configure per resource whether early data is appropriate, because even safe HTTP methods can produce side effects.',
      'When a server will not risk processing a potentially replayed request, it can return an HTTP 425 (Too Early) status code so the client retries.',
      'Under RFC 9846, the simplest anti-replay defense uses single-use session tickets by tracking valid tickets and deleting each one upon use.',
      'Alternatively, servers can record ClientHellos within a time window to reject duplicates and use obfuscated_ticket_age to block ticket reuse outside that window.',
    ],
  },
  {
    section: 'what-is-tls-13',
    id: 'tls12-compliance-policy',
    question:
      'Do PCI DSS or NIST standards require disabling TLS 1.2 completely when TLS 1.3 is enabled?',
    answer: [
      'Neither PCI DSS nor NIST SP 800-52 Rev. 2 requires disabling TLS 1.2 when TLS 1.3 is enabled.',
      'NIST SP 800-52 Rev. 2 requires U.S. government systems to support FIPS-configured TLS 1.2 alongside TLS 1.3, disabling TLS 1.2 only when interoperability allows.',
      'PCI DSS does not mandate a single TLS version, instead excluding early TLS versions with known exploits, at a minimum TLS 1.0 and 1.1.',
      'Under PCI DSS, every TLS implementation must apply strong cryptography with an appropriate cipher suite for key exchange, encryption, and message authentication.',
    ],
  },
  {
    section: 'what-is-tls-13',
    id: 'tls13-passive-monitoring',
    question:
      'Why do passive network monitoring and IDS tools lose visibility after upgrading internal traffic to TLS 1.3?',
    answer: [
      'NIST SP 1800-37 explains that passive TLS 1.2 decryption worked only with static RSA key exchange cipher suites, which TLS 1.3 removed to provide forward secrecy.',
      "NIST notes that TLS 1.3's approach to forward secrecy interferes with the passive decryption techniques enterprises relied on for TLS 1.2 visibility.",
      'As an alternative, NIST SP 1800-37 describes using an active break-and-inspect middlebox that decrypts, inspects, and re-encrypts traffic before forwarding it.',
    ],
  },
  {
    section: 'certificates',
    id: 'pq-cert-rollout-delay',
    question:
      'Why are browsers rolling out ML-KEM key exchange years before post-quantum certificates?',
    answer: [
      'Browsers deploy ML-KEM, a quantum-resistant key exchange, first because attackers can record encrypted traffic today and decrypt it later.',
      'Website certificate signatures prove server identity during a live connection, so recorded traffic cannot be forged retroactively.',
      'Replacing certificates also takes years because creating, certifying, and embedding new root certificate authorities across the decentralized web requires broad coordination.',
      'Google says Chrome has no immediate plan to add traditional post-quantum certificates to its root store because of scalability and efficiency concerns.',
    ],
  },
  {
    section: 'certificates',
    id: 'pqc-cert-bandwidth',
    question:
      'How much extra bandwidth do post-quantum certificates add to a TLS handshake on slow mobile networks?',
    answer: [
      'Cloudflare reports that replacing classical signatures with the post-quantum signature scheme Dilithium2 adds around 17 kilobytes to a TLS handshake.',
      'Internet data travels in packets of about 1.4 kilobytes, and TCP, the transport protocol, typically starts with a ten-packet congestion window, around 14 kilobytes.',
      'Cloudflare explains that filling this window adds a full extra round trip, while limited bandwidth and retransmissions slow each packet on slow or spotty connections.',
      'Cloudflare expects that extra data to slow handshakes by around 60 to 80 percent under a normal ten-packet window, with worse delays for the slowest users.',
    ],
  },
  {
    section: 'pqc-tls',
    id: 'key-exchange-vs-certs',
    question: "Does using X25519MLKEM768 mean a server's TLS certificate is already quantum-safe?",
    answer: [
      'No, X25519MLKEM768 protects only the TLS 1.3 key agreement, the step that establishes a shared session secret, not the server certificate.',
      'Cloudflare explains that TLS relies on separate signature algorithms, such as RSA or ECDSA, to generate the digital signatures inside certificates.',
      'Hybrid key agreement protects recorded traffic from future quantum decryption, while quantum-resistant authentication requires a separate migration to post-quantum certificate signatures.',
      'Cloudflare is adopting ML-DSA, a post-quantum digital signature algorithm, for authentication and certificates, while Google is developing Merkle Tree Certificates for HTTPS.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'client-library-support',
    question:
      'Which mobile OSes and Go, Java, and Rust TLS libraries support X25519MLKEM768 by default?',
    answer: [
      'Apple states that devices on iOS 26, iPadOS 26, macOS Tahoe 26, and visionOS 26 include X25519MLKEM768 in their TLS ClientHello supported_groups extension.',
      'Go 1.24 enables X25519MLKEM768 by default in crypto/tls when Config.CurvePreferences is nil, and setting GODEBUG tlsmlkem=0 reverts that default.',
      "OpenJDK's JEP 527 places X25519MLKEM768 first in the JDK TLS 1.3 default named groups list so it is the most preferred scheme.",
      'In rustls 0.23.48, the aws-lc-rs cryptographic provider prefers X25519MLKEM768 key exchange by default regardless of crate features.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'proxy-pqc-support',
    question:
      'Do HAProxy and Envoy support post-quantum TLS key exchange on both frontend and backend connections?',
    answer: [
      'Envoy Proxy documents that X25519MLKEM768 is included in the default curves for both downstream and upstream TLS connections, including FIPS builds, with standard fallback for older peers.',
      'When ecdh_curves is not set in non-FIPS builds, Envoy defaults to X25519MLKEM768, X25519, P-256, and P-384.',
      'HAProxy Technologies states that HAProxy Enterprise 3.2+ and HAProxy Community 3.3+ natively support hybrid post-quantum cryptography through their bundled AWS-LC library.',
      'HAProxy uses a separate TLS connection to backend applications, so that backend leg stays on classical cryptography if the backend servers do not support post-quantum groups.',
    ],
  },
  {
    section: 'key-exchange',
    id: 'verify-mlkem-cli',
    question: 'How can you verify with openssl s_client that a server negotiates ML-KEM?',
    answer: [
      'OpenSSL 3.5 documents connecting to an HTTPS server with openssl s_client -connect servername:443 and selecting key exchange groups with the -groups option.',
      'OpenSSL states that starting in version 3.5, X25519MLKEM768, a hybrid quantum-resistant key exchange group, is already first in the default supported groups list.',
      'In OpenSSL 3.5, openssl s_client prints a "Negotiated TLS1.3 group:" line showing the group selected for the TLS 1.3 handshake.',
      'The negotiated group shows which key agreement the connection used, so an ML-KEM group on that line, such as X25519MLKEM768, confirms that the server negotiated ML-KEM.',
    ],
  },
  {
    section: 'pqc-tls',
    id: 'mlkem-performance-impact',
    question:
      'Does enabling ML-KEM or X25519MLKEM768 slow down websites or spike server CPU usage?',
    answer: [
      'Cloudflare reports that Kyber, the algorithm standardized as ML-KEM, is very light on the CPU and runs faster than the standard X25519 key exchange.',
      'Google reports that splitting the opening ClientHello handshake message across two network packets adds a 4% median latency increase to desktop Chrome TLS handshakes.',
      'Cloudflare reports that when a client guesses a key exchange the server does not support, a HelloRetryRequest message follows and the connection costs two round trips instead of one.',
    ],
  },
  {
    section: 'pqc-tls',
    id: 'pqc-compliance-deadlines',
    question:
      'What are the NIST and NSA CNSA 2.0 deadlines for migrating TLS servers and browsers to post-quantum cryptography?',
    answer: [
      'NIST will deprecate quantum-vulnerable public-key cryptography after 2030, meaning it is being phased out, and disallow its use under NIST standards and guidelines after 2035.',
      'NSA Commercial National Security Algorithm Suite 2.0 schedules web browsers, servers, and cloud services to support and prefer it by 2025 and use it exclusively by 2033.',
      'Traditional networking equipment, such as routers and virtual private networks, follows a faster NSA schedule: support and prefer it by 2026 and use it exclusively by 2030.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
]
