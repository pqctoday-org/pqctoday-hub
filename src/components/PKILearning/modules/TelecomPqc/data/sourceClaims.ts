// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Where each factual statement of the lesson comes from: a Library record the lesson cites
 * (content.ts), or a page or document of the publishing organization that the Library does not
 * hold yet (EXTERNAL_SOURCES, linked at the end of the section that uses it).
 */
export type ExternalSourceId = keyof typeof EXTERNAL_SOURCES

export const EXTERNAL_SOURCES = {
  PQ05: {
    title: 'GSMA PQ.05 v1.0, Quantum-safe Cryptography for 4G and 5G Roaming',
    url: 'https://www.gsma.com/solutions-and-impact/technologies/security/wp-content/uploads/2019/03/PQ.05-Post-Quantum-Cryptography-for-5G-Roaming-use-case-1.pdf',
  },
  'GSMA-docs': {
    title: 'GSMA, Post-Quantum Cryptography Documents',
    url: 'https://www.gsma.com/solutions-and-impact/technologies/security/post-quantum-cryptography-documents/',
  },
  'GSMA-2026-07': {
    title: 'GSMA, PQC roundtable at MWC Shanghai, July 2026',
    url: 'https://www.gsma.com/solutions-and-impact/technologies/security/post-quantum/quantum-safe-or-quantum-vulnerable-inside-gsmas-second-pqc-roundtable-at-mwc-shanghai/',
  },
  'GSMA-2026-12': {
    title: 'GSMA PQTN Task Force statement, December 2026',
    url: 'https://www.gsma.com/solutions-and-impact/technologies/security/general/gsma-pqtn-statement-on-recent-cryptographic-developments/',
  },
  'TR33703-8': {
    title: '3GPP TR 33.703 V20.1.0, section 8',
    url: 'https://www.3gpp.org/ftp/Specs/archive/33_series/33.703/',
  },
  'ATIS-CBOM': {
    title: 'ATIS 3GPP 5G Architecture CBOM profile',
    url: 'https://atis.org/initiatives/quantum/cbom/',
  },
  'ATIS-playbook-page': {
    title: 'ATIS, 5G Telecommunication PQC Migration Playbook',
    url: 'https://atis.org/resources/5g-telecommunication-pqc-migration-playbook/',
  },
  'CableLabs-page': {
    title: 'CableLabs, The Time for Cryptographic Migrations Is Upon Us',
    url: 'https://www.cablelabs.com/blog/the-time-for-cryptographic-migrations-is-upon-us',
  },
  Mplify: {
    title: 'Mplify 174.1, Quantum-Safe Services',
    url: 'https://www.mplify.net/resources/mplify-174-1-product-attributes-and-use-cases-for-quantum-safe-services/',
  },
  'ORAN-page': {
    title: 'O-RAN Alliance, new and updated technical documents',
    url: 'https://www.o-ran.org/blog/76-new-or-updated-o-ran-technical-documents-released-since-july-2025',
  },
  'ENISA-page': {
    title: 'ENISA, Impact of AI on post-quantum cryptography',
    url: 'https://www.enisa.europa.eu/news/impact-of-ai-on-post-quantum-cryptography',
  },
} as const

export interface SourceClaim {
  id: string
  section: string
  claim: string
  /** Library reference ids that state it. */
  sources: string[]
  external?: ExternalSourceId
}

