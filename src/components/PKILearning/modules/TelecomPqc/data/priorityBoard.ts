// SPDX-License-Identifier: AGPL-3.0-only
/** Eight kinds of operator systems to place on the priority board, with GSMA's criteria. */
export type Placement = 'now' | 'plan' | 'wait'
export type CriterionId =
  | 'criticality'
  | 'security-property'
  | 'time-to-update'
  | 'exposure'
  | 'ability-to-hide'
  | 'regulation'
export interface Criterion {
  id: CriterionId
  label: string
  question: string
  claims: string[]
}
export interface BoardSystem {
  id: string
  name: string
  what: string
  criteriaNotes: Partial<Record<CriterionId, string>>
  blocker: string
  feedback: Record<Placement, string>
  claims: string[]
}

export const BOARD_INTRO =
  'Building an inventory of vulnerable assets is the first step toward post-quantum cryptography (PQC). Protecting every asset at once will likely be neither required nor possible, so operators must prioritize which systems to migrate first. GSMA does not set one priority order and leaves that choice to risk owners, such as telecom network operators, based on their business priorities. In this activity, place eight operator systems into "start now", "plan and prepare", or "wait for a blocker, protect meanwhile" using six GSMA criteria. There is no single right answer, and every placement involves trade-offs.'

export const CRITERIA: readonly Criterion[] = [
  {
    id: 'criticality',
    label: 'Criticality',
    question: 'How severe are the consequences if an attack on this system succeeds?',
    claims: ['PL3'],
  },
  {
    id: 'security-property',
    label: 'Security property',
    question: 'Which security properties does this system provide?',
    claims: ['PL3'],
  },
  {
    id: 'time-to-update',
    label: 'Time to update',
    question: 'How long does it take to update this system or its update mechanisms?',
    claims: ['PL4'],
  },
  {
    id: 'exposure',
    label: 'Exposure',
    question:
      'How exposed is this system to attacks, such as external links versus internal servers?',
    claims: ['PL5'],
  },
  {
    id: 'ability-to-hide',
    label: 'Ability to hide',
    question:
      'Can you hide the data temporarily or tunnel it through a quantum-safe channel to delay an update?',
    claims: ['PL6', 'PL7'],
  },
  {
    id: 'regulation',
    label: 'Regulation',
    question:
      'Do recommendations or requirements from regulation authorities affect when this system must migrate?',
    claims: ['PL6', 'PL13', 'PL14'],
  },
]

