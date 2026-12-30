---
module_id: telecom-pqc
title: Telecom Industry PQC
track: Industries
difficulty: intermediate
duration: 60 min
workshop_steps: 4
---

# Telecom Industry PQC

Learn how telecom operators plan a rolling post-quantum cryptography (PQC) migration across roaming links, base station security gateways, core networks, and vendor roadmaps.

## Topics Covered

### Why operators cannot migrate alone

Moving a telecom network to post-quantum cryptography (PQC) involves more than updating internal systems. Operators also depend on roaming partners, standards bodies, vendors, and legacy equipment.

- A mobile operator's roaming security architecture depends on its roaming partners and may also involve intermediaries such as IP Packet Exchange (IPX) providers.
- The GSM Association (GSMA) states that IPX signature public keys should be quantum-safe, so public key infrastructure (PKI) and certificate management protocols should consider migration.
- Vendors, operators, and roaming partners need to develop transition roadmaps together to support migration planning and manage security risk.
- GSMA is mapping its specifications to identify which ones use asymmetric cryptography directly. The mapping also shows which ones depend on standards bodies (3GPP, IETF, ETSI, and IEEE) that must update their standards first.
- Because telecom is a roaming-dependent, multi-vendor industry, GSMA is developing guidelines so operators can migrate on a rolling basis without breaking interoperability.
- GSMA notes that the transition will be smoother when operators, device makers, automotive original equipment manufacturers (OEMs), and standards bodies move together.
- For each management interface, post-quantum protection will often arrive as part of a staged vendor roadmap rather than all at once.
- Vendor support may also lag for specialist third-party tools because post-quantum support may not be a priority for a monitoring tool vendor.
- Legacy systems are a major technical challenge because they contain components that do not support PQC and cannot be updated.
- When legacy components cannot be updated, operators can consider alternative strategies to mitigate quantum risk using updatable components or tunneling data through a quantum-safe channel.

### Who publishes what

Several telecom and cybersecurity organizations publish advice, playbooks, and technical studies to support post-quantum cryptography (PQC) migration. Knowing which publications provide guidance and which are studies helps teams plan their next steps.

- The GSM Association (GSMA) Post-Quantum Telco Network (PQTN) Task Force strongly recommends that telecom operators and vendors prioritize migrating to PQC and cryptographic agility.
- To support this work, the GSMA PQTN Task Force has released a series of documents offering telecom-specific transition advice.
- In the GSMA Post-Quantum (PQ) series, PQ.01 is a February 2023 telco network impact assessment whitepaper, and PQ.02 provides September 2023 guidelines for telecom quantum risk management.
- GSMA PQ.03 provides guidelines for telecom use cases from October 2024, while PQ.04 covers PQC in the Internet of Things (IoT) ecosystem from February 2025.
- GSMA PQ.05 covers quantum-safe cryptography for fourth-generation (4G) and fifth-generation (5G) roaming from June 2025, while PQ.06 covers hybrid key exchange implementation and prototype verification from May 2026.
- GSMA PQ.07 addresses PQC for non-terrestrial networks from February 2026, and PQ.08 is an October 2026 impact assessment of PQC for automotive.
- According to its public page, the Alliance for Telecommunications Industry Solutions (ATIS) playbook provides guidance on cryptographic inventory, Cryptographic Bills of Materials (CBOMs), risk assessment, migration prioritization, hybrid cryptography, trust infrastructure readiness, and vendor and inter-operator coordination.
- ATIS also publishes a 3rd Generation Partnership Project (3GPP) 5G Architecture CBOM profile built on CycloneDX 1.7 and the ATIS telecom5g property taxonomy.
- According to its public page, the CableLabs cryptographic migration guide covers how operators can migrate deployed cryptographic assets from discovery and inventory through prioritization and execution.
- CableLabs is also working to adopt PQC in Data Over Cable Service Interface Specification (DOCSIS) cable broadband networks.
- 3GPP Technical Report (TR) 33.703 is a study, not a standard, whose conclusions identify documents to consider for later normative work.
- Its public page describes the O-RAN Alliance study on post-quantum cryptography as a study, not a standard. It is intended to aid migration to quantum-safe cryptography for the long-term security and resilience of O-RAN networks.
- In line with European Union (EU) Member States recommendations, the European Union Agency for Cybersecurity (ENISA) recommends a risk-based approach. Here, information and communications technology (ICT) vendors invest in crypto agility so their cryptographic methods and systems can continuously adapt while staying secure.