export const SOURCE_CLAIMS: readonly SourceClaim[] = [
  {
    id: 'NA1',
    section: 'not-alone',
    claim:
      "A mobile operator's roaming security architecture depends on its roaming partners and may also involve roaming intermediaries such as IPX providers.",
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'NA2',
    section: 'not-alone',
    claim:
      'GSMA also states that the public keys used by IPX providers for signatures should be quantum-safe, so PKI and certificate management protocols should consider migration.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'NA3',
    section: 'not-alone',
    claim:
      'Vendors, operators, and roaming partners need to develop transition roadmaps together to support migration planning and manage security risk.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'NA4',
    section: 'not-alone',
    claim:
      'GSMA is mapping its specifications to identify which use asymmetric cryptography directly and which depend on 3GPP, IETF, ETSI, or IEEE standards that must be updated first.',
    sources: [],
    external: 'GSMA-2026-07',
  },
  {
    id: 'NA5',
    section: 'not-alone',
    claim:
      'Because telecom is a roaming-dependent, multi-vendor industry, GSMA is developing guidelines so operators can migrate on a rolling basis without breaking interoperability.',
    sources: [],
    external: 'GSMA-2026-07',
  },
  {
    id: 'NA6',
    section: 'not-alone',
    claim:
      'For each management interface, post-quantum protection will often arrive as part of a staged vendor roadmap rather than all at once.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'NA7',
    section: 'not-alone',
    claim:
      'Vendor support may also lag for specialist third-party tools, because post-quantum support may not be a priority for a monitoring tool vendor.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'NA8',
    section: 'not-alone',
    claim:
      'Legacy systems are a major technical challenge because they contain components that do not support PQC and cannot be updated.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'NA9',
    section: 'not-alone',
    claim:
      'When legacy components cannot be updated, operators can consider alternative strategies that mitigate quantum risk by relying on other updatable components or tunneling data through a quantum-safe channel.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'NA10',
    section: 'not-alone',
    claim:
      'GSMA notes that the transition will be smoother when operators, device makers, automotive OEMs, and standards bodies move together.',
    sources: [],
    external: 'GSMA-2026-07',
  },
  {
    id: 'WP1',
    section: 'who-publishes-what',
    claim:
      'The GSMA Post-Quantum Telco Network (PQTN) Task Force strongly recommends that telecom operators and vendors prioritize migrating to post-quantum cryptography and cryptographic agility.',
    sources: [],
    external: 'GSMA-2026-12',
  },
  {
    id: 'WP2',
    section: 'who-publishes-what',
    claim:
      'To support this work, the GSMA PQTN Task Force has released a series of documents offering telecom-specific transition advice.',
    sources: [],
    external: 'GSMA-2026-12',
  },
  {
    id: 'WP3',
    section: 'who-publishes-what',
    claim:
      'In the GSMA PQ series, PQ.01 is a post-quantum telco network impact assessment whitepaper from February 2023, and PQ.02 provides guidelines for telecom quantum risk management from September 2023.',
    sources: [],
    external: 'GSMA-docs',
  },
  {
    id: 'WP4',
    section: 'who-publishes-what',
    claim:
      'GSMA PQ.03 provides guidelines for telecom use cases and dates from October 2024, while PQ.04 covers post-quantum cryptography in the IoT ecosystem from February 2025.',
    sources: [],
    external: 'GSMA-docs',
  },
  {
    id: 'WP5',
    section: 'who-publishes-what',
    claim:
      'GSMA PQ.05 covers quantum-safe cryptography for 4G and 5G roaming from July 2025, and PQ.06 covers implementation and prototype verification of hybrid key exchange from May 2026.',
    sources: [],
    external: 'GSMA-docs',
  },
  {
    id: 'WP6',
    section: 'who-publishes-what',
    claim:
      'GSMA PQ.07 addresses post-quantum cryptography for non-terrestrial networks from February 2026, and PQ.08 is an impact assessment of post-quantum cryptography for automotive from October 2026.',
    sources: [],
    external: 'GSMA-docs',
  },
  {
    id: 'WP7',
    section: 'who-publishes-what',
    claim:
      '3GPP Technical Report (TR) 33.703 is a study, not a standard, whose conclusions identify documents to consider for later normative work.',
    sources: [],
    external: 'TR33703-8',
  },
  {
    id: 'WP8',
    section: 'who-publishes-what',
    claim:
      'According to its public page, the ATIS playbook provides guidance on cryptographic inventory and Cryptographic Bills of Materials (CBOMs), risk assessment, migration prioritization, hybrid cryptography, trust infrastructure readiness, and vendor and inter-operator coordination.',
    sources: [],
    external: 'ATIS-playbook-page',
  },
  {
    id: 'WP9',
    section: 'who-publishes-what',
    claim:
      'ATIS also publishes a 3GPP 5G Architecture CBOM profile built on CycloneDX 1.7 and the ATIS telecom5g property taxonomy.',
    sources: [],
    external: 'ATIS-CBOM',
  },
  {
    id: 'WP10',
    section: 'who-publishes-what',
    claim:
      "According to its public page, CableLabs' cryptographic migration guide covers how operators can migrate deployed cryptographic assets from discovery and inventory through prioritization and execution.",
    sources: [],
    external: 'CableLabs-page',
  },
  {
    id: 'WP11',
    section: 'who-publishes-what',
    claim: 'CableLabs is also working to adopt PQC in DOCSIS cable broadband networks.',
    sources: [],
    external: 'CableLabs-page',
  },
  {
    id: 'WP12',
    section: 'who-publishes-what',
    claim:
      'Its public page describes the O-RAN Study on Post-Quantum Cryptography as a study—not a standard—intended to aid migration to quantum-safe cryptography for the long-term security and resilience of O-RAN networks.',
    sources: [],
    external: 'ORAN-page',
  },
  {
    id: 'WP13',
    section: 'who-publishes-what',
    claim:
      'In line with EU Member States recommendations, ENISA recommends a risk-based approach in which ICT vendors invest in crypto agility so their cryptographic methods and systems can continuously adapt while staying secure.',
    sources: [],
    external: 'ENISA-page',
  },
  {
    id: 'RO1',
    section: 'roaming',
    claim:
      'Between roaming partners, the Security Edge Protection Proxy (SEPP) uses the N32-c interface to establish a security context, which then secures the N32-f forwarding plane.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO2',
    section: 'roaming',
    claim:
      'When no roaming intermediaries such as an IPX sit between two operators, SEPPs use Direct TLS mode for mutual authentication and to negotiate cipher-suites and key management for N32-f messages under agreed policies.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO3',
    section: 'roaming',
    claim:
      'When roaming intermediaries such as an IPX are present between operators, a SEPP uses Protocol for N32 Interconnect Security (PRINS), where intermediaries may be allowed to modify application-layer messages under policy.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO4',
    section: 'roaming',
    claim:
      'The N9 interface between the home UPF (hUPF) and visiting UPF (vUPF) can be protected using NDS/IP, with X.509 certificates for mutual authentication and IKEv2/IPsec Encapsulated Security Payload (ESP).',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO5',
    section: 'roaming',
    claim:
      "In a home-routed scenario, 3GPP has no requirement to protect user-plane traffic over the S8 interface between an operator's SGW and a roaming partner's PGW.",
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO6',
    section: 'roaming',
    claim:
      'Diameter signaling messages exchanged between service providers lack default integrity or confidentiality protection, so operators use IPsec or TLS under NDS/IP for hop-by-hop protection rather than end-to-end protection.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO7',
    section: 'roaming',
    claim:
      'VoNR and VoLTE voice roaming run through the IP Multimedia Subsystem (IMS), which uses SIP for signaling and RTP or SRTP for media transport.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO8',
    section: 'roaming',
    claim:
      'To mitigate quantum risks, PQC-based key encapsulation mechanisms such as ML-KEM should be integrated into TLS sessions securing SIP and Diameter transport, and hybrid key exchange may provide a transitional safeguard.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO9',
    section: 'roaming',
    claim:
      "In GSMA's order of work for roaming, mitigating Harvest Now, Decrypt Later (HNDL) attacks is more immediate, so specifying quantum-safe key encapsulation such as ML-KEM in TLS 1.3 for N32 interfaces is imperative.",
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO10',
    section: 'roaming',
    claim:
      'IPX providers using TLS 1.3, IKEv2/IPsec, and JWE must prioritize protection mechanisms such as ML-KEM for key establishment to mitigate HNDL attacks.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO11',
    section: 'roaming',
    claim:
      'Based on their risk profile, operators may use PQC when available from vendors or hybrid (PQ/T) schemes for higher-risk roaming cases such as N32-c and N32.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO12',
    section: 'roaming',
    claim:
      'In PRINS mode, the threat to JWS digital signatures is not imminent, so migration to PQC signature schemes should be carried out in a phased manner.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RO13',
    section: 'roaming',
    claim:
      'During migration, operators may need to support both a new root certificate and a legacy root certificate at the same time.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'RL1',
    section: 'radio-links',
    claim:
      'IP traffic between the radio access network (RAN) and the core network is vulnerable on unsecured or third-party networks, and even secured operator-owned transport links can be tapped.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'RL2',
    section: 'radio-links',
    claim:
      'Operators commonly deploy security gateways (SecGWs) between the RAN and core network functions, even though 3GPP standards do not mandate them.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'RL3',
    section: 'radio-links',
    claim:
      'The security gateway terminates IPsec tunnels from gNodeBs encapsulating the N2 and N3 interfaces, then forwards those interfaces in cleartext to the AMF and UPF.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'RL4',
    section: 'radio-links',
    claim:
      'GSMA guidelines state that base station to SecGW links, management system links for base stations and SecGWs, and their PKI communications and certificates should all be quantum-safe.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'RL5',
    section: 'radio-links',
    claim:
      'Quantum vulnerability on this link comes from using a non-quantum-safe public key protocol and traditional certificates issued through a Public Key Infrastructure (PKI).',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'RL6',
    section: 'radio-links',
    claim:
      'To test maximum support and capabilities, GSMA PQ.06 verified ML-KEM-1024 with seven additional key exchanges (ADDKEs), while ML-KEM-768 with one ADDKE may be recommended for general scenarios.',
    sources: ['GSMA-PQ-06-Implementation-and-Prototype-Verification-PQC-Hyb'],
  },
  {
    id: 'RL7',
    section: 'radio-links',
    claim:
      'Across 520 IKE SA links in the PQ.06 test environment, total setup time rose from 255 seconds to 269 seconds, which the report treats as not a significant change.',
    sources: ['GSMA-PQ-06-Implementation-and-Prototype-Verification-PQC-Hyb'],
  },
  {
    id: 'RL8',
    section: 'radio-links',
    claim:
      'For a single IKE security association (IKE SA) in that test, enabling PQC hybrid key negotiation with seven simulated additional ML-KEM-1024 algorithms raised average setup time from 140 ms to 335 ms, adding about 195 ms.',
    sources: ['GSMA-PQ-06-Implementation-and-Prototype-Verification-PQC-Hyb'],
  },
  {
    id: 'RL9',
    section: 'radio-links',
    claim:
      'Those PQ.06 results have limits because they measure the tested system itself, so its own configuration and settings can affect the outcome rather than showing algorithm performance alone.',
    sources: ['GSMA-PQ-06-Implementation-and-Prototype-Verification-PQC-Hyb'],
  },
  {
    id: 'RL10',
    section: 'radio-links',
    claim:
      "In 3GPP's IKEv2 study conclusions, which are inputs to future normative work rather than standards, participants agreed to consider RFC 9242 for IKEv2 intermediate exchanges.",
    sources: [],
    external: 'TR33703-8',
  },
  {
    id: 'RL11',
    section: 'radio-links',
    claim:
      'The same 3GPP study conclusions also list RFC 9370 for multiple key exchanges in IKEv2 and RFC 7383 for IKEv2 message fragmentation.',
    sources: [],
    external: 'TR33703-8',
  },
  {
    id: 'RL12',
    section: 'radio-links',
    claim:
      'For post-quantum key exchange itself, the 3GPP study lists the IETF draft draft-ietf-ipsecme-ikev2-mlkem for hybrid key exchange with ML-KEM in IKEv2.',
    sources: [],
    external: 'TR33703-8',
  },
  {
    id: 'RL13',
    section: 'radio-links',
    claim:
      'GSMA notes that its base station to SecGW guidelines can also apply to SecGWs securing the F1 interface between distributed units (DU) and centralised units (CU) in Open RAN architectures.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'RL14',
    section: 'radio-links',
    claim: 'O-RAN also has a study on post-quantum cryptography.',
    sources: [],
    external: 'ORAN-page',
  },
  {
    id: 'CO1',
    section: 'core',
    claim:
      "In the 5G core's service-based architecture (SBA), control plane network functions let other authorized network functions access their services.",
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO2',
    section: 'core',
    claim:
      "In GSMA's October 2024 guide, all mandatory and recommended TLS cipher suites use ECDHE or DHE for key agreement, allowing an adversary to record traffic and decrypt sensitive data later.",
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO3',
    section: 'core',
    claim:
      'In the SBA, network components that use a hybrid key exchange approach must stay compatible with components that are not hybrid-aware.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO4',
    section: 'core',
    claim:
      'In 3GPP study conclusions rather than finalized standards, it is agreed to consider RFC 9954 for hybrid key exchange in TLS 1.3 for future normative work.',
    sources: [],
    external: 'TR33703-8',
  },
  {
    id: 'CO5',
    section: 'core',
    claim:
      'To authorize core requests, a producer network function serves a consumer network function based on an access token obtained from the NRF, which acts as the authorization server.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO6',
    section: 'core',
    claim:
      'The signature algorithm used in these authorization tokens, such as ECDSA, will need to be replaced with a quantum-safe algorithm such as ML-DSA.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO7',
    section: 'core',
    claim:
      'The initial focus was on Virtualised Network Functions (VNFs) running on infrastructure managers such as OpenStack and VMware, and the industry is now moving to Cloud-native Network Functions (CNFs) on container platforms such as Kubernetes.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO8',
    section: 'core',
    claim:
      "Tools such as Cosign sign and verify these software images so operators know the software's origin and confirm it has not been tampered with.",
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO9',
    section: 'core',
    claim:
      'These signing tools rely on established cryptographic schemes, such as RSA, ECDSA, and ED25519 in Cosign.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO10',
    section: 'core',
    claim:
      "For lawful interception, a Law Enforcement Monitoring Facility (LEMF) serves Law Enforcement Agencies (LEAs) by sending requests to the operator's Lawful Intercept Management Function or System (LIMF/LIMS) and receiving data back.",
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO11',
    section: 'core',
    claim:
      "Making lawful interception systems quantum-safe first requires updating the warrant and handover interfaces between the LEMF and the operator's LIMF.",
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO12',
    section: 'core',
    claim:
      "Because the LEMF sits outside the operator's control, there may be a period of time when the LEMF does not support PQC.",
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO13',
    section: 'core',
    claim:
      'Core network nodes such as switches, routers, and security gateways generally protect their management interfaces using classical cryptography.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CO14',
    section: 'core',
    claim:
      'Post-quantum protection for management interfaces will often arrive on a staged vendor roadmap rather than all at once, so HTTPS interfaces may gain support before SSH interfaces.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CE1',
    section: 'certificates-esim',
    claim:
      'Roaming interfaces between operators are protected with TLS 1.3 or IPsec using X.509 certificates for mutual authentication.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'CE2',
    section: 'certificates-esim',
    claim:
      'Building the roaming trust framework takes time, so immediate work must be carried out on the Public Key Infrastructure (PKI) for authentication and authorization.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'CE3',
    section: 'certificates-esim',
    claim:
      'Roaming entities must gain quantum-safe certificates, such as ML-DSA certificates, along with matching signature generation and verification capabilities.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'CE4',
    section: 'certificates-esim',
    claim:
      'In a hybrid environment, certificate lifecycle management must include certificates for both ML-DSA and traditional algorithms such as ECDSA and ECDH.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'CE5',
    section: 'certificates-esim',
    claim:
      'Post-quantum capabilities for Certificate Revocation Lists (CRLs) and Online Certificate Status Protocol (OCSP) must also be developed and standardized.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'CE6',
    section: 'certificates-esim',
    claim:
      'In study conclusions rather than finalized standards, it is agreed to consider IETF RFC 9802 for hash-based signatures and IETF RFC 9881 for ML-DSA in normative PKI certificate work.',
    sources: [],
    external: 'TR33703-8',
  },
  {
    id: 'CE7',
    section: 'certificates-esim',
    claim:
      'In Remote SIM Provisioning (RSP), a leaked profile remains a problem even after a device is discarded because it allows decrypting all data the device sent and received during its lifespan.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CE8',
    section: 'certificates-esim',
    claim:
      'When GSMA published its guide in October 2024, the then-current SGP.02, SGP.22, and SGP.32 remote SIM provisioning specifications used Diffie-Hellman for key exchange.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CE9',
    section: 'certificates-esim',
    claim:
      'Differences among national recommendations create a significant problem for worldwide RSP specifications.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CE10',
    section: 'certificates-esim',
    claim:
      'For some deployed eSIM chips (eUICCs), a software update alone might not make them PQC-compatible, which prevents a full PQC transition.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CE11',
    section: 'certificates-esim',
    claim:
      'Where an eUICC cannot be updated, operators and vendors could still retain relevant security properties by relying on the security of the other provisioning channels.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CE12',
    section: 'certificates-esim',
    claim:
      "In an estimate supplied by Thales in GSMA's October 2024 guide, a full post-quantum shift is expected to increase RSP timings by 50 to 75%, driven mostly by certificates and signatures.",
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CE13',
    section: 'certificates-esim',
    claim:
      'As one option rather than a decision, the guide describes a phased transition that upgrades key exchange and encryption first and postpones digital signature migration to a second phase based on quantum computing advances.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'CE14',
    section: 'certificates-esim',
    claim:
      'Because server performance assumptions do not carry over to constrained devices, GSMA and its members are already testing ML-KEM and ML-DSA on real network elements, including SIM cards and low-end smart meters.',
    sources: [],
    external: 'GSMA-2026-07',
  },
  {
    id: 'CE15',
    section: 'certificates-esim',
    claim:
      'Although operators do not run RSP directly, they should check that RSP security matches their own networks because profiles carry keys used inside operator networks.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL1',
    section: 'planning',
    claim:
      'Building an inventory of vulnerable assets is a first step, followed by prioritising which security systems to migrate first because protecting every asset will likely be neither required nor possible.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL2',
    section: 'planning',
    claim:
      'GSMA does not set the priority order itself and leaves it to risk owners, such as telecom network operators, to prioritise actions based on their business priorities.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL3',
    section: 'planning',
    claim:
      'Prioritisation criteria include how critical a system is, based on the consequences of a successful attack, and which security properties the system provides.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL4',
    section: 'planning',
    claim:
      'Another criterion is the time needed to update a system, because protecting update mechanisms such as firmware updates may be more urgent than migrating encryption mechanisms if they take longer to change.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL5',
    section: 'planning',
    claim:
      'Prioritisation also considers how exposed a system is to attacks, such as an internal server compared with servers connected to the internet.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL6',
    section: 'planning',
    claim:
      'Whether data can be hidden, even temporarily, to prevent attacks and delay updates, as well as recommendations or requirements from regulation authorities such as cybersecurity agencies, may also affect transition priorities.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL7',
    section: 'planning',
    claim:
      'For legacy systems with components that cannot be updated for PQC, operators can consider mitigating quantum risks through other updatable components or by tunnelling transmitted data through a quantum-safe channel.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL8',
    section: 'planning',
    claim:
      'On network equipment, vendor support will be necessary to provide post-quantum protocol support for each management interface, and in many cases protection will not arrive in one shot.',
    sources: ['GSMA PQ.03 PQC Guidelines'],
  },
  {
    id: 'PL9',
    section: 'planning',
    claim:
      'A Crypto Bill of Materials (CBOM) maps where cryptographic assets are used across a network or product and serves as the foundation for a systematic migration plan.',
    sources: [],
    external: 'GSMA-2026-07',
  },
  {
    id: 'PL10',
    section: 'planning',
    claim:
      'In the ATIS 5G CBOM profile, a vendor CBOM describes what a product or entity supports, and supported capability must not be treated as evidence that the cryptography is enabled, negotiated, or active in a deployment.',
    sources: [],
    external: 'ATIS-CBOM',
  },
  {
    id: 'PL11',
    section: 'planning',
    claim:
      'By contrast, a deployed CBOM describes the cryptographic state for a specific deployment, where only values meeting the effective-state definition are marked as effective.',
    sources: [],
    external: 'ATIS-CBOM',
  },
  {
    id: 'PL12',
    section: 'planning',
    claim:
      'Vendors, operators, and roaming partners need to jointly develop transition roadmaps to assist migration planning and manage security risk during migration.',
    sources: [],
    external: 'PQ05',
  },
  {
    id: 'PL13',
    section: 'planning',
    claim:
      'EU guidance recommends that all Member States initiate a national PQC transition strategy by the end of 2026 and coordinate their efforts at the EU level.',
    sources: ['EU-NIS-CG-Roadmap-v1.1'],
  },
  {
    id: 'PL14',
    section: 'planning',
    claim:
      'The EU roadmap guidance states that quantum-vulnerable public-key mechanisms are not to be used stand-alone after the end of 2030 for high-risk use cases, or after the end of 2035 for medium-risk use cases.',
    sources: ['EU-NIS-CG-Roadmap-v1.1'],
  },
  {
    id: 'FB1',
    section: 'fixed-and-business',
    claim:
      'For cable network operators, migration scale grows quickly because modern cable networks consist of thousands of distributed devices with varied capabilities and use cases.',
    sources: [],
    external: 'CableLabs-page',
  },
  {
    id: 'FB2',
    section: 'fixed-and-business',
    claim:
      "CableLabs' migration guide includes a segmentation phase that operators may use to organise, plan, and apply other migration phases across network areas with similar risk or technology profiles.",
    sources: [],
    external: 'CableLabs-page',
  },
  {
    id: 'FB3',
    section: 'fixed-and-business',
    claim:
      'For cable broadband networks, CableLabs is working with operator members and vendors to adopt NIST-standardised PQC algorithms in the DOCSIS security specification and public key infrastructure (PKI).',
    sources: [],
    external: 'CableLabs-page',
  },
  {
    id: 'FB4',
    section: 'fixed-and-business',
    claim:
      'Unlike PQC algorithms that run on existing hardware, quantum key distribution (QKD) uses quantum physics to distribute encryption keys and requires dedicated quantum channels in fibre networks.',
    sources: [],
    external: 'CableLabs-page',
  },
  {
    id: 'FB5',
    section: 'fixed-and-business',
    claim:
      'For business and carrier connectivity, Mplify defines the attributes, taxonomy, and use cases needed to describe, provision, and operate automated quantum-safe network services across Layer 1, Layer 2, Layer 3, and overlay environments.',
    sources: [],
    external: 'Mplify',
  },
  {
    id: 'FB6',
    section: 'fixed-and-business',
    claim:
      'Mplify works at the service layer, meaning it provides a common way to describe, set up, automate, and run quantum-safe network services across different technologies, vendors, and provider domains.',
    sources: [],
    external: 'Mplify',
  },
  {
    id: 'FB7',
    section: 'fixed-and-business',
    claim:
      'Instead of defining new cryptographic algorithms, which stay with standards bodies such as NIST and ETSI, Mplify focuses on how quantum-safe features are described and used at that service layer.',
    sources: [],
    external: 'Mplify',
  },
  {
    id: 'FB8',
    section: 'fixed-and-business',
    claim:
      'Mplify works with several ways of managing keys, including manual or automated key management, symmetric key orchestration (SKO), and QKD-based methods.',
    sources: [],
    external: 'Mplify',
  },
  {
    id: 'FB9',
    section: 'fixed-and-business',
    claim:
      'Its quantum-safe service attributes cover single-provider, multi-provider, and overlay deployments, along with PQC-based approaches, hybrid combinations such as PQC+QKD or PQC+SKO, and other provider-defined paths.',
    sources: [],
    external: 'Mplify',
  },
  {
    id: 'CO15',
    section: 'core',
    claim:
      'The 3GPP study conclusions list RFC 9964, which defines ML-DSA for JSON Object Signing and Encryption (JOSE), for the coming normative work.',
    sources: [],
    external: 'TR33703-8',
  },
  {
    id: 'RL15',
    section: 'radio-links',
    claim:
      'The IETF has approved the draft for ML-KEM in IKEv2, and it is waiting for publication as an RFC (status checked 29 December 2026).',
    sources: ['draft-ietf-ipsecme-ikev2-mlkem-09'],
  },
]
