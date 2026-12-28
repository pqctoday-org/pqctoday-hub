// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'ids-ips-migration',
    id: 'ids-ips-signatures-stop-matching-tls-1',
    question:
      'Why do IDS and IPS signatures stop matching TLS 1.3 flows after browsers enable post-quantum ClientHellos?',
    answer: [
      'Existing intrusion detection and prevention signatures stop matching post-quantum TLS 1.3 flows because oversized ClientHello messages split across packets and alter inspected handshake fields.',
      'RFC 10024 specifies that an X25519MLKEM768 client key share is 1216 bytes, combining 1184 bytes for ML-KEM with 32 bytes for X25519.',
      'Cloudflare explains that classical ClientHello messages fit inside one packet, so some middleboxes and inspection software tacitly assume a ClientHello never spans multiple packets.',
      'Cloudflare also notes that JA3 fingerprints hash the ordered list of ClientHello cipher suites, extensions, and parameters, meaning new hybrid extensions change existing fingerprint matches.',
    ],
  },
  {
    section: 'network-operations-pqc',
    id: 'aes-256-vpn-broken-by-quantum-computers',
    question: 'Is AES-256 on a VPN broken by quantum computers and in need of replacement?',
    answer: [
      "No, AES-256 is a symmetric cipher (shared-key encryption) that is not broken by Shor's algorithm and does not need replacement for quantum resistance.",
      "RFC 9958 explains that Shor's algorithm threatens public-key algorithms like RSA, Diffie-Hellman, and elliptic curve cryptography, whereas symmetric-key ciphers like AES remain secure.",
      "NIST notes that Grover's quantum search algorithm is hard to parallelize, leaving AES-192 and AES-256 safe for a very long time.",
      'In IPsec VPNs, RFC 9370 therefore adds post-quantum key exchanges alongside the existing Diffie-Hellman exchange rather than replacing AES-256 data encryption.',
    ],
  },
  {
    section: 'network-operations-pqc',
    id: 'air-gapped-strictly-segmented-network-completely-immune',
    question:
      'Is an air-gapped or strictly segmented network completely immune to post-quantum threats?',
    answer: [
      'No, air-gapped and strictly segmented networks are not completely immune to post-quantum threats, so segmentation is a compensating control rather than a permanent excuse to skip upgrades.',
      'The UK National Cyber Security Centre notes that traditionally air-gapped operational technology networks now increasingly connect to enterprise systems, third-party vendors, and cloud services.',
      'CISA warns that quantum computers threaten public-key signatures used to validate software updates, firmware, and Secure Boot protections even inside isolated operational technology environments.',
      'NIST SP 800-82 Revision 3 adds that removable media and physical access remain attack paths into isolated networks, while CISA recommends pairing segmentation with planned upgrade lifecycles.',
    ],
  },
  {
    section: 'network-operations-pqc',
    id: 'ml-kem-ipsec-vpn-tunnels-fail-over',
    question:
      'Why do ML-KEM IPsec VPN tunnels fail over cellular and PPPoE links while working over fiber?',
    answer: [
      'ML-KEM IPsec tunnels fail over PPPoE and cellular links because lower path packet limits trigger IP fragmentation, and carrier gateways or NAT devices often drop fragmented UDP packets.',
      'RFC 2516 specifies that Point-to-Point Protocol over Ethernet (PPPoE) headers reduce the maximum transmission unit (MTU), the largest packet size, to at most 1492 octets.',
      'RFC 7383 notes that Carrier-Grade NATs and ISP equipment frequently drop IP fragments, blocking large UDP IKEv2 setup messages unless peers enable IKEv2 fragmentation.',
      'RFC 9242 moves large quantum-resistant key exchanges into encrypted IKE_INTERMEDIATE messages that IKEv2 can fragment, while RFC 9329 provides TCP encapsulation when middleboxes block UDP.',
    ],
  },
  {
    section: 'network-operations-pqc',
    id: 'mtu-ikev2-fragmentation-settings-tuned-before-enabling',
    question:
      'What MTU and IKEv2 fragmentation settings should be tuned before enabling hybrid ML-KEM on site-to-site IPsec tunnels?',
    answer: [
      'Before enabling hybrid ML-KEM on site-to-site IPsec tunnels, administrators should enable RFC 7383 IKEv2 fragmentation on both peers and set a fragment size below the path MTU.',
      'RFC 7383 recommends using known Path MTU (PMTU) information, or defaulting to a maximum IP datagram size of 1280 bytes for IPv6 and 576 bytes for IPv4.',
      'strongSwan documents setting charon.fragment_size to 1280 bytes by default for both IPv4 and IPv6, or 0 to use RFC 7383 address-family defaults.',
      'Fortinet documents enabling IKEv2 fragmentation with set fragmentation enable and tuning set fragmentation-mtu on the phase1-interface so oversized setup packets split before IP transmission.',
    ],
  },
  {
    section: 'network-operations-pqc',
    id: 'network-segmentation-used-isolate-legacy-ot-iot',
    question:
      'How should network segmentation be used to isolate legacy OT and IoT devices that will never receive post-quantum firmware?',
    answer: [
      'Legacy operational technology (OT) and IoT devices should be isolated in dedicated VLANs or physically separate switches behind firewalls that block direct corporate and internet traffic.',
      'NIST SP 800-82 Revision 3 recommends separating OT networks from corporate networks using a demilitarized zone (DMZ) with firewalls and blocking internet access on OT networks.',
      'CISA recommends minimizing OT devices at the network perimeter and routing IT-to-OT access through intermediary jump devices, one-way data diodes, and DMZ segments.',
      'NIST SP 800-82 Revision 3 advises grouping devices by location or function using VLANs or physically separate switches for high-criticality assets.',
    ],
  },
  {
    section: 'network-operations-pqc',
    id: 'macsec-data-center-switches-stay-quantum-resistant',
    question:
      'How does MACsec on data-center switches stay quantum-resistant when it uses AES-256-GCM and MKA?',
    answer: [
      "MACsec (Layer 2 Ethernet link encryption) stays quantum-resistant because AES-256-GCM resists Grover's algorithm and MACsec Key Agreement (MKA) can derive session keys from 256-bit pre-shared keys.",
      "NIST explains that the difficulty of parallelizing Grover's quantum search algorithm keeps AES-256 safe for a very long time.",
      'Cisco explains that quantum-secure MACsec uses 256-bit pre-shared Connectivity Association Keys (CAKs), 256-bit AES-CMAC key derivation for MKA, and 256-bit AES-GCM for data encryption.',
      'Cisco noted in 2020 that authenticating MACsec peers with EAP-TLS could not be considered quantum-secure until TLS supported post-quantum key exchange.',
    ],
  },
  {
    section: 'network-operations-pqc',
    id: 'enabling-post-quantum-key-exchange-vpn-double',
    question:
      'Will enabling post-quantum key exchange on a VPN double ongoing bandwidth usage for user traffic?',
    answer: [
      'No, post-quantum key exchange does not double ongoing VPN bandwidth because larger keys are sent only during tunnel setup and periodic rekeying, not on user packets.',
      'RFC 9370 runs additional post-quantum key exchanges only when establishing an IKE security association, rekeying it, or creating child security associations.',
      'RFC 9329 notes that once IKEv2 sets up the tunnel, Encapsulating Security Payload (ESP) carries the encrypted user data packets.',
      'RFC 4106 specifies AES in Galois/Counter Mode (AES-GCM), a symmetric cipher, for ESP confidentiality and authentication, leaving ongoing bulk data packet sizes unchanged.',
    ],
  },
  {
    section: 'pqc-network-impact',
    id: 'home-router-need-post-quantum-update-browser',
    question:
      'Does a home router need a post-quantum update, or does the browser already protect web traffic?',
    answer: [
      'Modern browsers already protect HTTPS web traffic end to end with hybrid post-quantum Transport Layer Security (TLS) whenever the destination server supports it.',
      'Zscaler notes that major browsers and content providers already enable hybrid post-quantum key agreement, such as X25519MLKEM768, by default in TLS 1.3.',
      'A router still needs updates for encrypted connections it terminates itself, such as its web management interface, Secure Shell access, or built-in virtual private networks.',
      'Cisco advises reviewing SSH, TLS, web interfaces, and authentication services used to manage routers, switches, firewalls, and controllers.',
    ],
  },
  {
    section: 'pqc-network-impact',
    id: 'ml-kem-768-ml-kem-1024-compare',
    question:
      'How do ML-KEM-768 and ML-KEM-1024 compare for firewall and VPN performance versus CNSA 2.0 compliance?',
    answer: [
      "ML-KEM-1024 uses larger keys than ML-KEM-768 and adds more hybrid handshake overhead, yet the National Security Agency's CNSA 2.0 suite requires ML-KEM-1024 for National Security Systems.",
      "In the NSA's Commercial National Security Algorithm Suite 2.0 IPsec profile, the additional key exchange performed in the intermediate VPN handshake (IKE_INTERMEDIATE) must be ML-KEM-1024.",
      'For commercial web and firewall deployments, IETF RFC 10024 notes that hybrid X25519MLKEM768 is widely deployed and often the most practical single choice for TLS 1.3.',
      'A November 2026 arXiv benchmark found negligible overhead scaling ML-KEM from 512 to 1024, while hybrid SECP384r1 with ML-KEM-1024 delivered 24 percent lower throughput than ML-KEM-512.',
    ],
  },
  {
    section: 'pqc-network-impact',
    id: 'post-quantum-vpn-change-compared-regular-vpn',
    question: 'What does a post-quantum VPN change compared to a regular VPN app?',
    answer: [
      'A post-quantum Virtual Private Network (VPN) upgrades the handshake that establishes session keys, while keeping the symmetric cipher that encrypts tunnel data unchanged.',
      'Mullvad explains that its quantum-resistant WireGuard tunnels use post-quantum key encapsulation algorithms, including ML-KEM, to exchange a pre-shared key that protects recorded traffic.',
      'Cloudflare notes that IETF RFC 9370 lets IPsec VPNs run post-quantum key exchanges in parallel with classical Diffie-Hellman so sessions resist future quantum decryption.',
      'Cloudflare also notes that symmetric ciphers encrypting bulk traffic are already post-quantum secure, whereas post-quantum authentication signatures are a separate upgrade.',
    ],
  },
  {
    section: 'tls-inspection-pqc',
    id: 'deep-packet-inspection-engine-inspect-post-quantum',
    question:
      'How can a deep packet inspection engine inspect post-quantum TLS traffic without silently downgrading the upstream leg?',
    answer: [
      'A deep packet inspection engine avoids silent upstream downgrades by running firmware that negotiates hybrid ML-KEM key exchange on both legs under explicit policy controls.',
      'Fortinet documents that FortiGate SSL deep inspection supports hybrid post-quantum key exchange, such as X25519MLKEM768, preventing earlier downgrades to classical encryption.',
      'Zscaler states that its proxy negotiates hybrid ML-KEM independently on client-to-proxy and proxy-to-origin legs and uses custom crypto profiles to govern allowed groups on both sides.',
      'Palo Alto Networks documents using logged no-decrypt policy rules so traffic preserves post-quantum negotiation until full post-quantum decryption is enabled.',
    ],
  },
  {
    section: 'tls-inspection-pqc',
    id: 'administrators-verify-both-sides-tls-inspecting-proxy',
    question:
      'How can administrators verify that both sides of a TLS-inspecting proxy negotiate ML-KEM?',
    answer: [
      'Administrators can verify both proxy legs by checking separate client-side and server-side Transport Layer Security (TLS) logs, capturing handshake packets, and testing against a post-quantum endpoint.',
      'Zscaler documents logging client-proposed key exchange algorithms alongside both negotiated client and server key exchange mechanisms on every transaction.',
      'Cloudflare logs both ClientTLSKeyExchangeGroup and OriginTLSKeyExchangeGroup to provide end-to-end visibility across client-facing and origin-facing connections.',
      'Fortinet documents testing SSL deep inspection against test.openquantumsafe.org and using packet captures to confirm that the outbound opening handshake (ClientHello) offers X25519MLKEM768.',
    ],
  },
  {
    section: 'tls-inspection-pqc',
    id: 'switching-firewall-from-flow-based-proxy-based',
    question:
      'Why can switching a firewall from flow-based to proxy-based inspection break post-quantum TLS connections to cloud SaaS apps?',
    answer: [
      'Switching from flow-based to proxy-based inspection can break post-quantum Transport Layer Security (TLS) connections when the proxy engine lags behind the flow engine in ML-KEM support.',
      'Fortinet added hybrid post-quantum TLS 1.3 key exchange support to flow-mode SSL deep inspection in FortiOS 7.6.5 before adding proxy-mode support in FortiOS 8.0.',
      'Zscaler notes that proxy appliances that cannot reassemble multi-segment post-quantum ClientHello messages must fail open or fail closed, and failing closed breaks access to cloud apps.',
      'Fortinet documents that upgrading to a release supporting post-quantum cryptography in proxy mode restores access, while Palo Alto Networks documents no-decrypt bypass rules.',
    ],
  },
  {
    section: 'tls-inspection-pqc',
    id: 'tls-inspection-corporate-firewall-post-quantum-encryption',
    question:
      'What is TLS inspection on a corporate firewall, and why does post-quantum encryption affect it?',
    answer: [
      'Transport Layer Security (TLS) inspection on a corporate firewall intercepts encrypted web traffic, decrypts it to scan for threats, and re-encrypts it to the destination.',
      'Palo Alto Networks explains that TLS decryption lets a firewall act as a middleman to detect malware, data exfiltration, or command-and-control traffic hidden inside encrypted tunnels.',
      'Post-quantum encryption affects inspection because hybrid key shares enlarge the opening ClientHello message beyond a single packet, which can overwhelm older firewalls with fixed buffers.',
      'Zscaler notes that inspecting devices without post-quantum support either drop connections, pass traffic uninspected, or force a downgrade back to classical key exchange.',
    ],
  },
  {
    section: 'vendor-roadmaps',
    id: 'cisco-ios-xe-juniper-junos-support-rfc',
    question:
      'Does Cisco IOS-XE or Juniper Junos support RFC 9370 hybrid ML-KEM for site-to-site IPsec VPNs?',
    answer: [
      'Cisco IOS XE supports hybrid ML-KEM post-quantum key exchange for site-to-site IPsec VPNs starting in release 26.1, whereas Juniper Junos OS documents RFC 8784 pre-shared keys.',
      'Cisco documents that IOS XE 26.1 introduced post-quantum ML-KEM key exchange on Cisco 8000 Series Secure Routers, and IOS XE 26.2 added ML-DSA signatures for IKEv2.',
      'Juniper Networks documentation for Junos OS lists RFC 8784 post-quantum pre-shared key mixing and quantum key distribution for IPsec VPNs, without listing RFC 9370 ML-KEM.',
    ],
  },
  {
    section: 'vendor-roadmaps',
    id: 'long-lived-network-hardware-lifecycles-make-post',
    question:
      'Why do long-lived network hardware lifecycles make post-quantum migration urgent now?',
    answer: [
      'Network equipment purchased today will likely still operate when quantum threats and federal deadlines arrive, leaving little time for hardware replacement.',
      'Cisco notes that routers and switches remain in service for seven to ten years, and aging silicon cannot become quantum-safe through software updates alone.',
      'Cisco also warns that adversaries record encrypted traffic today to decrypt it once a cryptographically relevant quantum computer exists.',
      'NIST adds that past cryptographic transitions took ten to twenty years, leaving narrow margin before federal systems face 2030 and 2035 post-quantum deadlines.',
    ],
  },
  {
    section: 'vendor-roadmaps',
    id: 'quantum-ready-crypto-agile-mean-practice-firewall',
    question: 'What do quantum-ready and crypto-agile mean in practice for firewall appliances?',
    answer: [
      'In practice, quantum-ready often means partial post-quantum key exchange rather than full quantum resistance across signatures and firmware.',
      'CISA notes that most listed product categories implement post-quantum key exchange but lack post-quantum digital signatures, so they are not fully quantum resistant.',
      'NIST defines system crypto agility as the ability to adopt new cryptographic algorithms and stop vulnerable ones without disrupting a running system.',
      'Cisco notes that checking crypto agility means verifying whether a device can swap encryption methods without hardware redesign, because software updates cannot rewrite silicon.',
    ],
  },
  {
    section: 'zero-trust-pqc',
    id: 'internal-east-west-traffic-need-post-quantum',
    question:
      'Why does internal east-west traffic need post-quantum encryption behind a segmented firewall?',
    answer: [
      'Internal east-west traffic still needs post-quantum encryption because perimeter firewalls do not stop compromised hosts, lateral movement, or insider collection inside the network.',
      'NIST SP 800-207 states that zero trust assumes no implicit trust based on network location and requires securing all communication regardless of location.',
      'NIST SP 800-207 notes that perimeter-focused networks leave broad internal access once breached, making unauthorized lateral movement a major threat.',
      'Cisco warns that adversaries record encrypted traffic today to decrypt it later once a cryptographically relevant quantum computer exists.',
    ],
  },
  {
    section: 'zero-trust-pqc',
    id: 'january-2027-nsa-cnsa-2-0-deadline',
    question:
      'What does the January 2027 NSA CNSA 2.0 deadline mean for buying firewalls and VPNs?',
    answer: [
      "For National Security Systems, NSA's Commercial National Security Algorithm Suite (CNSA) 2.0 makes post-quantum cryptography mandatory for new product acquisitions starting January 2027.",
      'CISA notes that CNSA 2.0 sets requirements for National Security Systems and recommended guidance for defense suppliers.',
      "NSA's IETF IPsec profile specifies ML-KEM-1024 for key establishment and ML-DSA-87 for signing, alongside AES-256 and SHA-384 or SHA-512.",
      'Amazon Web Services expects these timelines to act as procurement gates in regulated industries, and Fortinet advises FortiGate administrators in general to inventory their classical cryptography.',
    ],
  },
  {
    section: 'zero-trust-pqc',
    id: 'by-year-nist-federal-civilian-rules-expect',
    question:
      'By what year do NIST and federal civilian rules expect classical-only VPNs and TLS key exchange to retire?',
    answer: [
      'NIST IR 8547 deprecates classical quantum-vulnerable key establishment after 2030 and disallows it under NIST standards after 2035.',
      'National Security Memorandum 10 sets 2035 as the overall federal target for completing post-quantum migration.',
      'Under OMB Memorandum M-26-15, federal civilian high-value assets and high-impact systems must adopt post-quantum key establishment earlier, by December 31, 2030.',
      'NIST also prioritizes interactive protocols like TLS and Internet Key Exchange (IKE) used by VPNs to counter harvest-now, decrypt-later collection.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
]