### Roaming and interconnect

Roaming traffic crosses partner networks over signaling, media, and user-plane interfaces. This section outlines how those links are secured today and how operators can prioritize quantum-safe upgrades.

- Between roaming partners, the Security Edge Protection Proxy (SEPP) uses the N32-c interface to establish a security context that secures the N32-f forwarding plane.
- Without roaming intermediaries such as an IP Packet Exchange (IPX), SEPPs use Direct Transport Layer Security (TLS) mode for mutual authentication. They also negotiate cipher suites and key management for N32-f messages under agreed policies.
- When roaming intermediaries such as an IPX sit between operators, a SEPP uses Protocol for N32 Interconnect Security (PRINS). In this mode, intermediaries may be allowed to modify application-layer messages under policy.
- Network Domain Security for IP (NDS/IP) can protect the N9 interface between a home User Plane Function (hUPF) and a visiting User Plane Function (vUPF). It uses X.509 certificates for mutual authentication with Internet Key Exchange version 2 (IKEv2) and Internet Protocol Security (IPsec) Encapsulated Security Payload (ESP).
- In a home-routed scenario, the 3rd Generation Partnership Project (3GPP) has no requirement to protect user-plane traffic over the S8 interface. That interface links an operator's Serving Gateway (SGW) to a roaming partner's Packet Data Network Gateway (PGW).
- Diameter signaling messages between service providers lack default integrity or confidentiality protection. Operators therefore use IPsec or TLS under NDS/IP for hop-by-hop protection rather than end-to-end protection.
- Voice over New Radio (VoNR) and Voice over Long-Term Evolution (VoLTE) roaming run through the IP Multimedia Subsystem (IMS). The IMS uses Session Initiation Protocol (SIP) for signaling and Real-time Transport Protocol (RTP) or Secure Real-time Transport Protocol (SRTP) for media transport.
- To mitigate quantum risks, post-quantum cryptography (PQC) key encapsulation mechanisms such as Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) should be integrated into TLS sessions securing SIP and Diameter transport. Hybrid key exchange may provide a transitional safeguard.
- In the GSM Association (GSMA) order of work for roaming, mitigating Harvest Now, Decrypt Later (HNDL) attacks is more immediate. Specifying quantum-safe key encapsulation such as ML-KEM in TLS 1.3 for N32 interfaces is therefore imperative.
- IPX providers using TLS 1.3, IKEv2/IPsec, and JSON Web Encryption (JWE) must prioritize protection mechanisms such as ML-KEM for key establishment to mitigate HNDL attacks.
- Based on their risk profile, operators may use PQC when available from vendors, or post-quantum and traditional (PQ/T) hybrid schemes. This applies to higher-risk roaming cases such as N32-c and other N32 links.
- In PRINS mode, the threat to JSON Web Signature (JWS) digital signatures is not imminent. Migration to PQC signature schemes should therefore happen in phases.
- During migration, operators may need to support both a new root certificate and a legacy root certificate at the same time.

### Radio links to the core

Traffic between radio access networks and the core network often relies on encrypted tunnels. This section reviews quantum risks on these links, test results, and ongoing studies.

