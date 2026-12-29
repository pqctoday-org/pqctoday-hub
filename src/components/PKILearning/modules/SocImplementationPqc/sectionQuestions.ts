// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'adversary-capability-reporting',
    id: 'teams-justify-cryptographic-monitoring-budget-alongside-imme',
    question:
      'How can teams justify cryptographic monitoring budget alongside immediate ransomware threats?',
    answer: [
      'Cryptographic monitoring supports daily security and audit readiness rather than waiting for future quantum computers.',
      'The UK National Cyber Security Centre states that most migration preparation involves core cybersecurity practices that build broader resilience across systems.',
      'OWASP CycloneDX states that a cryptography bill of materials (a structured inventory of encryption assets) enables proactive monitoring, streamlined auditing, and risk reduction against misuse.',
      'NIST CSWP 39 adds that automated cryptographic monitoring and executive risk reporting link cryptography directly to business and mission objectives.',
    ],
  },
  {
    section: 'adversary-capability-reporting',
    id: 'organizations-prove-continuous-monitoring-quantum-vulnerable',
    question:
      'How can organizations prove continuous monitoring of quantum-vulnerable algorithms under DORA or NIS2?',
    answer: [
      'Organizations demonstrate compliance by keeping documented cryptographic policies, recorded monitoring and mitigation decisions, and underlying audit evidence.',
      "Under Europe's Digital Operational Resilience Act (DORA) technical standards, financial entities should use flexible risk mitigation and monitoring for cryptographic threats, including quantum advancements.",
      'DORA technical standards state that financial entities must include policy rules for updating cryptography after cryptanalysis advances and must record adopted monitoring measures with reasoned explanations.',
      'Under the Network and Information Security Directive (NIS2), covered entities must maintain cryptography policies and provide implementation evidence such as qualified security audit results to authorities.',
    ],
  },
  {
    section: 'adversary-capability-reporting',
    id: 'quantum-computers-hack-socs-siem-directly-threat',
    question:
      "Can quantum computers hack a SOC's SIEM directly, or is the threat strictly against cryptography?",
    answer: [
      'Quantum computers threaten vulnerable public-key encryption and digital signatures rather than speeding up general-purpose software attacks against a security information and event management (SIEM) platform.',
      'IETF RFC 9958 explains that quantum computers are not faster than conventional processors in all areas and excel only at a niche set of problems.',
      'RFC 9958 adds that integer factorization and discrete logarithms, which underpin much of classical public-key cryptography, fall within that niche.',
      "NIST IR 8547 states that classical public-key digital signatures and key-establishment schemes are vulnerable to Shor's algorithm on a cryptanalytically relevant quantum computer.",
    ],
  },
  {
    section: 'adversary-capability-reporting',
    id: 'threat-intelligence-teams-evaluate-q-day-timelines',
    question:
      'How do threat intelligence teams evaluate Q-Day timelines without falling for quantum computing hype?',
    answer: [
      'Threat intelligence teams can look at error-corrected logical qubits, hardware error rates, and published cryptanalytic resource estimates rather than raw qubit counts.',
      'IETF RFC 9958 distinguishes a physical qubit, which is prone to noise and errors, from a fault-tolerant logical qubit built from multiple physical qubits through quantum error correction.',
      "The UK National Cyber Security Centre notes that today's quantum computers are small, noisy devices with high error rates per operation.",
      "Craig Gidney's 2025 paper illustrates how cryptanalytic estimates specify concrete assumptions, including a 0.1 percent gate error rate, a 1-microsecond cycle time, and nearly a million noisy qubits.",
    ],
  },
  {
    section: 'adversary-capability-reporting',
    id: 'soc-need-care-about-quantum-computers-before',
    question: 'Why does a SOC need to care about quantum computers before one can break RSA?',
    answer: [
      'A security operations center (SOC) needs to prepare now because attackers can collect encrypted data today and cryptographic transitions take more than a decade.',
      'NIST IR 8547 explains that harvest now, decrypt later puts encrypted data with long-term sensitivity at risk even before a cryptanalytically relevant quantum computer exists.',
      'NIST IR 8547 adds that previous cryptographic transitions took 10 to 20 years, so organizations should begin cryptographic inventories and early deployments now.',
      'NIST CSWP 39 notes that automating identification, assessment, enforcement, and monitoring of cryptography across assets gives visibility into algorithms and key lengths.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'monitoring-hybrid-pqc-connections-different-from-monitoring',
    question:
      'Is monitoring hybrid PQC connections different from monitoring pure ML-KEM or ML-DSA traffic?',
    answer: [
      'Yes, each mode appears in different Transport Layer Security (TLS) 1.3 handshake fields and uses distinct registered identifiers.',
      'IETF RFC 10024 defines three hybrid key-agreement groups pairing classical elliptic-curve Diffie-Hellman with ML-KEM (post-quantum key exchange), and RFC 9954 notes hybrid-aware peers can downgrade to non-hybrid secrets.',
      'By contrast, IETF draft-ietf-tls-mlkem registers separate NamedGroup identifiers (TLS key-exchange codes) for standalone ML-KEM-512, ML-KEM-768, and ML-KEM-1024 without a classical component.',
      'For authentication, IETF draft-ietf-tls-mldsa maps ML-DSA (post-quantum digital signature) parameter sets to TLS signature_algorithms extensions and corresponding X.509 certificate algorithm identifiers.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'zeek-detect-hybrid-tls-1-3-key',
    question:
      'How does Zeek detect hybrid TLS 1.3 key exchanges like X25519MLKEM768 in live network traffic?',
    answer: [
      "Zeek's SSL analyzer parses TLS 1.3 key_share and supported groups extensions, maps numeric group identifiers through SSL::ec_curves, and logs the negotiated group in ssl.log.",
      'Zeek documents that its SSL::ec_curves table maps codepoint 4588 to X25519MLKEM768 and codepoint 513 to MLKEM768.',
      "Zeek records the server's chosen group in the curve field of ssl.log and logs client-supported groups in client_curves when policy/protocols/ssl/ssl-log-ext.zeek is loaded.",
      'Zeek also raises ssl_extension_key_share and ssl_extension_elliptic_curves events so operators can write custom detection scripts for live traffic.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'incident-response-playbook-change-stolen-encrypted-backups',
    question:
      'How should an incident response playbook change when stolen encrypted backups need 20-year secrecy?',
    answer: [
      'Incident response playbooks should first check whether stolen backups rely on vulnerable public-key cryptography or quantum-resistant symmetric encryption.',
      'The UK National Cyber Security Centre notes that symmetric ciphers like AES remain secure with suitable key sizes, while public-key protected data faces future quantum decryption.',
      'For legal and risk notification, European Data Protection Board Guidelines 9/2022 state that organizations have to re-evaluate breach risk over time if encryption later proves vulnerable.',
      'NIST IR 8547 adds that data with long-term sensitivity requires starting the post-quantum migration today to prevent exposure once quantum computers mature.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'passive-network-crypto-discovery-active-cbom-scanning',
    question:
      'How do passive network crypto discovery and active CBOM scanning differ, and which misses less?',
    answer: [
      'Neither method misses less on its own because passive network discovery and active Cryptography Bill of Materials (CBOM) scanning have opposite blind spots.',
      'NIST SP 800-115 defines network sniffing as a passive technique that monitors live network traffic and decodes protocols to identify active devices and services.',
      'NIST SP 1800-16 explains that network discovery finds deployed certificates but cannot reveal server storage locations or keystore types without an authenticated connection or host agent.',
      'CycloneDX explains that a CBOM, a structured inventory of cryptographic assets, catalogs algorithms, keys, certificates, and software component links that traffic sniffing cannot observe.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'legacy-iot-devices-printers-generate-false-positive',
    question:
      'Why do legacy IoT devices and printers generate false-positive alerts about non-PQC connections?',
    answer: [
      'Legacy Internet of Things (IoT) devices and printers trigger non-PQC alerts because older hardware and outdated protocols cannot support post-quantum cryptography yet.',
      'The UK National Cyber Security Centre notes that organizations often run legacy systems, including long-lived hardware and old platforms with outdated protocols, that cannot transition to PQC.',
      'NIST IR 8547 adds that some systems adopt post-quantum cryptography at a slower pace due to legacy constraints or lower risk profiles.',
      'CISA explains that building an inventory of quantum-vulnerable technology and data criticality lets teams prioritize migration and track systems that cannot upgrade immediately.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'teams-monitor-certificate-expiration-key-rotation-pqc',
    question:
      'How should teams monitor certificate expiration and key rotation when PQC certificates are larger and ACME fails?',
    answer: [
      'Teams should pair continuous certificate inventory monitoring and escalating expiration alerts with Automated Certificate Management Environment (ACME) Renewal Information (ARI) rather than relying on CA emails.',
      'NIST SP 1800-16 recommends continuously monitoring certificate expiration dates, sending automated alerts before expiry, and escalating to management and incident response teams when renewals fail.',
      "Let's Encrypt ended expiration notification emails on June 4, 2025, and recommends using third-party monitoring services to catch unrenewed certificates before they expire.",
      'IETF RFC 9773 defines ACME Renewal Information (ARI), allowing certificate servers to tell automated clients when to attempt renewals as certificate lifecycles evolve.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'enabling-x25519mlkem768-chrome-edge-cause-err-ssl',
    question:
      'Why does enabling X25519MLKEM768 in Chrome and Edge cause ERR_SSL_PROTOCOL_ERROR drops on TLS inspection firewalls?',
    answer: [
      'Enabling hybrid X25519MLKEM768 enlarges the opening Transport Layer Security (TLS) ClientHello message beyond one network packet, causing buggy inspection firewalls to drop the handshake.',
      'Google reports that hybrid post-quantum key shares add over a kilobyte to the ClientHello, causing some TLS middleboxes with hardcoded message size limits to fail.',
      'Cloudflare explains that a post-quantum ClientHello splits across two network packets, and older middleboxes that falsely assume a single-packet ClientHello drop those connections.',
      'Google rolled out X25519MLKEM768 (codepoint 0x11EC) in Chrome 131, and Microsoft documents that Edge offers post-quantum TLS key agreement by default.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'soc-detect-unauthorized-shadow-cryptography-hardcoded-outsid',
    question:
      'How can a SOC detect unauthorized or shadow cryptography hardcoded outside approved PQC libraries?',
    answer: [
      'A security operations center (SOC) detects unauthorized or hardcoded cryptography by combining automated cryptographic asset discovery across software components with passive network traffic inspection.',
      'CISA, NSA, and NIST advise initiating proactive cryptographic discovery to find quantum-vulnerable cryptography across widely deployed applications and services where visibility is lacking.',
      'CycloneDX explains that a Cryptography Bill of Materials (CBOM) catalogs algorithms, keys, certificates, and software component links to flag deprecated or unapproved cryptographic implementations.',
      'To catch unapproved cryptography running in production, NIST SP 800-115 documents passive network sniffing that decodes live protocols and flags unauthorized or insecure communications.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'analysts-spot-tls-downgrade-forcing-pqc-capable',
    question:
      'How can analysts spot a TLS downgrade forcing a PQC-capable client back to classical X25519?',
    answer: [
      'Analysts spot unexpected classical X25519 fallback by logging client-offered key exchange groups alongside the server-selected group and alerting when two PQC-capable peers negotiate classical encryption.',
      'IETF RFC 8446 and RFC 9794 explain that TLS 1.3 includes built-in downgrade protection, so an on-path attacker cannot silently alter an intact handshake without breaking it.',
      'However, RFC 9954 notes that hybrid-aware peers still fall back to classical groups for compatibility, meaning permissive policies or forced retries can yield classical sessions.',
      "Zeek's ssl-log-ext.zeek logs client_key_share_groups and server_key_share_group, while NGINX logs negotiated and offered curves via $ssl_curve and $ssl_curves to flag missing X25519MLKEM768 (0x11EC).",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'goes-wrong-inline-proxy-strips-0x11ec-so',
    question:
      'What goes wrong when an inline proxy strips 0x11EC so internal logs show classical while users see PQC?',
    answer: [
      'When an inline proxy terminates TLS and omits codepoint 0x11EC (X25519MLKEM768) internally, the internal leg drops to quantum-vulnerable classical encryption while users see post-quantum protection.',
      'IETF RFC 10024 assigns codepoint 4588 (0x11EC) to X25519MLKEM768, combining classical X25519 with post-quantum ML-KEM-768 for TLS 1.3 key agreement.',
      'Because IETF RFC 8446 prevents transparent middleboxes from altering a TLS 1.3 handshake, an inline proxy changes the group only by terminating TLS and opening a separate leg.',
      'Cloudflare documents logging ClientTLSKeyExchangeGroup and OriginTLSKeyExchangeGroup separately because each proxied leg negotiates independently, so split visibility can hide classical fallback on one side.',
    ],
  },
]