export const BOARD_SYSTEMS: readonly BoardSystem[] = [
  {
    id: 'roaming-sepp',
    name: 'Roaming signaling between SEPPs',
    what: 'Between roaming partners, the Security Edge Protection Proxy (SEPP) uses the N32-c interface to set up a security context for the N32-f forwarding plane. Operators use Direct Transport Layer Security (TLS) mode when no roaming intermediaries sit between them, or Protocol for N32 Interconnect Security (PRINS) mode when intermediaries are present.',
    criteriaNotes: {
      'security-property':
        'Mitigating Harvest Now, Decrypt Later (HNDL) attacks on N32 key exchange is more immediate, while digital signature threats in PRINS mode are not imminent.',
      'time-to-update':
        'Building the roaming Public Key Infrastructure (PKI) trust framework takes time, so immediate work must be carried out on it.',
      exposure:
        'Roaming signaling crosses between different operators and may pass through roaming intermediaries.',
      regulation:
        'European Union (EU) roadmap guidance states that quantum-vulnerable public-key mechanisms are not to be used stand-alone after the end of 2030 for high-risk use cases.',
    },
    blocker:
      'In June 2025, GSMA said that post-quantum capabilities for Certificate Revocation Lists (CRLs) and the Online Certificate Status Protocol (OCSP) must be developed and standardized. IETF has since published standards for post-quantum signatures on CRLs, including RFC 9881 for ML-DSA (October 2025) and RFC 9909 for SLH-DSA (December 2025). Check what your partners and products support.',
    feedback: {
      now: 'Security property and time to update speak for starting now. GSMA states that mitigating HNDL attacks on N32 key exchange is more immediate, and immediate work must begin on the roaming PKI. However, you cannot finish alone. Partners need joint roadmaps, and certificate revocation checks must also work with post-quantum signatures.',
      plan: 'Time to update and partner coordination speak for planning now. Vendors, operators, and roaming partners need to jointly develop transition roadmaps and prepare to support both legacy and new root certificates during migration. Regulation guidance for high-risk use cases after the end of 2030 also supports structured planning. However, security property and exposure warn against treating this as slow planning, because HNDL mitigation on N32 is more immediate and PKI work must start right away.',
      wait: 'The revocation blocker and phased signature risk speak for waiting on full deployment. In June 2025, GSMA listed post-quantum CRL and OCSP capabilities as work to be done. IETF standards for post-quantum signatures on CRLs now exist, but partners and products must still support them. PRINS signature threats are not imminent. Meanwhile, operators may use post-quantum cryptography (PQC) when available from vendors or hybrid schemes for higher-risk N32-c and N32 links. However, security property and time to update speak against waiting on everything, because GSMA says PKI work must start immediately.',
    },
    claims: [
      'RO1',
      'RO2',
      'RO3',
      'RO9',
      'RO11',
      'RO12',
      'RO13',
      'CE2',
      'CE5',
      'CE16',
      'PL12',
      'PL14',
    ],
  },
  {
    id: 'ran-secgw',
    name: 'Base station to security gateway links',
    what: 'Operators commonly deploy a security gateway (SecGW) between the radio access network (RAN) and core network functions to terminate Internet Protocol Security (IPsec) tunnels from base stations. Quantum vulnerability on this link comes from non-quantum-safe public-key protocols and traditional certificates from a Public Key Infrastructure (PKI).',
    criteriaNotes: {
      exposure:
        'Traffic between the RAN and the core is vulnerable on unsecured or third-party networks, and even secured operator-owned links can be tapped.',
      'security-property':
        'GSMA guidelines state that base station to SecGW links, their management links, and their PKI communications and certificates should all be quantum-safe.',
      'ability-to-hide':
        'Because even secured operator-owned transport links can be tapped, including by insiders, hiding this traffic on the transport network is difficult.',
    },
    blocker:
      'The Internet Engineering Task Force (IETF) draft for ML-KEM in Internet Key Exchange Version 2 (IKEv2) is approved and waiting for publication as an RFC. However, 3GPP has only study conclusions so far, which are inputs to future normative work rather than finalized standards.',
    feedback: {
      now: 'Exposure and limited ability to hide speak for starting now. RAN-to-core traffic is vulnerable on third-party networks, and even operator-owned links can be tapped. GSMA PQ.06 lab tests also show that hybrid key exchange can already be evaluated, though test results reflect the tested system rather than algorithm performance alone. However, 3GPP has only IKEv2 study conclusions so far, not finalized standards. The IETF draft for ML-KEM in IKEv2 is approved and waiting for publication as an RFC.',
      plan: 'Security property and time to update speak for planning and preparing now. GSMA guidelines say the base station to SecGW link, its management links, and its PKI certificates should all be quantum-safe, which requires coordinated planning across access and core teams. Planning lets you track 3GPP normative work and review GSMA PQ.06 test findings. However, high exposure and limited ability to hide mean that delaying protection leaves transport links vulnerable while you plan.',
      wait: 'The IETF draft for ML-KEM in IKEv2 is approved and waiting for publication as an RFC, but 3GPP still has only study conclusions. Waiting on broad rollout until 3GPP normative work matures is one reason to pause while preparing PKI upgrades and monitoring vendor support. However, existing SecGW IPsec tunnels with classical key exchange do not stop adversaries from recording traffic now and decrypting it later. Waiting keeps that exposure, because third-party networks are vulnerable and even operator-owned links can be tapped.',
    },
    claims: ['RL15', 'RL1', 'RL2', 'RL3', 'RL4', 'RL5', 'RL6', 'RL7', 'RL9', 'RL10', 'RL12'],
  },
  {
    id: 'sbi-5g-core',
    name: 'Service-based interfaces in the 5G core',
    what: "In the 5G core's service-based architecture (SBA), control plane network functions let other authorized network functions access their services over service-based interfaces (SBIs). In GSMA's October 2024 guide, all mandatory and recommended Transport Layer Security (TLS) cipher suites use classical key agreement, leaving sensitive data open to store-now-decrypt-later attacks.",
    criteriaNotes: {
      criticality:
        'Control plane network functions exchange sensitive data that an adversary could record now and decrypt later.',
      exposure:
        'These interfaces run inside the 5G core, which is more internal than servers connected to the internet.',
      'ability-to-hide':
        'Because the SBA operates inside the core, operators may be able to hide traffic temporarily or tunnel it through a quantum-safe channel while preparing updates.',
    },
    blocker:
      '3GPP has only agreed in study conclusions, rather than finalized standards, to consider Request for Comments (RFC) 9954 for hybrid key exchange in TLS 1.3 for future normative work.',
    feedback: {
      now: "Criticality and security property speak for starting now. GSMA's October 2024 guide notes that all mandatory and recommended TLS cipher suites allow an adversary to record SBI traffic and decrypt sensitive control plane data later. However, 3GPP only has study conclusions rather than finalized standards for hybrid TLS 1.3 key exchange. Also, hybrid components in the SBA must stay compatible with components that are not hybrid-aware, which complicates an immediate rollout.",
      plan: 'Time to update and compatibility requirements speak for planning now. Hybrid SBA components must remain compatible with non-hybrid components, so operators need a staged plan across core network functions. Mapping these interfaces in a Crypto Bill of Materials (CBOM) prepares the network while 3GPP normative work progresses. However, criticality is high, and planning alone does not stop store-now-decrypt-later risks if an attacker reaches core traffic.',
      wait: 'Exposure, ability to hide, and the standards blocker speak for waiting on full deployment until 3GPP normative work finishes. Internal core servers are less exposed than internet-facing servers, and operators can consider hiding traffic or tunneling it through a quantum-safe channel meanwhile. However, criticality and security property warn against delaying preparation, because sensitive control plane data uses vulnerable key agreement today.',
    },
    claims: ['CO1', 'CO2', 'CO3', 'CO4', 'PL5', 'PL6', 'PL7', 'PL9'],
  },
  {
    id: 'nf-auth-tokens',
    name: 'Network function authorization tokens',
    what: 'In the 5G core, a producer network function serves a consumer network function based on an access token obtained from the authorization server (NRF). The classical signature algorithm used in these tokens, such as ECDSA, will need to be replaced with a quantum-safe signature algorithm such as ML-DSA.',
    criteriaNotes: {
      'security-property':
        'Access tokens use digital signatures to authorize core requests between network functions.',
      exposure:
        'Token exchanges happen inside the 5G core between internal network functions rather than on public internet links.',
      'ability-to-hide':
        'Internal channels may reduce exposure, but hiding or tunneling them does not make classical token signatures quantum-safe.',
    },
    blocker:
      'The 3GPP study conclusions list Request for Comments (RFC) 9964, which defines ML-DSA for JSON Object Signing and Encryption (JOSE). However, the 3GPP normative specification work itself is still to come.',
    feedback: {
      now: 'Criticality speaks for starting early, because access tokens control which network functions can call services in the 5G core. Beginning early helps coordinate changes across the authorization server (NRF) and every network function. However, exposure is internal to the core, and recording traffic today cannot break a signature. The risk is forged tokens once a capable quantum computer exists. Also, the 3GPP study lists RFC 9964 for JOSE, but the 3GPP normative specification work is still to come. Moving before those standards are ready risks rework.',
      plan: 'Time to update and criticality speak for planning now. Replacing classical token signatures such as ECDSA with a quantum-safe algorithm such as ML-DSA affects the authorization server (NRF) and all consumer and producer network functions. Including tokens in a Crypto Bill of Materials (CBOM) prepares the transition cleanly. However, planning token changes does not by itself address confidentiality risks on core transport channels.',
      wait: 'Exposure and pending 3GPP normative work for RFC 9964 in JOSE speak for waiting. Tokens stay inside the core, and protecting those channels may reduce exposure meanwhile. However, a tunnel does not make classical token signatures quantum-safe. Criticality and coordination time across every core network function also speak against ignoring them.',
    },
    claims: ['CO15', 'CO5', 'CO6', 'CE6', 'PL3', 'PL5', 'PL6', 'PL7', 'PL9'],
  },
  {
    id: 'software-image-signing',
    name: 'Software image signing',
    what: 'According to GSMA, the initial focus was on Virtualized Network Functions (VNFs) running on platforms such as OpenStack and VMware, and the industry is now moving to Cloud-native Network Functions (CNFs) on container platforms such as Kubernetes. Tools such as Cosign sign and verify these software images using classical schemes such as RSA, ECDSA, and ED25519 to confirm their origin and check for tampering.',
    criteriaNotes: {
      criticality:
        'Software image signing confirms the origin of network software and verifies that it has not been tampered with.',
      'time-to-update':
        'GSMA notes that protecting update mechanisms may be more urgent than migrating encryption mechanisms because update mechanisms may take longer to change.',
      'security-property':
        'Image signing provides origin verification and integrity rather than traffic confidentiality.',
    },
    blocker:
      'In the October 2024 guide, signing tools such as Cosign rely on RSA, ECDSA and Ed25519. Check what your tools support today.',
    feedback: {
      now: 'Time to update and criticality speak for starting now. GSMA notes that protecting update mechanisms may be more urgent than migrating encryption mechanisms because they may take longer to change. Compromised signing would undermine trust in VNF and CNF images across platforms like OpenStack, VMware, and Kubernetes. However, the October 2024 guide lists classical schemes for Cosign, and image signing does not face immediate traffic-recording confidentiality risks.',
      plan: 'Time to update and criticality speak for planning and preparing now. Operators can inventory signing tools and image pipelines in a Crypto Bill of Materials (CBOM) and work with software suppliers before quantum-safe tool support arrives. However, because update mechanisms may take longer to change than encryption mechanisms, slow planning could leave too little time once quantum-safe signing becomes necessary.',
      wait: 'The tool blocker and security property speak for waiting until your signing tools support quantum-safe algorithms. Because image signing protects integrity and origin rather than confidentiality, operators can protect internal build and delivery environments meanwhile. However, time to update and criticality speak against passive waiting. GSMA notes that update mechanisms may take longer to change than encryption.',
    },
    claims: ['CO7', 'CO8', 'CO9', 'PL3', 'PL4', 'PL5', 'PL9'],
  },
  {
    id: 'lawful-interception',
    name: 'Lawful interception warrant and handover interfaces',
    what: "In lawful interception, a Law Enforcement Monitoring Facility (LEMF) serves Law Enforcement Agencies (LEAs) by sending requests to the operator's Lawful Intercept Management Function (LIMF) and receiving data back. Making lawful interception systems quantum-safe first requires updating the warrant and handover interfaces between the LEMF and the LIMF.",
    criteriaNotes: {
      criticality:
        'These interfaces carry sensitive warrant requests and intercepted data between the operator and law enforcement.',
      exposure:
        "The warrant and handover interfaces connect the operator's LIMF to an external LEMF outside the operator's control.",
      regulation:
        'Recommendations or requirements from regulation authorities may affect migration priorities for these interfaces.',
      'ability-to-hide':
        'While the LEMF lacks post-quantum cryptography (PQC) support, operators can consider tunneling transmitted data through a quantum-safe channel.',
    },
    blocker:
      "The Law Enforcement Monitoring Facility (LEMF) sits outside the operator's control, so there may be a period of time when it does not support post-quantum cryptography (PQC).",
    feedback: {
      now: "Criticality, exposure, and regulation speak for starting now. Sensitive data crosses outside the operator's network, and updating the warrant and handover interfaces is the first requirement for quantum-safe lawful interception. However, the LEMF sits outside the operator's control, so an operator cannot finish an end-to-end upgrade while the LEMF lacks PQC support.",
      plan: 'Regulation and external dependencies speak for planning now. Operators can prepare their LIMF and coordinate with authorities and vendors so they are ready when external systems upgrade. However, criticality and exposure mean sensitive warrant and handover traffic stays at risk if both sides take a long time to align.',
      wait: 'The external LEMF blocker and ability to hide speak for waiting on end-to-end migration while protecting traffic meanwhile. Because the LEMF may not support PQC for a period of time, operators can consider mitigating quantum risks through updatable components or by tunneling transmitted data through a quantum-safe channel. However, criticality and regulation speak against delaying LIMF preparation, because updating these interfaces is the first requirement.',
    },
    claims: ['CO10', 'CO11', 'CO12', 'PL3', 'PL5', 'PL6', 'PL7'],
  },
  {
    id: 'remote-sim-provisioning',
    name: 'Remote SIM provisioning',
    what: "Remote SIM Provisioning (RSP) delivers profiles carrying cryptographic keys used inside operator networks, and in GSMA's October 2024 guide the SGP.02, SGP.22, and SGP.32 specifications used Diffie-Hellman for key exchange. Although operators do not run RSP directly, they should check that RSP security matches their own networks.",
    criteriaNotes: {
      criticality:
        'A leaked profile remains a problem even after a device is discarded because it allows decrypting all data the device sent and received during its lifespan.',
      'time-to-update':
        "Some deployed embedded SIM chips (eUICCs) might not become post-quantum cryptography (PQC) compatible through a software update alone, and a Thales estimate in GSMA's October 2024 guide expects a full shift to increase RSP timings by 50 to 75%.",
      regulation:
        'Differences among national recommendations create a significant problem for worldwide RSP specifications.',
      'ability-to-hide':
        'Where an eUICC cannot be updated, operators and vendors could still retain relevant security properties by relying on the security of other provisioning channels.',
    },
    blocker:
      'For some deployed embedded SIM chips (eUICCs), a software update alone might not make them post-quantum cryptography (PQC) compatible, which prevents a full transition.',
    feedback: {
      now: 'Criticality speaks for starting now. A leaked profile can decrypt all data a device sent and received during its lifespan. Operators should check that RSP security matches their networks. However, operators do not run RSP directly, and some deployed eUICCs might not be updatable by software alone.',
      plan: 'Time to update and regulation speak for planning now. Constrained devices behave differently from servers, and GSMA and its members are already testing ML-KEM and ML-DSA on real SIM cards and low-end smart meters. Planning also lets operators evaluate phased options described in the guide, such as upgrading key exchange and encryption first and postponing signatures. However, criticality is high, and planning alone does not resolve current Diffie-Hellman exposure.',
      wait: 'The eUICC hardware blocker and ability to hide speak for waiting on updated worldwide specifications while protecting meanwhile. Where an eUICC cannot be updated, operators and vendors could still retain relevant security properties by relying on the security of other provisioning channels. However, criticality and time to update speak against ignoring RSP, because profiles carry cryptographic keys used inside operator networks.',
    },
    claims: ['CE7', 'CE8', 'CE9', 'CE10', 'CE11', 'CE12', 'CE13', 'CE14', 'CE15'],
  },
  {
    id: 'mgmt-interfaces',
    name: 'Management interfaces of network equipment',
    what: 'Core network nodes such as switches, routers, and security gateways generally protect their management interfaces using classical cryptography. GSMA guidelines also state that management system links for base stations and security gateways should be quantum-safe.',
    criteriaNotes: {
      criticality:
        "Management interfaces control core switches, routers, security gateways, and base stations across the operator's network.",
      'time-to-update':
        'Vendor support is necessary for each management interface and will often arrive on a staged roadmap, where Hypertext Transfer Protocol Secure (HTTPS) may gain support before Secure Shell (SSH).',
      'ability-to-hide':
        'For legacy equipment that cannot be updated for post-quantum cryptography (PQC), operators can consider tunneling management traffic through a quantum-safe channel or relying on other updatable components.',
    },
    blocker:
      'Vendor support is necessary to provide post-quantum protocol support for each management interface, and protection will often arrive on a staged vendor roadmap rather than all at once.',
    feedback: {
      now: 'Criticality and GSMA guidelines speak for starting now wherever vendor support already exists. Management interfaces control switches, routers, security gateways, and base stations, so operators can upgrade supported protocols such as HTTPS first. However, vendor support is necessary for every interface and often arrives in stages, such as HTTPS before SSH. Also, a vendor Crypto Bill of Materials (CBOM) only shows what a product supports, not what is enabled or active.',
      plan: 'Time to update speaks for planning and preparing now. Staged vendor roadmaps mean operators must track support protocol by protocol across many equipment types. Using a deployed CBOM helps verify which protections are actually effective in a specific deployment. However, criticality is high, and classical cryptography remains in place if management links are not protected while you plan.',
      wait: 'The staged vendor roadmap blocker and ability to hide speak for waiting on missing protocol support, such as SSH, while protecting meanwhile. For legacy systems with components that cannot be updated, operators can consider tunneling management traffic through a quantum-safe channel or relying on other updatable components. However, criticality and GSMA guidelines speak against delaying interfaces that vendors already support.',
    },
    claims: ['CO13', 'CO14', 'RL4', 'PL3', 'PL6', 'PL7', 'PL8', 'PL10', 'PL11'],
  },
]

export const BOARD_CLOSING =
  'Because GSMA leaves priority order to risk owners based on business priorities, two operators can place the same system in different columns for good reasons. Start with an inventory such as a Crypto Bill of Materials (CBOM), remembering that a vendor CBOM shows what a product supports while a deployed CBOM shows what is actually active. Develop transition roadmaps jointly with vendors and roaming partners, and follow regulatory guidance. For example, European Union (EU) guidance recommends initiating national post-quantum cryptography (PQC) transition strategies by the end of 2026 and states that quantum-vulnerable public-key mechanisms are not to be used stand-alone after the end of 2030 for high-risk use cases, or after the end of 2035 for medium-risk use cases. Where a system faces a blocker, protect it meanwhile by hiding data temporarily, using other updatable components, or tunneling traffic through a quantum-safe channel.'