- Internet Protocol (IP) traffic between the radio access network (RAN) and the core network is vulnerable on unsecured or third-party networks. Even secured operator-owned transport links can be tapped.
- Operators commonly deploy security gateways (SecGWs) between the RAN and core network functions, even though 3rd Generation Partnership Project (3GPP) standards do not mandate them.
- The SecGW terminates Internet Protocol Security (IPsec) tunnels from base stations (gNodeBs) encapsulating the N2 and N3 interfaces. It then forwards those interfaces in cleartext to the Access and Mobility Management Function (AMF) and User Plane Function (UPF).
- Quantum vulnerability on this link comes from using a non-quantum-safe public key protocol and traditional certificates issued through a Public Key Infrastructure (PKI).
- GSM Association (GSMA) guidelines state that base station to SecGW links and management links for both base stations and SecGWs should be quantum-safe. Their PKI communications and certificates should also be quantum-safe.
- To test maximum support and capabilities, GSMA PQ.06 verified Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM-1024) with seven additional key exchanges (ADDKEs). For general scenarios, ML-KEM-768 with one ADDKE may be recommended.
- That test ran the key exchange as a deliberate maximum on one Internet Key Exchange security association (IKE SA). It used post-quantum cryptography (PQC) hybrid key negotiation with seven simulated additional ML-KEM-1024 algorithms. Average setup time rose from 140 milliseconds (ms) to 335 ms, adding about 195 ms.
- Across 520 IKE SA links in the PQ.06 test environment, total setup time rose from 255 seconds to 269 seconds. The report treats this increase as not a significant change.
- Those PQ.06 results have limits because they measure the tested system itself. Its own configuration and settings can affect the outcome rather than showing algorithm performance alone.
- The 3GPP study conclusions on Internet Key Exchange Protocol Version 2 (IKEv2) are inputs to future normative work rather than standards. Participants agreed to consider Request for Comments (RFC) 9242 for IKEv2 intermediate exchanges.
- The same 3GPP study conclusions also list RFC 9370 for multiple key exchanges in IKEv2 and RFC 7383 for IKEv2 message fragmentation.
- For post-quantum key exchange itself, the 3GPP study lists the Internet Engineering Task Force (IETF) draft draft-ietf-ipsecme-ikev2-mlkem for hybrid key exchange with ML-KEM in IKEv2. The IETF has approved this draft, and it is waiting for publication as an RFC.
- GSMA notes that its base station to SecGW guidelines can also apply to SecGWs securing the F1 interface in Open RAN architectures. That interface connects distributed units (DUs) and centralized units (CUs).
- The O-RAN Alliance also has a study on this topic. It is a study, not a standard.

### Core network and operations

The fifth-generation (5G) core connects control functions, software platforms, lawful interception systems, and management interfaces. Moving these core components to post-quantum cryptography (PQC) involves updating several layers over time.

- In the 5G core's service-based architecture (SBA), control plane network functions let other authorized network functions access their services.
- In the October 2024 GSMA guide, all mandatory and recommended Transport Layer Security (TLS) cipher suites use Elliptic Curve Diffie-Hellman Ephemeral (ECDHE) or Diffie-Hellman Ephemeral (DHE) for key agreement. This allows an adversary to record traffic and decrypt sensitive data later.
- Within the SBA, network components using a hybrid key exchange approach must stay compatible with components that are not hybrid-aware.
- In 3rd Generation Partnership Project (3GPP) study conclusions rather than finalized standards, it is agreed to consider Request for Comments (RFC) 9954 for hybrid key exchange in TLS 1.3 for future normative work.
- To authorize core requests, a producer network function serves a consumer network function using an access token from the Network Repository Function (NRF), which acts as the authorization server.
- The signature algorithm used in these authorization tokens, such as Elliptic Curve Digital Signature Algorithm (ECDSA), will need to be replaced with a quantum-safe algorithm such as Module-Lattice-Based Digital Signature Algorithm (ML-DSA). For future normative work, the 3GPP study conclusions list RFC 9964, which defines ML-DSA for JSON Object Signing and Encryption (JOSE), the token format family.
- GSMA's October 2024 guide says that the initial focus was on Virtualized Network Functions (VNFs) running on infrastructure managers such as OpenStack and VMware. According to the guide, the industry is now moving to Cloud-native Network Functions (CNFs) on container platforms such as Kubernetes.
- Tools such as Cosign sign and verify these software images so operators know the software's origin and confirm it has not been tampered with.
- These signing tools rely on established cryptographic schemes, and the October 2024 guide names RSA, ECDSA, and Ed25519 for Cosign.
- For lawful interception, a Law Enforcement Monitoring Facility (LEMF) serves Law Enforcement Agencies (LEAs) by sending requests to the operator's Lawful Intercept Management Function or System (LIMF/LIMS) and receiving data back.
- Making lawful interception systems quantum-safe first requires updating the warrant and handover interfaces between the LEMF and the operator's LIMF.
- Because the LEMF sits outside the operator's control, there may be a period of time when the LEMF does not support PQC.
- Core network nodes such as switches, routers, and security gateways generally protect their management interfaces using classical cryptography.
- Post-quantum protection for management interfaces will often arrive on a staged vendor roadmap rather than all at once, so Hypertext Transfer Protocol Secure (HTTPS) interfaces may gain support before Secure Shell (SSH) interfaces.

