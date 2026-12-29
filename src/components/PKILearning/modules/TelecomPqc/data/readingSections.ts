// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The eight reading sections. Each sentence lists the claims it rests on; the claims and their
 * sources are in ./sourceClaims.ts.
 */
export interface ReadingSentence {
  text: string
  claims: string[]
}
export interface ReadingBlock {
  heading: string
  sentences: ReadingSentence[]
  /** A table shown after the sentences of the block. */
  table?: 'gsma-series'
}
export interface ReadingSection {
  id: string
  title: string
  intro: string
  blocks: ReadingBlock[]
  takeaway: string
}

export const READING_SECTIONS: readonly ReadingSection[] = [
  {
    id: 'not-alone',
    title: 'Why operators cannot migrate alone',
    intro:
      'Moving a telecom network to post-quantum cryptography (PQC) involves more than updating internal systems. Operators also depend on roaming partners, standards bodies, vendors, and legacy equipment.',
    blocks: [
      {
        heading: 'Roaming partners and shared roadmaps',
        sentences: [
          {
            text: "A mobile operator's roaming security architecture depends on its roaming partners and may also involve intermediaries such as IP Packet Exchange (IPX) providers.",
            claims: ['NA1'],
          },
          {
            text: 'The GSM Association (GSMA) states that IPX signature public keys should be quantum-safe, so public key infrastructure (PKI) and certificate management protocols should consider migration.',
            claims: ['NA2'],
          },
          {
            text: 'Vendors, operators, and roaming partners need to develop transition roadmaps together to support migration planning and manage security risk.',
            claims: ['NA3'],
          },
        ],
      },
      {
        heading: 'Standards dependencies and rolling migration',
        sentences: [
          {
            text: 'GSMA is mapping its specifications to identify which ones use asymmetric cryptography directly. The mapping also shows which ones depend on standards bodies (3GPP, IETF, ETSI, and IEEE) that must update their standards first.',
            claims: ['NA4'],
          },
          {
            text: 'Because telecom is a roaming-dependent, multi-vendor industry, GSMA is developing guidelines so operators can migrate on a rolling basis without breaking interoperability.',
            claims: ['NA5'],
          },
          {
            text: 'GSMA notes that the transition will be smoother when operators, device makers, automotive original equipment manufacturers (OEMs), and standards bodies move together.',
            claims: ['NA10'],
          },
        ],
      },
      {
        heading: 'Vendor timelines and legacy systems',
        sentences: [
          {
            text: 'For each management interface, post-quantum protection will often arrive as part of a staged vendor roadmap rather than all at once.',
            claims: ['NA6'],
          },
          {
            text: 'Vendor support may also lag for specialist third-party tools because post-quantum support may not be a priority for a monitoring tool vendor.',
            claims: ['NA7'],
          },
          {
            text: 'Legacy systems are a major technical challenge because they contain components that do not support PQC and cannot be updated.',
            claims: ['NA8'],
          },
          {
            text: 'When legacy components cannot be updated, operators can consider alternative strategies to mitigate quantum risk using updatable components or tunneling data through a quantum-safe channel.',
            claims: ['NA9'],
          },
        ],
      },
    ],
    takeaway:
      'Telecom PQC migration depends on shared roadmaps with roaming partners, standards updates, and staged vendor delivery. Where legacy components cannot be updated, operators can consider alternative risk mitigation strategies such as quantum-safe tunneling.',
  },
  {
    id: 'who-publishes-what',
    title: 'Who publishes what',
    intro:
      'Several telecom and cybersecurity organizations publish advice, playbooks, and technical studies to support post-quantum cryptography (PQC) migration. Knowing which publications provide guidance and which are studies helps teams plan their next steps.',
    blocks: [
      {
        heading: 'GSMA guidance and the PQ series',
        sentences: [
          {
            text: 'The GSM Association (GSMA) Post-Quantum Telco Network (PQTN) Task Force strongly recommends that telecom operators and vendors prioritize migrating to PQC and cryptographic agility.',
            claims: ['WP1'],
          },
          {
            text: 'To support this work, the GSMA PQTN Task Force has released a series of documents offering telecom-specific transition advice.',
            claims: ['WP2'],
          },
        ],
        table: 'gsma-series',
      },
      {
        heading: 'Operator playbooks from ATIS and CableLabs',
        sentences: [
          {
            text: 'According to its public page, the Alliance for Telecommunications Industry Solutions (ATIS) playbook provides guidance on cryptographic inventory, Cryptographic Bills of Materials (CBOMs), risk assessment, migration prioritization, hybrid cryptography, trust infrastructure readiness, and vendor and inter-operator coordination.',
            claims: ['WP8'],
          },
          {
            text: 'ATIS also publishes a 3rd Generation Partnership Project (3GPP) 5G Architecture CBOM profile built on CycloneDX 1.7 and the ATIS telecom5g property taxonomy.',
            claims: ['WP9'],
          },
          {
            text: 'According to its public page, the CableLabs cryptographic migration guide covers how operators can migrate deployed cryptographic assets from discovery and inventory through prioritization and execution.',
            claims: ['WP10'],
          },
          {
            text: 'CableLabs is also working to adopt PQC in Data Over Cable Service Interface Specification (DOCSIS) cable broadband networks.',
            claims: ['WP11'],
          },
        ],
      },
      {
        heading: 'Standards studies and European recommendations',
        sentences: [
          {
            text: '3GPP Technical Report (TR) 33.703 is a study, not a standard, whose conclusions identify documents to consider for later normative work.',
            claims: ['WP7'],
          },
          {
            text: 'Its public page describes the O-RAN Alliance study on post-quantum cryptography as a study, not a standard. It is intended to aid migration to quantum-safe cryptography for the long-term security and resilience of O-RAN networks.',
            claims: ['WP12'],
          },
          {
            text: 'In line with European Union (EU) Member States recommendations, the European Union Agency for Cybersecurity (ENISA) recommends a risk-based approach. Here, information and communications technology (ICT) vendors invest in crypto agility so their cryptographic methods and systems can continuously adapt while staying secure.',
            claims: ['WP13'],
          },
        ],
      },
    ],
    takeaway:
      'GSMA, ATIS, CableLabs, and ENISA provide practical guidance and playbooks for telecom PQC migration and cryptographic agility. Meanwhile, 3GPP TR 33.703 and the O-RAN PQC study are studies rather than standards.',
  },
  {
    id: 'roaming',
    title: 'Roaming and interconnect',
    intro:
      'Roaming traffic crosses partner networks over signaling, media, and user-plane interfaces. This section outlines how those links are secured today and how operators can prioritize quantum-safe upgrades.',
    blocks: [
      {
        heading: 'N32 interconnect security',
        sentences: [
          {
            text: 'Between roaming partners, the Security Edge Protection Proxy (SEPP) uses the N32-c interface to establish a security context that secures the N32-f forwarding plane.',
            claims: ['RO1'],
          },
          {
            text: 'Without roaming intermediaries such as an IP Packet Exchange (IPX), SEPPs use Direct Transport Layer Security (TLS) mode for mutual authentication. They also negotiate cipher suites and key management for N32-f messages under agreed policies.',
            claims: ['RO2'],
          },
          {
            text: 'When roaming intermediaries such as an IPX sit between operators, a SEPP uses Protocol for N32 Interconnect Security (PRINS). In this mode, intermediaries may be allowed to modify application-layer messages under policy.',
            claims: ['RO3'],
          },
        ],
      },
      {
        heading: 'User-plane, Diameter, and voice links',
        sentences: [
          {
            text: 'Network Domain Security for IP (NDS/IP) can protect the N9 interface between a home User Plane Function (hUPF) and a visiting User Plane Function (vUPF). It uses X.509 certificates for mutual authentication with Internet Key Exchange version 2 (IKEv2) and Internet Protocol Security (IPsec) Encapsulated Security Payload (ESP).',
            claims: ['RO4'],
          },
          {
            text: "In a home-routed scenario, the 3rd Generation Partnership Project (3GPP) has no requirement to protect user-plane traffic over the S8 interface. That interface links an operator's Serving Gateway (SGW) to a roaming partner's Packet Data Network Gateway (PGW).",
            claims: ['RO5'],
          },
          {
            text: 'Diameter signaling messages between service providers lack default integrity or confidentiality protection. Operators therefore use IPsec or TLS under NDS/IP for hop-by-hop protection rather than end-to-end protection.',
            claims: ['RO6'],
          },
          {
            text: 'Voice over New Radio (VoNR) and Voice over Long-Term Evolution (VoLTE) roaming run through the IP Multimedia Subsystem (IMS). The IMS uses Session Initiation Protocol (SIP) for signaling and Real-time Transport Protocol (RTP) or Secure Real-time Transport Protocol (SRTP) for media transport.',
            claims: ['RO7'],
          },
        ],
      },
      {
        heading: 'Immediate quantum-safe priorities',
        sentences: [
          {
            text: 'To mitigate quantum risks, post-quantum cryptography (PQC) key encapsulation mechanisms such as Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) should be integrated into TLS sessions securing SIP and Diameter transport. Hybrid key exchange may provide a transitional safeguard.',
            claims: ['RO8'],
          },
          {
            text: 'In the GSM Association (GSMA) order of work for roaming, mitigating Harvest Now, Decrypt Later (HNDL) attacks is more immediate. Specifying quantum-safe key encapsulation such as ML-KEM in TLS 1.3 for N32 interfaces is therefore imperative.',
            claims: ['RO9'],
          },
          {
            text: 'IPX providers using TLS 1.3, IKEv2/IPsec, and JSON Web Encryption (JWE) must prioritize protection mechanisms such as ML-KEM for key establishment to mitigate HNDL attacks.',
            claims: ['RO10'],
          },
        ],
      },
      {
        heading: 'Phased migration and certificates',
        sentences: [
          {
            text: 'Based on their risk profile, operators may use PQC when available from vendors, or post-quantum and traditional (PQ/T) hybrid schemes. This applies to higher-risk roaming cases such as N32-c and other N32 links.',
            claims: ['RO11'],
          },
          {
            text: 'In PRINS mode, the threat to JSON Web Signature (JWS) digital signatures is not imminent. Migration to PQC signature schemes should therefore happen in phases.',
            claims: ['RO12'],
          },
          {
            text: 'During migration, operators may need to support both a new root certificate and a legacy root certificate at the same time.',
            claims: ['RO13'],
          },
        ],
      },
    ],
    takeaway:
      'For roaming, prioritize ML-KEM key establishment between SEPPs and between SEPPs and IPX providers against HNDL attacks, consider hybrid (PQ/T) schemes for higher-risk cases, phase in PQC signatures, and plan for dual root certificates during migration.',
  },
  {
    id: 'radio-links',
    title: 'Radio links to the core',
    intro:
      'Traffic between radio access networks and the core network often relies on encrypted tunnels. This section reviews quantum risks on these links, test results, and ongoing studies.',
    blocks: [
      {
        heading: 'How security gateways protect RAN links',
        sentences: [
          {
            text: 'Internet Protocol (IP) traffic between the radio access network (RAN) and the core network is vulnerable on unsecured or third-party networks. Even secured operator-owned transport links can be tapped.',
            claims: ['RL1'],
          },
          {
            text: 'Operators commonly deploy security gateways (SecGWs) between the RAN and core network functions, even though 3rd Generation Partnership Project (3GPP) standards do not mandate them.',
            claims: ['RL2'],
          },
          {
            text: 'The SecGW terminates Internet Protocol Security (IPsec) tunnels from base stations (gNodeBs) encapsulating the N2 and N3 interfaces. It then forwards those interfaces in cleartext to the Access and Mobility Management Function (AMF) and User Plane Function (UPF).',
            claims: ['RL3'],
          },
        ],
      },
      {
        heading: 'Quantum risks and GSMA guidelines',
        sentences: [
          {
            text: 'Quantum vulnerability on this link comes from using a non-quantum-safe public key protocol and traditional certificates issued through a Public Key Infrastructure (PKI).',
            claims: ['RL5'],
          },
          {
            text: 'GSM Association (GSMA) guidelines state that base station to SecGW links and management links for both base stations and SecGWs should be quantum-safe. Their PKI communications and certificates should also be quantum-safe.',
            claims: ['RL4'],
          },
        ],
      },
      {
        heading: 'GSMA PQ.06 performance test findings',
        sentences: [
          {
            text: 'To test maximum support and capabilities, GSMA PQ.06 verified Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM-1024) with seven additional key exchanges (ADDKEs). For general scenarios, ML-KEM-768 with one ADDKE may be recommended.',
            claims: ['RL6'],
          },
          {
            text: 'That test ran the key exchange as a deliberate maximum on one Internet Key Exchange security association (IKE SA). It used post-quantum cryptography (PQC) hybrid key negotiation with seven simulated additional ML-KEM-1024 algorithms. Average setup time rose from 140 milliseconds (ms) to 335 ms, adding about 195 ms.',
            claims: ['RL8'],
          },
          {
            text: 'Across 520 IKE SA links in the PQ.06 test environment, total setup time rose from 255 seconds to 269 seconds. The report treats this increase as not a significant change.',
            claims: ['RL7'],
          },
          {
            text: 'Those PQ.06 results have limits because they measure the tested system itself. Its own configuration and settings can affect the outcome rather than showing algorithm performance alone.',
            claims: ['RL9'],
          },
        ],
      },
      {
        heading: '3GPP IKEv2 and Open RAN studies',
        sentences: [
          {
            text: 'The 3GPP study conclusions on Internet Key Exchange Protocol Version 2 (IKEv2) are inputs to future normative work rather than standards. Participants agreed to consider Request for Comments (RFC) 9242 for IKEv2 intermediate exchanges.',
            claims: ['RL10'],
          },
          {
            text: 'The same 3GPP study conclusions also list RFC 9370 for multiple key exchanges in IKEv2 and RFC 7383 for IKEv2 message fragmentation.',
            claims: ['RL11'],
          },
          {
            text: 'For post-quantum key exchange itself, the 3GPP study lists the Internet Engineering Task Force (IETF) draft draft-ietf-ipsecme-ikev2-mlkem for hybrid key exchange with ML-KEM in IKEv2. The IETF has approved this draft, and it is waiting for publication as an RFC.',
            claims: ['RL12', 'RL15'],
          },
          {
            text: 'GSMA notes that its base station to SecGW guidelines can also apply to SecGWs securing the F1 interface in Open RAN architectures. That interface connects distributed units (DUs) and centralized units (CUs).',
            claims: ['RL13'],
          },
          {
            text: 'The O-RAN Alliance also has a study on this topic. It is a study, not a standard.',
            claims: ['RL14'],
          },
        ],
      },
    ],
    takeaway:
      'Base station to SecGW links and their management and PKI connections should become quantum-safe. PQ.06 reports results from one tested system, whose configuration may affect the outcome; the cited 3GPP IKEv2 and O-RAN work is at the study stage.',
  },
  {
    id: 'core',
    title: 'Core network and operations',
    intro:
      'The fifth-generation (5G) core connects control functions, software platforms, lawful interception systems, and management interfaces. Moving these core components to post-quantum cryptography (PQC) involves updating several layers over time.',
    blocks: [
      {
        heading: 'Service-based architecture and token authorization',
        sentences: [
          {
            text: "In the 5G core's service-based architecture (SBA), control plane network functions let other authorized network functions access their services.",
            claims: ['CO1'],
          },
          {
            text: 'In the October 2024 GSMA guide, all mandatory and recommended Transport Layer Security (TLS) cipher suites use Elliptic Curve Diffie-Hellman Ephemeral (ECDHE) or Diffie-Hellman Ephemeral (DHE) for key agreement. This allows an adversary to record traffic and decrypt sensitive data later.',
            claims: ['CO2'],
          },
          {
            text: 'Within the SBA, network components using a hybrid key exchange approach must stay compatible with components that are not hybrid-aware.',
            claims: ['CO3'],
          },
          {
            text: 'In 3rd Generation Partnership Project (3GPP) study conclusions rather than finalized standards, it is agreed to consider Request for Comments (RFC) 9954 for hybrid key exchange in TLS 1.3 for future normative work.',
            claims: ['CO4'],
          },
          {
            text: 'To authorize core requests, a producer network function serves a consumer network function using an access token from the Network Repository Function (NRF), which acts as the authorization server.',
            claims: ['CO5'],
          },
          {
            text: 'The signature algorithm used in these authorization tokens, such as Elliptic Curve Digital Signature Algorithm (ECDSA), will need to be replaced with a quantum-safe algorithm such as Module-Lattice-Based Digital Signature Algorithm (ML-DSA). For future normative work, the 3GPP study conclusions list RFC 9964, which defines ML-DSA for JSON Object Signing and Encryption (JOSE), the token format family.',
            claims: ['CO6', 'CO15'],
          },
        ],
      },
      {
        heading: 'Virtualized and cloud-native software signing',
        sentences: [
          {
            text: "GSMA's October 2024 guide says that the initial focus was on Virtualized Network Functions (VNFs) running on infrastructure managers such as OpenStack and VMware. According to the guide, the industry is now moving to Cloud-native Network Functions (CNFs) on container platforms such as Kubernetes.",
            claims: ['CO7'],
          },
          {
            text: "Tools such as Cosign sign and verify these software images so operators know the software's origin and confirm it has not been tampered with.",
            claims: ['CO8'],
          },
          {
            text: 'These signing tools rely on established cryptographic schemes, and the October 2024 guide names RSA, ECDSA, and Ed25519 for Cosign.',
            claims: ['CO9'],
          },
        ],
      },
      {
        heading: 'Lawful interception interfaces',
        sentences: [
          {
            text: "For lawful interception, a Law Enforcement Monitoring Facility (LEMF) serves Law Enforcement Agencies (LEAs) by sending requests to the operator's Lawful Intercept Management Function or System (LIMF/LIMS) and receiving data back.",
            claims: ['CO10'],
          },
          {
            text: "Making lawful interception systems quantum-safe first requires updating the warrant and handover interfaces between the LEMF and the operator's LIMF.",
            claims: ['CO11'],
          },
          {
            text: "Because the LEMF sits outside the operator's control, there may be a period of time when the LEMF does not support PQC.",
            claims: ['CO12'],
          },
        ],
      },
      {
        heading: 'Core network management interfaces',
        sentences: [
          {
            text: 'Core network nodes such as switches, routers, and security gateways generally protect their management interfaces using classical cryptography.',
            claims: ['CO13'],
          },
          {
            text: 'Post-quantum protection for management interfaces will often arrive on a staged vendor roadmap rather than all at once, so Hypertext Transfer Protocol Secure (HTTPS) interfaces may gain support before Secure Shell (SSH) interfaces.',
            claims: ['CO14'],
          },
        ],
      },
    ],
    takeaway:
      'Securing the 5G core requires upgrading key exchange, authorization tokens, software signing, lawful interception interfaces, and management interfaces. Because external systems and vendor roadmaps move at different speeds, hybrid compatibility and staged updates will be needed.',
  },
  {
    id: 'certificates-esim',
    title: 'Certificates and remote SIM',
    intro:
      'Operators use digital certificates to protect roaming links and rely on Remote Subscriber Identity Module (SIM) Provisioning (RSP) for device profiles. Moving both areas to post-quantum cryptography (PQC) involves trust frameworks, international specifications, and hardware constraints.',
    blocks: [
      {
        heading: 'Roaming certificates and trust infrastructure',
        sentences: [
          {
            text: 'Roaming interfaces between operators are protected with Transport Layer Security (TLS) 1.3 or Internet Protocol Security (IPsec) using X.509 certificates for mutual authentication.',
            claims: ['CE1'],
          },
          {
            text: 'Building the roaming trust framework takes time, so immediate work must be carried out on the Public Key Infrastructure (PKI) for authentication and authorization.',
            claims: ['CE2'],
          },
          {
            text: 'Roaming entities must gain quantum-safe certificates, such as Module-Lattice-Based Digital Signature Algorithm (ML-DSA) certificates, along with matching signature generation and verification capabilities.',
            claims: ['CE3'],
          },
          {
            text: 'In a hybrid environment, certificate lifecycle management must include certificates for both ML-DSA and traditional algorithms such as Elliptic Curve Digital Signature Algorithm (ECDSA) and Elliptic Curve Diffie-Hellman (ECDH).',
            claims: ['CE4'],
          },
          {
            text: 'In June 2025, GSMA said that post-quantum capabilities for Certificate Revocation Lists (CRLs) and the Online Certificate Status Protocol (OCSP) must also be developed and standardized.',
            claims: ['CE5'],
          },
          {
            text: 'IETF has since published standards for post-quantum signatures on CRLs, including RFC 9881 for ML-DSA (October 2025) and RFC 9909 for SLH-DSA (December 2025).',
            claims: ['CE16'],
          },
          {
            text: 'In study conclusions rather than finalized standards, it is agreed to consider Internet Engineering Task Force (IETF) Request for Comments (RFC) 9802 for hash-based signatures and IETF RFC 9881 for ML-DSA in normative PKI certificate work.',
            claims: ['CE6'],
          },
        ],
      },
      {
        heading: 'Remote SIM Provisioning risks and standards',
        sentences: [
          {
            text: 'In RSP, a leaked profile remains a problem even after a device is discarded because it allows decrypting all data the device sent and received during its lifespan.',
            claims: ['CE7'],
          },
          {
            text: 'When GSMA (the GSM Association) published its guide in October 2024, the then-current SGP.02, SGP.22, and SGP.32 RSP specifications used Diffie-Hellman for key exchange.',
            claims: ['CE8'],
          },
          {
            text: 'Differences among national recommendations create a significant problem for worldwide RSP specifications.',
            claims: ['CE9'],
          },
        ],
      },
      {
        heading: 'Hardware limits and phased migration options',
        sentences: [
          {
            text: 'For some deployed embedded SIM (eSIM) chips, known as embedded Universal Integrated Circuit Cards (eUICCs), a software update alone might not make them PQC-compatible, preventing a full PQC transition.',
            claims: ['CE10'],
          },
          {
            text: 'Where an eUICC cannot be updated, operators and vendors could still retain relevant security properties by relying on the security of the other provisioning channels.',
            claims: ['CE11'],
          },
          {
            text: "In an estimate supplied by Thales in GSMA's October 2024 guide, a full post-quantum shift is expected to increase RSP timings by 50 to 75%, driven mostly by certificates and signatures.",
            claims: ['CE12'],
          },
          {
            text: 'As one option rather than a decision, the guide describes a phased transition that upgrades key exchange and encryption first and postpones digital signature migration to a second phase based on quantum computing advances.',
            claims: ['CE13'],
          },
        ],
      },
      {
        heading: 'Device testing and operator oversight',
        sentences: [
          {
            text: 'Because server performance assumptions do not carry over to constrained devices, GSMA and its members are already testing Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) and ML-DSA on real network elements, including SIM cards and low-end smart meters.',
            claims: ['CE14'],
          },
          {
            text: 'Although operators do not run RSP directly, they should check that RSP security matches their own networks because profiles carry keys used inside operator networks.',
            claims: ['CE15'],
          },
        ],
      },
    ],
    takeaway:
      'Operators must start building quantum-safe roaming PKI immediately while tracking how RSP addresses hardware limits and timing increases. Even without running RSP directly, operators should check that its security matches their own networks.',
  },
  {
    id: 'planning',
    title: 'Planning the migration',
    intro:
      'Moving telecom networks to post-quantum cryptography (PQC) requires a clear plan because operators cannot update every asset at once. This section explains how to set priorities, map cryptographic assets, and coordinate transition roadmaps.',
    blocks: [
      {
        heading: 'Setting migration priorities',
        sentences: [
          {
            text: 'Building an inventory of vulnerable assets comes first, followed by prioritizing security systems, because protecting every asset will likely be neither required nor possible.',
            claims: ['PL1'],
          },
          {
            text: 'The GSM Association (GSMA) does not set this order itself, leaving risk owners such as telecom network operators to prioritize actions by business priority.',
            claims: ['PL2'],
          },
          {
            text: 'Prioritization criteria include how critical a system is, measured by the consequences of a successful attack, and which security properties it provides.',
            claims: ['PL3'],
          },
          {
            text: 'Update time also matters, as protecting update mechanisms such as firmware updates may be more urgent than migrating encryption if they take longer to change.',
            claims: ['PL4'],
          },
          {
            text: 'Risk owners also weigh how exposed a system is to attacks, such as an internal server compared with internet-connected servers.',
            claims: ['PL5'],
          },
          {
            text: 'Transition priorities may also shift if data can be hidden temporarily to delay updates, or due to recommendations or requirements from regulators such as cybersecurity agencies.',
            claims: ['PL6'],
          },
        ],
      },
      {
        heading: 'Handling legacy systems and equipment',
        sentences: [
          {
            text: 'When legacy components cannot be updated for PQC, operators can consider mitigating quantum risks through updatable components or by tunneling data over a quantum-safe channel.',
            claims: ['PL7'],
          },
          {
            text: 'On network equipment, vendor support will be necessary for post-quantum protocols on each management interface, and protection will often not arrive all at once.',
            claims: ['PL8'],
          },
        ],
      },
      {
        heading: 'Mapping cryptographic assets',
        sentences: [
          {
            text: 'A Crypto Bill of Materials (CBOM) maps where cryptographic assets are used across a network or product, forming the foundation for a systematic migration plan.',
            claims: ['PL9'],
          },
          {
            text: 'In the Alliance for Telecommunications Industry Solutions (ATIS) fifth-generation (5G) CBOM profile, a vendor CBOM lists supported cryptography, which must not be treated as enabled, negotiated, or active.',
            claims: ['PL10'],
          },
          {
            text: 'By contrast, a deployed CBOM records the cryptographic state of a specific deployment, marking only values that meet the effective-state definition as effective.',
            claims: ['PL11'],
          },
        ],
      },
      {
        heading: 'Coordinating roadmaps and timelines',
        sentences: [
          {
            text: 'Vendors, operators, and roaming partners need to jointly develop transition roadmaps to assist migration planning and manage security risk during migration.',
            claims: ['PL12'],
          },
          {
            text: 'European Union (EU) guidance recommends that all Member States initiate a national PQC transition strategy by the end of 2026 and coordinate at the EU level.',
            claims: ['PL13'],
          },
          {
            text: 'EU roadmap guidance states that quantum-vulnerable public-key mechanisms are not to be used stand-alone after the end of 2030 for high-risk use cases, or after the end of 2035 for medium-risk use cases.',
            claims: ['PL14'],
          },
        ],
      },
    ],
    takeaway:
      'A practical PQC migration starts with an asset inventory, risk-based priorities, and accurate CBOMs that separate vendor support from deployed state. Operators, vendors, and roaming partners also need joint roadmaps that account for legacy equipment, vendor timelines, and EU guidance.',
  },
  {
    id: 'fixed-and-business',
    title: 'Cable and business services',
    intro:
      'Cable broadband networks and carrier connectivity services face distinct migration needs when adopting post-quantum cryptography (PQC). This section covers CableLabs work on cable networks and Mplify work on quantum-safe network services.',
    blocks: [
      {
        heading: 'Migrating cable broadband networks',
        sentences: [
          {
            text: 'For cable network operators, migration scale grows quickly because modern cable networks contain thousands of distributed devices with varied capabilities and use cases.',
            claims: ['FB1'],
          },
          {
            text: 'The CableLabs migration guide includes a segmentation phase that operators may use to organize, plan, and apply other migration phases across network areas with similar risk or technology profiles.',
            claims: ['FB2'],
          },
          {
            text: 'CableLabs is working with operator members and vendors to adopt PQC algorithms standardized by the National Institute of Standards and Technology (NIST) in the Data Over Cable Service Interface Specification (DOCSIS) security specification and public key infrastructure (PKI).',
            claims: ['FB3'],
          },
          {
            text: 'CableLabs explains that PQC uses new mathematical algorithms that run on existing hardware. By contrast, quantum key distribution (QKD) uses quantum physics to distribute encryption keys and requires dedicated quantum channels in fiber networks.',
            claims: ['FB4'],
          },
        ],
      },
      {
        heading: 'Defining quantum-safe carrier services',
        sentences: [
          {
            text: 'For business and carrier connectivity, Mplify defines the attributes, taxonomy, and use cases to describe, provision, and operate automated quantum-safe network services across Layer 1, Layer 2, Layer 3, and overlay environments.',
            claims: ['FB5'],
          },
          {
            text: 'Mplify operates at the service layer, giving providers a common way to describe, set up, automate, and run quantum-safe network services across different technologies, vendors, and provider domains.',
            claims: ['FB6'],
          },
          {
            text: 'Mplify focuses on how quantum-safe features are described and used at the service layer, leaving new cryptographic algorithms to standards bodies such as NIST and the European Telecommunications Standards Institute (ETSI).',
            claims: ['FB7'],
          },
        ],
      },
      {
        heading: 'Supporting diverse keys and deployments',
        sentences: [
          {
            text: 'Mplify supports several key-management methods, including manual or automated key management, symmetric key orchestration (SKO), and QKD-based approaches.',
            claims: ['FB8'],
          },
          {
            text: 'Its quantum-safe service attributes cover single-provider, multi-provider, and overlay deployments, alongside PQC-based options, hybrid combinations such as PQC+QKD or PQC+SKO, and other provider-defined paths.',
            claims: ['FB9'],
          },
        ],
      },
    ],
    takeaway:
      'Cable operators can use segmentation to plan migration across thousands of devices, while CableLabs works to adopt NIST-standardized PQC in DOCSIS security and PKI. For carrier connectivity, Mplify defines service-layer attributes that support multiple key-management methods, hybrid combinations, and deployment models.',
  },
]
