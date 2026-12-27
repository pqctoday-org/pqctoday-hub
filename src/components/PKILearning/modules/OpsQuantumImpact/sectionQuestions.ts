// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'how-to-act',
    id: 'cryptographic-bill-materials-fields-matter-operations',
    question: 'What is a cryptographic bill of materials, and which fields matter for operations?',
    answer: [
      'A Cryptography Bill of Materials (CBOM) is a structured inventory of cryptographic assets, including algorithms, keys, protocols, and certificates, along with their dependencies.',
      'OWASP CycloneDX tracks algorithm parameters, protocol versions, cipher suites, expiration dates, and lifecycle states so teams can spot weak or expiring items.',
      'NIST notes that operational inventories also capture key length, signing algorithm, storage location, owner contacts, and key store type such as files or hardware security modules.',
      'Tracking asset dependencies also supports cryptographic agility, which OWASP defines as the ability to switch quickly between cryptographic primitives when algorithms become vulnerable.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'network-discovery-tools-spot-outdated-rsa-ecc',
    question:
      'How do network discovery tools spot outdated RSA or ECC keys without disrupting live traffic?',
    answer: [
      'Passive network discovery tools inspect copied traffic from network taps, which split signals, or switch mirroring ports, observing connections without disrupting live services.',
      'NIST describes mirroring packets from on-premises switches or cloud networks to a capture appliance for real-time analysis or offline review of saved captures.',
      'By reading Transport Layer Security (TLS) and Secure Shell (SSH) handshakes, passive monitors identify security protocols, RSA and elliptic curve algorithms, and key lengths.',
      'Zeek notes that TLS 1.3 encrypts server certificates during negotiation, meaning passive network monitors cannot inspect certificate keys in TLS 1.3 sessions without decryption.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'passive-network-traffic-analysis-compare-host-based',
    question:
      'How does passive network traffic analysis compare to host-based scanning for finding weak certificates before an audit?',
    answer: [
      'Passive network traffic analysis spots active certificates and unmanaged cloud services from live network flows without host access, whereas host-based scanning inspects local files directly.',
      'NIST notes network discovery finds deployed certificates, including self-signed or unapproved ones, but cannot reveal server storage locations or keystore types like hardware security modules.',
      'Zeek notes passive monitors miss unmonitored network paths and encrypted Transport Layer Security (TLS) 1.3 certificates, while NIST shows host scanners find stored certificates and keystores.',
      'However, NIST notes host-based discovery requires deploying scanners or authenticated connections on endpoints, and CISA warns discovery tools can still miss cryptography embedded inside vendor products.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'active-tls-scanning-passive-monitoring-zeek-suricata',
    question:
      'Is active TLS scanning or passive monitoring with Zeek and Suricata better for finding shadow cryptography and weak keys?',
    answer: [
      'Neither method alone finds every cryptographic asset, so NIST combines active scanning and passive network monitoring to build a full inventory.',
      'Passive monitoring with Zeek and Suricata reads mirrored switch traffic without probing endpoints and logs handshake details and TLS 1.2 certificates.',
      'However, Zeek documents that TLS 1.3 encrypts server certificates so no certificate log appears, and Encrypted Client Hello hides server names.',
      "Active scanning probes servers directly, and NIST notes that active scanning measures a server's supported application protocols more accurately than passive monitoring.",
    ],
  },
  {
    section: 'how-to-act',
    id: 'corporate-firewalls-inspect-encrypted-web-traffic-after',
    question:
      'How do corporate firewalls inspect encrypted web traffic after switching to post-quantum encryption?',
    answer: [
      'Inspecting firewalls act as proxies that terminate one encrypted TLS session and open a separate encrypted session on the other side.',
      'Palo Alto Networks and Fortinet document supporting post-quantum key exchange, such as hybrid ML-KEM, on client-side and server-side inspection legs.',
      'Cisco explains that larger ML-KEM handshake messages exceed the typical maximum transmission unit, so firewalls must reassemble fragmented packets before applying policies.',
      'Cisco adds that higher computational demands from post-quantum algorithms can affect firewall throughput and latency, potentially requiring optimizations or hardware upgrades.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'existing-hardware-security-modules-load-balancers-get',
    question:
      'Will existing hardware security modules and load balancers get post-quantum support via firmware updates or need replacement?',
    answer: [
      'Some modern hardware security modules and load balancers add post-quantum algorithms through software or firmware updates, while some older hardware must be replaced.',
      'NIST explains that hardware modules must be upgraded or redesigned because post-quantum algorithms have larger key sizes and different computational requirements.',
      'NIST also ended active FIPS 140-2 cryptographic validation status after September 21, 2026, leaving only FIPS 140-3 validations on the active list.',
      'F5 states that BIG-IP v17.5.0 added hybrid ML-KEM in software, but BIG-IP v21.1 drops legacy iSeries and VIPRION hardware for rSeries, VELOS, or Virtual Edition.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'breaks-legacy-iot-devices-printers-industrial-controllers',
    question:
      'What breaks when legacy IoT devices, printers, or industrial controllers receive an unparseable post-quantum certificate chain?',
    answer: [
      'When a legacy device receives a post-quantum certificate chain it cannot parse or verify, the TLS handshake fails and the connection closes immediately.',
      'Under RFC 9846, a client rejects an unsupported certificate type with an unsupported_certificate alert, an unverifiable signature with bad_certificate, and a malformed message length with decode_error.',
      'RFC 5246 adds that once either side sends or receives a fatal alert in TLS 1.2, both parties close the connection immediately and forget session secrets.',
      'wolfSSL documents that its embedded certificate buffer assumes two kilobytes per certificate, so larger post-quantum chains can exceed built-in payload limits on constrained devices.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'happens-everyday-users-certificate-authority-rolls-out',
    question:
      'What happens to everyday users if a certificate authority rolls out post-quantum signatures before older devices update?',
    answer: [
      'If a website served only the new certificates, older phones, browsers, and routers without the new root or signature support would reject the chain and fail to connect.',
      'Cloudflare reports that a new root certificate takes years to reach operating systems and devices, and never reaches older clients that stopped receiving updates.',
      'Under RFC 9846, clients advertise supported certificate signature algorithms so servers can pick a compatible chain, and clients reject untrusted roots with an unknown_ca alert.',
      'Cloudflare plans to carry both classic certificates and compact Merkle Tree Certificates during the transition, while Google continues supporting existing non-quantum-resistant roots in Chrome.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'quantum-threat-affect-long-lived-iot-devices',
    question:
      'How does the quantum threat affect long-lived IoT devices, OT controllers, and network switches kept for fifteen years?',
    answer: [
      'Network switches, industrial controllers, and internet of things devices kept in service for fifteen years will stay in production past government 2035 post-quantum migration deadlines.',
      'NIST IR 8547 warns that signature verification code sometimes cannot be updated after manufacture, so long-lived devices should be designed for quantum-resistant signatures before deployment.',
      'An IETF draft notes that constrained devices face strict memory, storage, and processing limits that buyers should size for post-quantum algorithms across the device lifetime.',
      'The UK National Cyber Security Centre advises planning procurement and hardware replacement early, because delayed migration leaves organizations running legacy estates with growing security risks.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'post-quantum-cryptography-actually-change-internet-servers',
    question:
      'What does post-quantum cryptography actually change for internet servers and routers?',
    answer: [
      'Post-quantum cryptography makes handshake messages larger, increases processor and memory demand, and requires software or hardware updates on servers and routers.',
      'Cloudflare explains that post-quantum Transport Layer Security (TLS) handshakes split across two network packets, which can break servers, load balancers, and routers expecting small buffers.',
      'Internet Engineering Task Force (IETF) RFC 9370 notes that some post-quantum Internet Key Exchange version 2 (IKEv2) payloads may exceed packet limits and use more memory.',
      'An IETF engineering draft adds that performance-sensitive systems will need processors with post-quantum hardware acceleration, while the UK National Cyber Security Centre expects router and server refreshes.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'could-larger-post-quantum-certificates-handshakes-noticeably',
    question:
      'Could larger post-quantum certificates and handshakes noticeably slow down mobile networks or high-traffic websites?',
    answer: [
      'Yes, larger post-quantum handshakes can noticeably slow mobile connections, while high-traffic web servers face modest bandwidth increases and algorithm-dependent processor costs.',
      'Cloudflare explains that Transmission Control Protocol (TCP) connections typically start with a 14-kilobyte congestion window, so larger post-quantum certificate chains force extra round trips on slow connections.',
      'Google reports that even a 1-kilobyte post-quantum key exchange caused noticeable handshake delays on Android because mobile networks often have lower bandwidth and higher latency.',
      'Cloudflare notes that ML-DSA is light on processors and would use 0.6 percent of its network capacity across 15 million connections per second, whereas SLH-DSA adds significant overhead.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'start-post-quantum-cryptography-work-now-quantum',
    question: 'Why start post-quantum cryptography work now if quantum computers are years away?',
    answer: [
      'Organizations start post-quantum cryptography work now because enterprise migrations take many years and attackers can store encrypted data today to decrypt later.',
      'NIST explains that harvest now, decrypt later means adversaries capture encrypted secrets today hoping a future quantum computer will break that encryption.',
      'NIST notes that integrating newly standardized algorithms into everyday products and information systems has historically taken ten to twenty years.',
      'The UK National Cyber Security Centre adds that this mass technology change takes years and already threatens long-lived high-value data.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'much-extra-latency-cpu-load-post-quantum',
    question:
      'How much extra latency and CPU load do post-quantum key exchange and signatures add?',
    answer: [
      'Post-quantum key exchange adds little processor load, while post-quantum signatures add much larger handshake payloads and are likely to cause an extra network round trip.',
      'Amazon Web Services reports that hybrid ML-KEM key exchange, which establishes shared keys, adds about 1,600 B and 80 to 150 microseconds per encrypted TLS handshake.',
      'Cloudflare reports that ML-DSA beats SLH-DSA in every performance metric, while the UK NCSC notes hash-based signatures are large and much slower.',
      'Cloudflare adds that using ML-DSA-44 for all signatures adds 17 kilobytes, which is likely to cost an extra round trip and could slow handshakes by over 60 percent.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'choose-ml-dsa-slh-dsa-stateful-lms',
    question:
      'When to choose ML-DSA, SLH-DSA, or stateful LMS and XMSS for root CAs and firmware signing?',
    answer: [
      'NIST designates lattice-based ML-DSA as the primary signature standard, while hash-based SLH-DSA, LMS, and XMSS may fit uses like firmware signing where speed is not a bottleneck.',
      'The UK National Cyber Security Centre notes that hash-based schemes produce larger signatures and run much slower than ML-DSA, making them unsuitable for general use.',
      'Cloudflare calls stateless SLH-DSA the most conservative choice, avoiding key state tracking while trading larger signatures and slower signing for similar verification speed.',
      'Stateful LMS and XMSS must track used one-time keys because reusing a key enables forgeries; suitable uses include firmware signing and certificate authority certificates.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'public-cas-issue-production-post-quantum-tls',
    question:
      'When will public CAs issue production post-quantum TLS certificates, and do ACME clients need changes?',
    answer: [
      "Let's Encrypt targets early 2027 for public Merkle Tree Certificates, a batch-signed post-quantum certificate format, while DigiCert expects general availability in mid-2027.",
      'DigiCert says its date depends on the root store programs, and Chrome will not add traditional X.509 certificates containing post-quantum cryptography to its root store.',
      "Chrome's policy expects Automated Certificate Management Environment (ACME) services to work with standard clients for basic flows, while requiring ACME Renewal Information for early renewal signals.",
      'However, full Merkle Tree Certificate support still needs ACME client updates, such as sending a new Accept header and fetching alternate landmark certificates.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'ssh-dnssec-handle-larger-post-quantum-keys',
    question:
      'How do SSH and DNSSEC handle larger post-quantum keys and signatures without breaking packet formats?',
    answer: [
      'Secure Shell (SSH) carries larger post-quantum keys inside its existing length-prefixed binary packets, whereas Domain Name System Security Extensions (DNSSEC) faces strict UDP packet size limits.',
      'SSH implementations must support packets up to 35,000 B long, so current ML-KEM hybrid key exchanges fit inside standard packet framing if vendor length checks allow them.',
      'DNSSEC responses over UDP risk IP fragmentation, where large packets split in transit, so RFC 9715 recommends capping UDP payloads at 1,400 B.',
      'Because post-quantum DNSSEC responses often exceed reliable UDP limits, a draft transition plan depends on TCP or other stream transports, and smaller signature algorithms can also help.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'hybrid-key-exchange-tls-1-3-mean',
    question:
      'What does hybrid key exchange in TLS 1.3 mean, and why do browsers send both keys at once?',
    answer: [
      'Hybrid key exchange in TLS 1.3 runs a classical key exchange alongside a post-quantum key encapsulation mechanism (KEM) and combines their outputs into one shared secret.',
      'For example, X25519MLKEM768 pairs classical X25519 with post-quantum ML-KEM-768 so session confidentiality holds as long as at least one component algorithm remains unbroken.',
      'Browsers send both hybrid and classical key shares in the opening ClientHello message to stay compatible with classical-only servers without adding extra network round trips.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'hybrid-ml-kem-key-share-fit-tls',
    question:
      'How does a hybrid ML-KEM key share fit in a TLS 1.3 ClientHello, and what if the server does not recognize it?',
    answer: [
      'A hybrid ML-KEM key share is placed inside the TLS 1.3 key_share extension of the ClientHello, the opening handshake message, by joining both component keys together.',
      'For X25519MLKEM768, that combined share is 1,216 B, which fits within TLS extension limits but can push the ClientHello past a single network packet.',
      'Clients list their offered groups in the supported_groups extension and can also include a separate classical key share in the same ClientHello.',
      'If a server does not recognize the hybrid group, it selects a mutually supported share directly or sends a HelloRetryRequest retry message.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'tls-inspecting-firewalls-passive-network-taps-still',
    question:
      'How can TLS-inspecting firewalls and passive network taps still monitor post-quantum TLS traffic?',
    answer: [
      'Active TLS-inspecting firewalls can monitor post-quantum traffic after upgrading for hybrid key exchange, while passive taps need endpoint session keys to decrypt ephemeral sessions.',
      'NIST explains that a break-and-inspect middlebox decrypts, inspects, and re-encrypts traffic, and Fortinet states that updated FortiGate inspection engines support hybrid key exchanges like X25519MLKEM768.',
      'NIST notes that forward secrecy, which protects past traffic with ephemeral keys, disrupts passive decryption unless enterprises collect per-session symmetric keys from endpoints.',
      'Even for unencrypted metadata like Server Name Indication (SNI), passive monitors and firewalls need parsers that handle ClientHello messages split across multiple packets.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'cant-organizations-wait-upgrade-post-quantum-encryption',
    question:
      "Why can't organizations wait and upgrade to post-quantum encryption with a quick software patch later?",
    answer: [
      'Upgrading to post-quantum cryptography cannot wait for a quick patch because recorded traffic is already at risk and full transitions take many years.',
      'NIST warns that under harvest now, decrypt later, attackers collect encrypted data today to decrypt once quantum computers mature, threatening long-lived sensitive information now.',
      'NIST reports that moving from new standards to full system integration can take 10 to 20 years across vendor products, cryptographic hardware, and certificate infrastructure.',
      'The UK National Cyber Security Centre likewise calls post-quantum migration a multi-year technology change and targets full migration across systems, services, and products by 2035.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'thales-luna-entrust-nshield-hsms-get-ml',
    question:
      'Do Thales Luna and Entrust nShield HSMs get ML-DSA and ML-KEM through firmware upgrades or require a hardware refresh?',
    answer: [
      'Thales and Entrust deliver ML-DSA post-quantum signatures and ML-KEM key encapsulation through firmware updates on current hardware security modules (HSMs), though not every model gets one.',
      'Thales documents that Luna Network HSM 7 units running firmware 7.0.1 through 7.8.9 can upgrade to firmware 7.9.0 for ML-KEM and ML-DSA support.',
      'Entrust ships firmware 13.8 with ML-KEM and ML-DSA for nShield 5s, 5c, Solo XC, and Connect XC models, while omitting updated v13.9 firmware for nShield Edge.',
      "Neither vendor's post-quantum firmware has federal cryptographic validation (FIPS 140) yet, as Thales lists 7.8.5 and Entrust lists 13.4.5 and 12.72.4 as latest certified versions.",
    ],
  },
  {
    section: 'how-to-act',
    id: 'minimum-versions-openssl-boringssl-go-java-net',
    question:
      'Which minimum versions of OpenSSL, BoringSSL, Go, Java, and .NET natively support NIST ML-KEM and ML-DSA without third-party providers?',
    answer: [
      'OpenSSL 3.5 adds native ML-KEM post-quantum key encapsulation and ML-DSA digital signatures and enables hybrid X25519MLKEM768 key exchange in Transport Layer Security (TLS) by default.',
      'Go adds ML-KEM and default X25519MLKEM768 TLS support in Go 1.24 and adds native ML-DSA signing and TLS support in Go 1.27.',
      'Java integrates ML-KEM and ML-DSA into JDK 24 without TLS support, while BoringSSL has no numbered releases and ships both algorithms on its main branch.',
      'Microsoft adds ML-KEM and experimental ML-DSA classes in .NET 10, requiring OpenSSL 3.5 or newer or Windows Cryptography API: Next Generation (CNG) post-quantum support.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'systems-organizations-migrate-post-quantum-cryptography-firs',
    question:
      'Which systems should organizations migrate to post-quantum cryptography first when upgrading in phases?',
    answer: [
      'NIST, CISA, and the UK NCSC recommend prioritizing high-impact systems and services that protect valuable data with long-term confidentiality needs.',
      'NIST IR 8547 prioritizes Transport Layer Security (TLS) and Internet Key Exchange (IKE) VPN key establishment early to counter harvest-now, decrypt-later interception of data in transit.',
      'NIST IR 8547 also notes that shared public key infrastructure (PKI) components, including certification authorities, need upgrading before dependent applications can migrate.',
      'UK NCSC advises identifying dependencies on long-lived hardware with infrequent replacement cycles early, and NIST advises prioritizing systems that cannot support post-quantum cryptography for replacement.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'organizations-need-dedicated-certificate-lifecycle-managemen',
    question:
      'Do organizations need a dedicated certificate lifecycle management platform for post-quantum cryptography, or can existing PKI tools handle it?',
    answer: [
      'Organizations do not automatically need a dedicated certificate lifecycle management platform because existing tools already add post-quantum support, though large fleets can require centralized automation.',
      'Microsoft states that Active Directory Certificate Services, its built-in Windows certificate tool, already supports ML-DSA post-quantum digital signatures on updated Windows Server 2025 systems.',
      'The cert-manager project, an automated Kubernetes certificate tool, also supports ML-DSA post-quantum private keys for certificate issuance.',
      "GSA's Post-Quantum Cryptography Buyer's Guide highlights management systems with automation, monitoring, and logging for large enterprise deployments, while CISA notes public key infrastructure management software is still transitioning.",
    ],
  },
  {
    section: 'how-to-act',
    id: 'organizations-design-post-quantum-root-intermediate-ca',
    question:
      'How can organizations design a post-quantum root and intermediate CA hierarchy while keeping ACME and SCEP automation running?',
    answer: [
      'The UK National Cyber Security Centre states that the simplest model is running a parallel post-quantum certificate hierarchy alongside the existing classical one for staged migration.',
      'For the new hierarchy, Microsoft recommends a two-tier design with an offline standalone root certificate authority and a domain-joined subordinate intermediate authority using ML-DSA post-quantum signatures.',
      'To keep ACME (Automated Certificate Management Environment) automation working, servers advertise named certificate profiles so existing clients keep the default profile while upgraded clients request another.',
      "For SCEP enrollment, which Microsoft's Network Device Enrollment Service provides, Microsoft says post-quantum support is planned, so classical enrollment continues during the transition.",
    ],
  },
  {
    section: 'how-to-act',
    id: 'specific-post-quantum-cryptography-requirements-organization',
    question:
      'What specific post-quantum cryptography requirements should organizations include in RFPs for new firewalls, switches, and HSMs?',
    answer: [
      'Requests for proposals for firewalls, switches, and hardware security modules (HSMs) should require NIST FIPS 203, 204, and 205 support or contractual upgrade commitments.',
      'CISA places firewalls, switches, and HSMs in its transitioning categories and states they should implement post-quantum cryptography for core features and secondary functions like software updates.',
      'For network gear, relevant standards include RFC 10024 for hybrid TLS 1.3 web encryption and RFC 9370 for multiple key exchanges in IKEv2 VPN tunnels.',
      "For HSMs, PKCS#11 version 3.2 adds post-quantum key and signature interfaces, while GSA's Buyer's Guide emphasizes cryptographic agility, meaning easy algorithm updates, and NIST validation.",
    ],
  },
  {
    section: 'how-to-act',
    id: 'where-organization-start-post-quantum-cryptography-rollout',
    question:
      'Where should an organization start a post-quantum cryptography rollout across servers, load balancers, and legacy appliances?',
    answer: [
      'The UK National Cyber Security Centre advises starting with estate-wide discovery of services, data lifetimes, servers, network hardware, and dependencies before building an initial plan.',
      'The agency advises prioritizing systems that handle sensitive data or critical communications and migrating them through iterative deployment and testing cycles.',
      'For legacy appliances that cannot support post-quantum algorithms, the agency lists re-platforming, retiring, or running them until end-of-life.',
      'F5 states that teams can protect legacy applications without code changes by enforcing post-quantum cryptography at the network layer where encrypted connections terminate.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'staging-test-plan-check-catch-broken-firewalls',
    question:
      'What should a staging test plan check to catch broken firewalls, load balancers, and third-party APIs before enabling post-quantum TLS?',
    answer: [
      'The UK National Cyber Security Centre advises testing both library integration and interoperability with external service dependencies, alongside setting outage limits and a rollback plan.',
      'Cloudflare notes that adding ML-KEM, a post-quantum key exchange, typically splits the opening TLS ClientHello message across two network packets, which can break middleboxes and load balancers.',
      'HAProxy Technologies notes that larger ClientHello and ServerHello handshakes merit testing in networks with strict Maximum Transmission Unit packet-size limits before broad rollout.',
      'Cloudflare documents testing endpoints directly with OpenSSL s_client 3.5.0 or BoringSSL bssl and staging new key shares from one percent of traffic while monitoring HelloRetryRequest retries.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'teams-detect-load-balancer-client-silently-downgrading',
    question:
      'How can teams detect a load balancer or client silently downgrading to classical ECDHE without logging errors?',
    answer: [
      'The UK National Cyber Security Centre warns that misconfigured cryptography may not cause any loss of service, so teams should run additional tests of actual behavior.',
      'NGINX documents logging the negotiated key exchange group with $ssl_curve on OpenSSL 3.0 or higher to spot classical ECDHE, or Elliptic Curve Diffie-Hellman Ephemeral, fallback.',
      'HAProxy Technologies documents the ssl_fc_curve and ssl_bc_curve fetches to record negotiated key agreement groups on incoming and outgoing TLS connections.',
      'For passive network checks, the Zeek network monitor records the negotiated TLS curve in ssl.log and, with ssl-log-ext.zeek loaded, logs client and server key share groups.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'nginx-haproxy-envoy-f5-big-ip-support',
    question:
      'Do NGINX, HAProxy, Envoy, and F5 BIG-IP support terminating hybrid X25519MLKEM768 TLS connections in stable releases?',
    answer: [
      'Yes, NGINX, HAProxy, Envoy, and F5 BIG-IP all support terminating hybrid X25519MLKEM768 connections, a TLS 1.3 key exchange combining classical X25519 with post-quantum ML-KEM-768, in stable releases.',
      'NGINX documents configuring X25519MLKEM768 with ssl_ecdh_curve on OpenSSL 3.5 or higher, while HAProxy Technologies states HAProxy Community 3.3 and Enterprise 3.2 support it natively using AWS-LC.',
      'Envoy Proxy documents that Envoy 1.40.0 enables X25519MLKEM768 by default using BoringSSL for both downstream and upstream TLS connections, including FIPS builds.',
      'F5 states that BIG-IP version 17.5.1 supports X25519MLKEM768 hybrid key exchange in TLS 1.3 on both the client side and server side.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'versions-openssl-nginx-windows-server-support-finalized',
    question:
      'Which versions of OpenSSL, Nginx, and Windows Server support finalized ML-KEM and ML-DSA?',
    answer: [
      'OpenSSL reports that OpenSSL 3.5 added native support for ML-KEM, a key encapsulation mechanism for sharing keys, and ML-DSA, a digital signature algorithm.',
      'Nginx documents that its HTTPS module requires the OpenSSL library and supports post-quantum key exchange groups such as X25519MLKEM768 when using OpenSSL 3.5 or higher.',
      'Microsoft states that Windows Server 2025 includes post-quantum ML-KEM key exchange groups for TLS 1.3, though they are disabled by default and must be enabled.',
      'Microsoft documents that Windows Server 2025 also supports ML-DSA in Active Directory Certificate Services, which issues and manages enterprise digital certificates.',
    ],
  },
  {
    section: 'vpn-device-administration',
    id: 'harvest-now-decrypt-later-matter-internal-traffic',
    question:
      'Does harvest-now, decrypt-later matter for internal traffic and VPNs with short-lived data?',
    answer: [
      'Data sensitive for only a few years faces lower risk from recorded traffic being decrypted later, because NIST says urgency depends on secrecy lifetime plus migration time.',
      'NIST notes that federal guidance prioritizes systems holding data expected to remain sensitive in 2030 alongside high-value assets and high-impact systems.',
      'The UK NCSC advises recording expected data lifetimes and adversary value across both internal and external systems, including VPN hardware, before choosing a migration strategy.',
      'The UK NCSC adds that organizations can tolerate quantum risk on lower-risk systems while focusing earlier upgrades on sensitive data and critical communications.',
    ],
  },
  {
    section: 'vpn-device-administration',
    id: 'post-quantum-ikev2-vpn-tunnels-fail-over',
    question: 'Why do post-quantum IKEv2 VPN tunnels fail over strict MTU links?',
    answer: [
      'Large post-quantum keys can make IKEv2 (VPN setup) packets exceed the path MTU (maximum packet size), causing IP fragments that firewalls and provider equipment often drop.',
      'Because RFC 7383 requires encryption keys before fragmenting, the opening IKE_SA_INIT exchange cannot use IKEv2 fragmentation, so oversized opening messages can fail over strict links.',
      'To avoid this, RFC 9370 moves large post-quantum key exchanges into encrypted IKE_INTERMEDIATE messages, allowing RFC 7383 IKEv2 fragmentation to split messages into smaller packets safely.',
      'Where middleboxes still block UDP (the standard VPN transport) or fragments, RFC 9329 defines TCP encapsulation as a fallback to carry VPN traffic over TCP.',
    ],
  },
  {
    section: 'vpn-device-administration',
    id: 'post-quantum-readiness-urgent-network-equipment-mostly',
    question: 'Is post-quantum readiness urgent for network equipment or mostly vendor hype?',
    answer: [
      'Early planning is genuine risk management rather than pure hype, because attackers can harvest encrypted traffic today and decrypt sensitive long-lived data later.',
      'Cisco warns that routers deployed today will likely still run when quantum attacks arrive, making hardware lifecycle planning essential.',
      'The UK National Cyber Security Centre highlights infrequent hardware replacement cycles, yet notes that commodity platform upgrades will often arrive through providers and normal refreshes.',
      'Cisco advises checking whether a software upgrade is possible first, and reserving hardware replacement for unsupported or end-of-life devices aligned with scheduled network refresh windows.',
    ],
  },
  {
    section: 'vpn-device-administration',
    id: 'organizations-safely-pilot-post-quantum-tls-websites',
    question: 'How can organizations safely pilot post-quantum TLS on websites and VPNs?',
    answer: [
      'Operators can pilot post-quantum TLS (web encryption) safely by advertising hybrid key exchange alongside classical options, so older systems continue working without lockouts.',
      'Cloudflare notes that larger post-quantum keys split the TLS ClientHello (opening handshake) across two packets, so gradual rollouts help catch broken middleboxes early.',
      "Cloudflare provides traffic analytics and logs showing each connection's negotiated key exchange group, letting operators monitor post-quantum adoption and classical fallback.",
      'For VPN pilots, RFC 9370 falls back to classical IKEv2 key exchange unless both peers agree, allowing gradual testing before enforcing post-quantum requirements.',
    ],
  },
  {
    section: 'vpn-device-administration',
    id: 'site-site-vpns-adding-post-quantum-pre',
    question:
      'For site-to-site VPNs, is adding post-quantum pre-shared keys now better than waiting for ML-KEM in IKEv2?',
    answer: [
      'Adding post-quantum pre-shared keys now protects stored VPN traffic against future quantum decryption without waiting for new algorithms in IKEv2, the IPsec setup protocol.',
      'RFC 9370 describes RFC 8784 pre-shared keys as a short-term solution and defines multiple IKEv2 key exchanges for post-quantum algorithms as the long-term solution.',
      'Under RFC 8784, fixed pre-shared keys require out-of-band device setup and are treated as static secrets that change very infrequently.',
      'RFC 8784 warns that a quantum attacker who obtains a group pre-shared key can read all group traffic, and RFC 9370 notes pre-shared keys may not scale.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'difference-ml-kem-ml-dsa-slh-dsa',
    question:
      'What is the difference between ML-KEM, ML-DSA, and SLH-DSA when configuring servers and PKI?',
    answer: [
      'ML-KEM is a key-encapsulation mechanism that establishes shared encryption keys over public channels, while ML-DSA and SLH-DSA create digital signatures for identity authentication.',
      'NIST designates ML-KEM as its primary general encryption standard and ML-DSA as its primary lattice-based signature standard, and the UK NCSC recommends both for general-purpose use.',
      'SLH-DSA is a stateless hash-based signature standard built on different math that NIST intends as a backup in case ML-DSA ever proves vulnerable.',
      'The UK NCSC notes SLH-DSA is unsuitable for general-purpose use due to large signatures and slower speed, fitting tasks like firmware and software signing.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'post-quantum-key-exchange-like-ml-kem',
    question: 'How does a post-quantum key exchange like ML-KEM fit inside a TLS 1.3 handshake?',
    answer: [
      'In TLS 1.3, ML-KEM fits inside existing handshake extensions as a named group, including the hybrid X25519MLKEM768 group defined in RFC 10024.',
      'The client lists preferred groups in supported_groups inside ClientHello, the opening message, and sends a 1,216-byte X25519MLKEM768 share inside key_share, made of a 1,184-byte ML-KEM-768 encapsulation key and a 32-byte X25519 share.',
      'The server replies in ServerHello with a single matching key_share of 1,120 bytes, holding a 1,088-byte ML-KEM ciphertext encapsulated to that client key plus its 32-byte X25519 share.',
      "Cloudflare notes that a 1,216-byte post-quantum key share typically splits ClientHello across two network packets, which the operating system's TCP stack normally reassembles transparently.",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'automated-certificate-tools-like-acme-handle-larger',
    question:
      'How do automated certificate tools like ACME handle larger post-quantum keys and shorter lifetimes together?',
    answer: [
      'Automated Certificate Management Environment (ACME) ecosystems are adapting by automating shorter renewals via ACME Renewal Information (ARI) while redesigning post-quantum certificate formats and client support.',
      "Let's Encrypt notes that cutting default lifetimes from 90 to 45 days doubles daily renewals, which ARI handles automatically while renewals remain exempt from rate limits.",
      "Let's Encrypt is building ML-DSA Merkle Tree Certificates to keep handshakes smaller, which requires ACME protocol changes and client updates for profiles, ML-DSA, and landmark-relative certificates.",
      'cert-manager documents that ML-DSA chains of about 11 to 20 KB fit easily in Kubernetes Secrets, and that sending ML-DSA requests to ACME CAs is untested.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'backups-database-archives-rsa-wrapped-keys-already',
    question:
      'Are backups and database archives with RSA-wrapped keys already exposed to future decryption?',
    answer: [
      'Yes, backups using keys wrapped with RSA, a classical public-key algorithm, are exposed if attackers collect copies now for future quantum decryption.',
      'UK National Cyber Security Centre guidance notes that symmetric encryption like AES, which uses one shared secret key, remains resistant with suitable key sizes.',
      'Google Cloud documents that rotating a wrapping key does not re-encrypt stored data, so re-encrypting removes reliance on old key versions and lets teams destroy them.',
      'AWS states that its ReEncrypt operation changes the key management service key protecting ciphertext without exposing plaintext outside the service.',
    ],
  },
  {
    section: 'why-it-matters',
    id: '47-day-tls-certificate-lifetimes-intersect-post',
    question: 'How do 47-day TLS certificate lifetimes intersect with post-quantum PKI migration?',
    answer: [
      'Shorter Transport Layer Security (TLS) certificate lifetimes push organizations to automate certificate replacement, building operational readiness needed for post-quantum public key infrastructure (PKI) migration.',
      'The CA/Browser Forum schedule reduces maximum public TLS certificate validity from 398 days to 47 days between March 2026 and March 2029.',
      'The CA/Browser Forum expects these reductions to strengthen automated certificate lifecycle management tools that issue, replace, and rotate certificates.',
      "Let's Encrypt recommends enabling Automated Certificate Management Environment (ACME) Renewal Information, a signal telling clients when to renew, and avoiding manual renewals.",
    ],
  },
  {
    section: 'how-to-act',
    id: 'crypto-agility-look-like-ci-cd-pipeline',
    question:
      'What does crypto-agility look like in a CI/CD pipeline and automated certificate management?',
    answer: [
      'In continuous integration and continuous delivery (CI/CD) pipelines and certificate automation, crypto-agility means automating algorithm discovery, enforcement, issuance, and renewal instead of hardcoding cryptography.',
      "NIST advises automating cryptographic discovery, enforcement, and monitoring across assets, and NIST's practice guide demonstrates scanning codebases for vulnerable algorithms at the build stage.",
      'NIST also advises avoiding algorithm-specific assumptions in system design so buffers, memory, and storage can handle diverse cryptographic data sizes.',
      'cert-manager documents automated certificate renewal based on configured duration and renewal timing, with key settings that already support ML-DSA, a post-quantum signature algorithm.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'composite-dual-certificate-chains-work-without-breaking',
    question:
      'How do composite or dual-certificate chains work without breaking RSA or ECDSA clients?',
    answer: [
      'Dual-certificate chains keep legacy RSA and Elliptic Curve Digital Signature Algorithm (ECDSA) clients working by serving separate chains, whereas composite certificates break un-upgraded clients.',
      'NGINX documents configuring multiple certificates of different algorithm types on one server so separate certificate chains can serve clients with different capabilities.',
      'RFC 10073 defines composite certificates that combine Module-Lattice-Based Digital Signature Algorithm (ML-DSA), a post-quantum signature scheme, with a traditional algorithm as a single operation.',
      'RFC 10073 explicitly states that composite certificates provide no application backwards compatibility because only upgraded systems understand their object identifiers, the codes naming cryptographic algorithms.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'hybrid-certificate-use-two-algorithms-together',
    question: 'What is a hybrid certificate and why use two algorithms together?',
    answer: [
      'A hybrid certificate is a digital certificate holding public keys from at least one traditional algorithm and at least one post-quantum algorithm.',
      'IETF RFC 10073 explains that combining two algorithms provides dual-algorithm security, so an attacker would have to break both to compromise the protected data.',
      'IETF RFC 10073 notes that pairing a traditional algorithm with ML-DSA, a post-quantum signature algorithm, guards against flaws or bugs while meeting regional regulatory guidelines.',
      'Some hybrid designs also add backwards compatibility so legacy software and upgraded applications can work together during a phased rollout.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'post-quantum-tls-key-exchange-easier-deploy',
    question:
      'Why is post-quantum TLS key exchange easier to deploy than post-quantum certificates?',
    answer: [
      'Rolling out post-quantum key exchange in TLS, the main web encryption protocol, is easier because endpoints negotiate it during each handshake using existing mechanisms.',
      'Cloudflare explains that TLS 1.3 key agreement negotiation lets upgraded and older clients and servers coexist by falling back to classical algorithms when needed.',
      'Cloudflare notes that replacing classical certificates is harder because post-quantum signatures are roughly 40 times larger, creating heavy overhead for clients, certificate authorities, and logs.',
      'Cloudflare adds that upgrading web certificates requires coordinating across a distributed public key infrastructure (PKI) of browser vendors, root programs, certificate authorities, and monitors.',
    ],
  },
]