### Certificates and remote SIM

Operators use digital certificates to protect roaming links and rely on Remote Subscriber Identity Module (SIM) Provisioning (RSP) for device profiles. Moving both areas to post-quantum cryptography (PQC) involves trust frameworks, international specifications, and hardware constraints.

- Roaming interfaces between operators are protected with Transport Layer Security (TLS) 1.3 or Internet Protocol Security (IPsec) using X.509 certificates for mutual authentication.
- Building the roaming trust framework takes time, so immediate work must be carried out on the Public Key Infrastructure (PKI) for authentication and authorization.
- Roaming entities must gain quantum-safe certificates, such as Module-Lattice-Based Digital Signature Algorithm (ML-DSA) certificates, along with matching signature generation and verification capabilities.
- In a hybrid environment, certificate lifecycle management must include certificates for both ML-DSA and traditional algorithms such as Elliptic Curve Digital Signature Algorithm (ECDSA) and Elliptic Curve Diffie-Hellman (ECDH).
- In June 2025, GSMA said that post-quantum capabilities for Certificate Revocation Lists (CRLs) and the Online Certificate Status Protocol (OCSP) must also be developed and standardized.
- IETF has since published standards for post-quantum signatures on CRLs, including RFC 9881 for ML-DSA (October 2025) and RFC 9909 for SLH-DSA (December 2025).
- In study conclusions rather than finalized standards, it is agreed to consider Internet Engineering Task Force (IETF) Request for Comments (RFC) 9802 for hash-based signatures and IETF RFC 9881 for ML-DSA in normative PKI certificate work.
- In RSP, a leaked profile remains a problem even after a device is discarded because it allows decrypting all data the device sent and received during its lifespan.
- When GSMA (the GSM Association) published its guide in October 2024, the then-current SGP.02, SGP.22, and SGP.32 RSP specifications used Diffie-Hellman for key exchange.
- Differences among national recommendations create a significant problem for worldwide RSP specifications.
- For some deployed embedded SIM (eSIM) chips, known as embedded Universal Integrated Circuit Cards (eUICCs), a software update alone might not make them PQC-compatible, preventing a full PQC transition.
- Where an eUICC cannot be updated, operators and vendors could still retain relevant security properties by relying on the security of the other provisioning channels.
- In an estimate supplied by Thales in GSMA's October 2024 guide, a full post-quantum shift is expected to increase RSP timings by 50 to 75%, driven mostly by certificates and signatures.
- As one option rather than a decision, the guide describes a phased transition that upgrades key exchange and encryption first and postpones digital signature migration to a second phase based on quantum computing advances.
- Because server performance assumptions do not carry over to constrained devices, GSMA and its members are already testing Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) and ML-DSA on real network elements, including SIM cards and low-end smart meters.
- Although operators do not run RSP directly, they should check that RSP security matches their own networks because profiles carry keys used inside operator networks.

### Planning the migration

Moving telecom networks to post-quantum cryptography (PQC) requires a clear plan because operators cannot update every asset at once. This section explains how to set priorities, map cryptographic assets, and coordinate transition roadmaps.

- Building an inventory of vulnerable assets comes first, followed by prioritizing security systems, because protecting every asset will likely be neither required nor possible.
- The GSM Association (GSMA) does not set this order itself, leaving risk owners such as telecom network operators to prioritize actions by business priority.
- Prioritization criteria include how critical a system is, measured by the consequences of a successful attack, and which security properties it provides.
- Update time also matters, as protecting update mechanisms such as firmware updates may be more urgent than migrating encryption if they take longer to change.
- Risk owners also weigh how exposed a system is to attacks, such as an internal server compared with internet-connected servers.
- Transition priorities may also shift if data can be hidden temporarily to delay updates, or due to recommendations or requirements from regulators such as cybersecurity agencies.
- When legacy components cannot be updated for PQC, operators can consider mitigating quantum risks through updatable components or by tunneling data over a quantum-safe channel.
- On network equipment, vendor support will be necessary for post-quantum protocols on each management interface, and protection will often not arrive all at once.
- A Crypto Bill of Materials (CBOM) maps where cryptographic assets are used across a network or product, forming the foundation for a systematic migration plan.
- In the Alliance for Telecommunications Industry Solutions (ATIS) fifth-generation (5G) CBOM profile, a vendor CBOM lists supported cryptography, which must not be treated as enabled, negotiated, or active.
- By contrast, a deployed CBOM records the cryptographic state of a specific deployment, marking only values that meet the effective-state definition as effective.
- Vendors, operators, and roaming partners need to jointly develop transition roadmaps to assist migration planning and manage security risk during migration.
- European Union (EU) guidance recommends that all Member States initiate a national PQC transition strategy by the end of 2026 and coordinate at the EU level.
- EU roadmap guidance states that quantum-vulnerable public-key mechanisms are not to be used stand-alone after the end of 2030 for high-risk use cases, or after the end of 2035 for medium-risk use cases.

### Cable and business services

Cable broadband networks and carrier connectivity services face distinct migration needs when adopting post-quantum cryptography (PQC). This section covers CableLabs work on cable networks and Mplify work on quantum-safe network services.

- For cable network operators, migration scale grows quickly because modern cable networks contain thousands of distributed devices with varied capabilities and use cases.
- The CableLabs migration guide includes a segmentation phase that operators may use to organize, plan, and apply other migration phases across network areas with similar risk or technology profiles.
- CableLabs is working with operator members and vendors to adopt PQC algorithms standardized by the National Institute of Standards and Technology (NIST) in the Data Over Cable Service Interface Specification (DOCSIS) security specification and public key infrastructure (PKI).
- CableLabs explains that PQC uses new mathematical algorithms that run on existing hardware. By contrast, quantum key distribution (QKD) uses quantum physics to distribute encryption keys and requires dedicated quantum channels in fiber networks.
- For business and carrier connectivity, Mplify defines the attributes, taxonomy, and use cases to describe, provision, and operate automated quantum-safe network services across Layer 1, Layer 2, Layer 3, and overlay environments.
- Mplify operates at the service layer, giving providers a common way to describe, set up, automate, and run quantum-safe network services across different technologies, vendors, and provider domains.
- Mplify focuses on how quantum-safe features are described and used at the service layer, leaving new cryptographic algorithms to standards bodies such as NIST and the European Telecommunications Standards Institute (ETSI).
- Mplify supports several key-management methods, including manual or automated key management, symmetric key orchestration (SKO), and QKD-based approaches.
- Its quantum-safe service attributes cover single-provider, multi-provider, and overlay deployments, alongside PQC-based options, hybrid combinations such as PQC+QKD or PQC+SKO, and other provider-defined paths.

## Workshop Steps

1. **Roaming Partner Planner**: choose a policy for five fictional roaming partners and see which traffic can still be recorded now and decrypted later.
2. **Read the Test Result**: judge what the published GSMA PQ.06 figures show and what an operator must test itself.
3. **Operator Priority Board**: place eight operator systems using GSMA's six criteria.
4. **Vendor Evidence Checklist**: turn a vague vendor claim into eight telecom questions.
